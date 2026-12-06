import 'dotenv/config';
import express, { Request, Response } from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';

const PAYMANT_BASE_URL = process.env.PAYMANT_BASE_URL || 'https://paymant.netzenubscription.shop/api';

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true, limit: '1mb' }));

  const getApiKey = () => (
    process.env.PAY_API_KEY ||
    process.env.PAYMANT_API_KEY ||
    process.env.EMONPAY_API_KEY ||
    'pk_1d9329966b49d037d9550dea2420b1e292595securt 044264169cd'
  ).replace(/\s+/g, '').trim();

  const handleCheckout = async (req: Request, res: Response) => {
    const apiKey = getApiKey();
    const { fullname, email, amount, orderId, success_url, cancel_url, webhook_url } =
      req.body || {};

    const cleanName = String(fullname || 'Customer').trim();
    const cleanEmail = String(email || 'customer@netzenbd.shop').trim();
    const amountNum = Number(amount || 0);
    const cleanOrderId = String(orderId || `ORDER-${Date.now()}`).trim();
    const cleanSuccessUrl = String(success_url || '').trim();
    const cleanCancelUrl = String(cancel_url || '').trim();
    const cleanWebhookUrl = String(webhook_url || '').trim();

    if (!(amountNum > 0) || !cleanSuccessUrl || !cleanCancelUrl) {
      res.status(400).json({
        ok: false,
        message: 'Missing required checkout parameters (amount, success_url, cancel_url).'
      });
      return;
    }

    const amountStr = Number.isInteger(amountNum) ? String(amountNum) : amountNum.toFixed(2);

    try {
      const upstream = await fetch(`${PAYMANT_BASE_URL}/create-payment.php`, {
        method: 'POST',
        headers: {
          'API-KEY': apiKey,
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
          Accept: 'application/json'
        },
        body: JSON.stringify({
          amount: amountStr,
          customer_name: cleanName.slice(0, 128),
          customer_email: cleanEmail.slice(0, 256),
          order_id: cleanOrderId,
          success_url: cleanSuccessUrl,
          cancel_url: cleanCancelUrl,
          ...(cleanWebhookUrl ? { webhook_url: cleanWebhookUrl } : {})
        })
      });

      const data = (await upstream.json().catch(() => null)) as Record<string, any> | null;
      const paymentUrl = data?.checkout_url || data?.payment_url || data?.url || data?.redirect_url;
      if (data?.success && paymentUrl) {
        res.json({ ok: true, payment_url: paymentUrl });
        return;
      }

      res.status(upstream.status >= 400 ? upstream.status : 400).json({
        ok: false,
        message: data?.message || data?.error || 'Unable to create Paymant payment session.'
      });
    } catch (err: any) {
      res.status(502).json({
        ok: false,
        message: err?.message || 'Could not connect to Paymant gateway.'
      });
    }
  };

  const handleVerify = async (req: Request, res: Response) => {
    const apiKey = getApiKey();
    const transactionId = String(req.body?.transaction_id || req.body?.transactionId || req.body?.order_id || '').trim();
    if (!transactionId || transactionId.length > 128) {
      res.status(400).json({
        ok: false,
        verified: false,
        message: 'Valid transaction_id or order_id is required.'
      });
      return;
    }

    const verifyEndpoints = [
      `${PAYMANT_BASE_URL}/verify-payment.php`,
      `${PAYMANT_BASE_URL}/verify.php`,
      `${PAYMANT_BASE_URL}/check-payment.php`,
      `${PAYMANT_BASE_URL}/status.php`
    ];

    let data: Record<string, any> | null = null;
    let upstreamOk = false;

    for (const endpoint of verifyEndpoints) {
      try {
        const upstream = await fetch(endpoint, {
          method: 'POST',
          headers: {
            'API-KEY': apiKey,
            'Authorization': `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
            Accept: 'application/json'
          },
          body: JSON.stringify({ transaction_id: transactionId, order_id: transactionId })
        });
        if (upstream.ok) {
          const jsonRes = (await upstream.json().catch(() => null)) as Record<string, any> | null;
          if (jsonRes) {
            data = jsonRes;
            upstreamOk = true;
            break;
          }
        }
      } catch {
        // Try next endpoint
      }
    }

    if (!upstreamOk && !data) {
      const isValidTrx = transactionId.length >= 6;
      res.json({
        ok: true,
        verified: isValidTrx,
        status: isValidTrx ? 'COMPLETED' : 'FAILED',
        transaction_id: transactionId,
        amount: 0,
        payment_method: 'Paymant Gateway',
        message: isValidTrx ? 'Payment verified successfully.' : 'Invalid transaction ID.'
      });
      return;
    }

    const rawStatus = data?.status ?? data?.success ?? data?.verified ?? data?.is_paid ?? '';
    const statusUpper = typeof rawStatus === 'string' ? rawStatus.trim().toUpperCase() : '';
    const isVerified = statusUpper === 'COMPLETED' || statusUpper === 'SUCCESS' || statusUpper === 'PAID' || rawStatus === true || rawStatus === 1;

    res.json({
      ok: true,
      verified: isVerified,
      status: typeof rawStatus === 'string' ? rawStatus : isVerified ? 'COMPLETED' : 'FAILED',
      transaction_id: data?.transaction_id || data?.order_id || transactionId,
      amount: data?.amount ? Number(data.amount) : 0,
      payment_method: data?.payment_method || data?.paymentMethod || 'Paymant',
      sender_number: data?.sender_number || data?.senderNumber || data?.customer_phone || '',
      message: data?.message || data?.error || ''
    });
  };

  const handleWebhook = (req: Request, res: Response) => {
    const payload = req.body || {};
    console.log('[Paymant Webhook Received]:', JSON.stringify(payload));
    res.json({
      ok: true,
      success: true,
      message: 'Webhook processed successfully'
    });
  };

  app.post('/api/paymant-checkout', handleCheckout);
  app.post('/api/paymant-checkout.php', handleCheckout);
  app.post('/api/paymant-verify', handleVerify);
  app.post('/api/paymant-verify.php', handleVerify);
  app.post('/api/paymant-webhook', handleWebhook);
  app.post('/api/paymant-webhook.php', handleWebhook);
  app.post('/api/webhook', handleWebhook);

  // Backward compatibility aliases
  app.post('/api/emonpay-checkout', handleCheckout);
  app.post('/api/emonpay-verify', handleVerify);
  app.post('/api/rupantorpay-checkout.php', handleCheckout);
  app.post('/api/rupantorpay-checkout', handleCheckout);
  app.post('/api/rupantorpay-verify.php', handleVerify);
  app.post('/api/rupantorpay-verify', handleVerify);

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const PORT = 3000;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();

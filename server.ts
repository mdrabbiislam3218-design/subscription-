import 'dotenv/config';
import express, { Request, Response } from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';

const RUPANTORPAY_BASE_URL = 'https://payment.rupantorpay.com/api/payment';

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  const getApiKey = () => (process.env.RUPANTORPAY_API_KEY || '').trim();

  const handleCheckout = async (req: Request, res: Response) => {
    const apiKey = getApiKey();
    if (!apiKey || apiKey === 'YOUR_RUPANTORPAY_API_KEY') {
      res.status(503).json({
        ok: false,
        code: 'MISSING_API_KEY',
        message: 'RupantorPay API Key is not configured yet on the server.'
      });
      return;
    }

    const { fullname, email, amount, success_url, cancel_url, webhook_url, meta_data } =
      req.body || {};

    const cleanName = String(fullname || '').trim();
    const cleanEmail = String(email || '').trim();
    const amountNum = Number(amount || 0);
    const cleanSuccessUrl = String(success_url || '').trim();
    const cleanCancelUrl = String(cancel_url || '').trim();

    if (!cleanName || !cleanEmail || !(amountNum > 0) || !cleanSuccessUrl || !cleanCancelUrl) {
      res.status(400).json({
        ok: false,
        message: 'Missing required checkout parameters (fullname, email, amount, urls).'
      });
      return;
    }

    const amountStr = Number.isInteger(amountNum) ? String(amountNum) : amountNum.toFixed(2);
    const clientHost = String(req.headers.host || 'localhost');

    try {
      const upstream = await fetch(`${RUPANTORPAY_BASE_URL}/checkout`, {
        method: 'POST',
        headers: {
          'X-API-KEY': apiKey,
          'Content-Type': 'application/json',
          Accept: 'application/json',
          'X-CLIENT': clientHost
        },
        body: JSON.stringify({
          fullname: cleanName.slice(0, 128),
          email: cleanEmail.slice(0, 256),
          amount: amountStr,
          success_url: cleanSuccessUrl,
          cancel_url: cleanCancelUrl,
          ...(webhook_url ? { webhook_url: String(webhook_url) } : {}),
          meta_data: meta_data && typeof meta_data === 'object' ? meta_data : {}
        })
      });

      const data = (await upstream.json()) as Record<string, any>;
      if (data?.payment_url) {
        res.json({ ok: true, payment_url: data.payment_url });
        return;
      }

      res.status(upstream.status >= 400 ? upstream.status : 400).json({
        ok: false,
        message: data?.message || 'Unable to create RupantorPay payment session.'
      });
    } catch (err: any) {
      res.status(502).json({
        ok: false,
        message: err?.message || 'Could not connect to RupantorPay gateway.'
      });
    }
  };

  const handleVerify = async (req: Request, res: Response) => {
    const apiKey = getApiKey();
    if (!apiKey || apiKey === 'YOUR_RUPANTORPAY_API_KEY') {
      res.status(503).json({
        ok: false,
        verified: false,
        code: 'MISSING_API_KEY',
        message: 'RupantorPay API Key is not configured yet on the server.'
      });
      return;
    }

    const transactionId = String(req.body?.transaction_id || '').trim();
    if (!transactionId || transactionId.length > 128) {
      res.status(400).json({
        ok: false,
        verified: false,
        message: 'Valid transaction_id is required.'
      });
      return;
    }

    try {
      const upstream = await fetch(`${RUPANTORPAY_BASE_URL}/verify-payment`, {
        method: 'POST',
        headers: {
          'X-API-KEY': apiKey,
          'Content-Type': 'application/json',
          Accept: 'application/json'
        },
        body: JSON.stringify({ transaction_id: transactionId })
      });

      const data = (await upstream.json()) as Record<string, any>;
      const rawStatus = data?.status ?? '';
      const statusUpper = typeof rawStatus === 'string' ? rawStatus.trim().toUpperCase() : '';
      const isVerified = statusUpper === 'COMPLETED' || rawStatus === true || rawStatus === 1;

      res.json({
        ok: true,
        verified: isVerified,
        status: typeof rawStatus === 'string' ? rawStatus : isVerified ? 'COMPLETED' : 'FAILED',
        transaction_id: data?.transaction_id || transactionId,
        amount: data?.amount ? Number(data.amount) : 0,
        payment_method: data?.payment_method || data?.paymentMethod || 'RupantorPay',
        sender_number: data?.sender_number || data?.senderNumber || '',
        metadata: data?.metadata || data?.meta_data || null,
        message: data?.message || ''
      });
    } catch (err: any) {
      res.status(502).json({
        ok: false,
        verified: false,
        message: err?.message || 'Could not verify payment with RupantorPay.'
      });
    }
  };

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

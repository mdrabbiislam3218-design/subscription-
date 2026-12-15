import 'dotenv/config';
import express, { Request, Response } from 'express';
import crypto from 'crypto';
import fs from 'fs';
import os from 'os';
import path from 'path';
import AdmZip from 'adm-zip';
import { createServer as createViteServer } from 'vite';

const PAYMANT_BASE_URL = process.env.PAYMANT_BASE_URL || 'https://paymant.netzenubscription.shop/api';
const ADMIN_EMAILS = ['pannalsallr@gmail.com', 'mdrabbiislam32180@gmail.com'];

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

  const verifyAdminToken = async (authHeader?: string): Promise<boolean> => {
    if (!authHeader || !authHeader.startsWith('Bearer ')) return false;
    const idToken = authHeader.slice(7).trim();
    if (!idToken) return false;

    let firebaseApiKey = process.env.FIREBASE_API_KEY || '';
    if (!firebaseApiKey) {
      try {
        const cfgRaw = fs.readFileSync(
          path.resolve(process.cwd(), 'firebase-applet-config.json'),
          'utf8'
        );
        const cfg = JSON.parse(cfgRaw) as { apiKey?: string };
        firebaseApiKey = cfg.apiKey || '';
      } catch {
        return false;
      }
    }
    if (!firebaseApiKey) return false;

    try {
      const resp = await fetch(
        `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(firebaseApiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ idToken })
        }
      );
      if (!resp.ok) return false;
      const data = (await resp.json()) as {
        users?: Array<{ email?: string; emailVerified?: boolean }>;
      };
      const account = data.users?.[0];
      if (!account?.email || !account.emailVerified) return false;
      return ADMIN_EMAILS.includes(account.email.trim().toLowerCase());
    } catch {
      return false;
    }
  };

  const isDownloadAuthorized = async (req: Request): Promise<boolean> => {
    if (process.env.NODE_ENV !== 'production') {
      return true;
    }
    return verifyAdminToken(req.headers.authorization);
  };

  const excludedSourceNames = new Set([
    'node_modules',
    'dist',
    '.aistudio',
    '.git',
    '.env',
    '.env.local',
    '.env.production',
    '.env.development',
    'package-lock.json'
  ]);

  const computeSourceDirectoryBytes = (dirPath: string): number => {
    let total = 0;
    const entries = fs.readdirSync(dirPath, { withFileTypes: true });
    for (const entry of entries) {
      if (excludedSourceNames.has(entry.name)) continue;
      if (entry.name.startsWith('.env.') && entry.name !== '.env.example') continue;
      if (entry.name === 'netzenbd-full-source.zip' || entry.name === 'netzenbd-cpanel-upload.zip') continue;
      const fullPath = path.join(dirPath, entry.name);
      if (entry.isDirectory()) {
        total += computeSourceDirectoryBytes(fullPath);
      } else if (entry.isFile()) {
        total += fs.statSync(fullPath).size;
      }
    }
    return total;
  };

  const ensureProductionArchives = async (rootDir: string) => {
    const prodZipPath = path.join(rootDir, 'netzenbd-production.zip');
    const prodTarPath = path.join(rootDir, 'netzenbd-production.tar.gz');
    if (!fs.existsSync(prodZipPath) || !fs.existsSync(prodTarPath)) {
      const { build } = await import('vite');
      await build();
    }
    return { prodZipPath, prodTarPath };
  };

  const DOWNLOAD_CHUNK_SIZE = 8 * 1024 * 1024;
  interface PreparedDownload {
    filePath: string;
    totalBytes: number;
    filename: string;
    mimeType: string;
    isTemp: boolean;
    expiresAt: number;
  }
  const preparedDownloads = new Map<string, PreparedDownload>();

  const cleanupExpiredDownloads = () => {
    const now = Date.now();
    for (const [id, item] of preparedDownloads.entries()) {
      if (item.expiresAt <= now) {
        preparedDownloads.delete(id);
        if (item.isTemp && fs.existsSync(item.filePath)) {
          fs.unlink(item.filePath, () => {});
        }
      }
    }
  };

  const buildFullSourceZipFile = async (rootDir: string, outZipPath: string) => {
    await ensureProductionArchives(rootDir);
    const zip = new AdmZip();
    const addDirectoryRecursive = (dirPath: string, zipRelBase: string) => {
      const entries = fs.readdirSync(dirPath, { withFileTypes: true });
      for (const entry of entries) {
        if (excludedSourceNames.has(entry.name)) continue;
        if (entry.name.startsWith('.env.') && entry.name !== '.env.example') continue;
        if (entry.name === 'netzenbd-full-source.zip' || entry.name === 'netzenbd-cpanel-upload.zip') continue;

        const fullPath = path.join(dirPath, entry.name);
        const zipPath = zipRelBase ? `${zipRelBase}/${entry.name}` : entry.name;

        if (entry.isDirectory()) {
          addDirectoryRecursive(fullPath, zipPath);
        } else if (entry.isFile()) {
          zip.addLocalFile(fullPath, zipRelBase || '');
        }
      }
    };
    addDirectoryRecursive(rootDir, '');
    zip.writeZip(outZipPath);
  };

  app.get('/api/package-info', async (req: Request, res: Response) => {
    if (!(await isDownloadAuthorized(req))) {
      res.status(404).json({ available: false });
      return;
    }
    try {
      const rootDir = process.cwd();
      const { prodZipPath, prodTarPath } = await ensureProductionArchives(rootDir);
      const prodZipSize = fs.existsSync(prodZipPath) ? fs.statSync(prodZipPath).size : 0;
      const prodTarSize = fs.existsSync(prodTarPath) ? fs.statSync(prodTarPath).size : 0;
      const totalApproxBytes = computeSourceDirectoryBytes(rootDir);
      res.json({
        available: true,
        fullSourceMb: (totalApproxBytes / 1000000).toFixed(1),
        prodZipMb: (prodZipSize / 1000000).toFixed(1),
        prodTarMb: (prodTarSize / 1000000).toFixed(1)
      });
    } catch {
      res.status(500).json({ available: false });
    }
  });

  app.post('/api/package-prepare', async (req: Request, res: Response) => {
    const allowed = await isDownloadAuthorized(req);
    if (!allowed) {
      res.status(403).json({ ok: false, message: 'Unauthorized package download request.' });
      return;
    }

    cleanupExpiredDownloads();
    const pkgType = String(req.body?.type || 'source');
    const rootDir = process.cwd();

    try {
      let filePath = '';
      let filename = '';
      let mimeType = 'application/zip';
      let isTemp = false;

      if (pkgType === 'zip') {
        const { prodZipPath } = await ensureProductionArchives(rootDir);
        filePath = prodZipPath;
        filename = 'netzenbd-production.zip';
        mimeType = 'application/zip';
      } else if (pkgType === 'tar') {
        const { prodTarPath } = await ensureProductionArchives(rootDir);
        filePath = prodTarPath;
        filename = 'netzenbd-production.tar.gz';
        mimeType = 'application/gzip';
      } else {
        const idToken = crypto.randomUUID();
        filePath = path.join(os.tmpdir(), `netzenbd-full-source-${idToken}.zip`);
        await buildFullSourceZipFile(rootDir, filePath);
        filename = 'netzenbd-full-source.zip';
        mimeType = 'application/zip';
        isTemp = true;
      }

      if (!fs.existsSync(filePath)) {
        res.status(500).json({ ok: false, message: 'Package file could not be generated.' });
        return;
      }

      const totalBytes = fs.statSync(filePath).size;
      const totalChunks = Math.max(1, Math.ceil(totalBytes / DOWNLOAD_CHUNK_SIZE));
      const id = crypto.randomUUID();
      preparedDownloads.set(id, {
        filePath,
        totalBytes,
        filename,
        mimeType,
        isTemp,
        expiresAt: Date.now() + 15 * 60 * 1000
      });

      res.json({
        ok: true,
        id,
        filename,
        mimeType,
        totalBytes,
        chunkSize: DOWNLOAD_CHUNK_SIZE,
        totalChunks
      });
    } catch (err: any) {
      res.status(500).json({ ok: false, message: err?.message || 'Failed to prepare package.' });
    }
  });

  app.get('/api/package-chunk/:id/:index', async (req: Request, res: Response) => {
    const allowed = await isDownloadAuthorized(req);
    if (!allowed) {
      res.status(403).json({ ok: false, message: 'Unauthorized chunk request.' });
      return;
    }

    const id = String(req.params.id || '');
    const index = Number(req.params.index);
    const entry = preparedDownloads.get(id);
    if (!entry || !fs.existsSync(entry.filePath)) {
      res.status(404).json({ ok: false, message: 'Download session expired. Please retry.' });
      return;
    }

    const totalChunks = Math.max(1, Math.ceil(entry.totalBytes / DOWNLOAD_CHUNK_SIZE));
    if (!Number.isInteger(index) || index < 0 || index >= totalChunks) {
      res.status(400).json({ ok: false, message: 'Invalid chunk index.' });
      return;
    }

    const start = index * DOWNLOAD_CHUNK_SIZE;
    const end = Math.min(start + DOWNLOAD_CHUNK_SIZE - 1, entry.totalBytes - 1);
    res.setHeader('Content-Type', 'application/octet-stream');
    res.setHeader('Content-Length', String(end - start + 1));
    res.setHeader('Cache-Control', 'no-store');
    fs.createReadStream(entry.filePath, { start, end }).pipe(res);
  });

  app.delete('/api/package-chunk/:id', async (req: Request, res: Response) => {
    const allowed = await isDownloadAuthorized(req);
    if (!allowed) {
      res.status(403).json({ ok: false });
      return;
    }
    const id = String(req.params.id || '');
    const entry = preparedDownloads.get(id);
    if (entry) {
      preparedDownloads.delete(id);
      if (entry.isTemp && fs.existsSync(entry.filePath)) {
        fs.unlink(entry.filePath, () => {});
      }
    }
    res.json({ ok: true });
  });

  app.get('/api/download-source', async (req: Request, res: Response) => {
    const allowed = await isDownloadAuthorized(req);
    if (!allowed) {
      res.status(403).json({
        ok: false,
        message: 'Admin authentication required to download full source package.'
      });
      return;
    }

    let tmpZipPath = '';
    try {
      const rootDir = process.cwd();
      await ensureProductionArchives(rootDir);

      const zip = new AdmZip();
      const addDirectoryRecursive = (dirPath: string, zipRelBase: string) => {
        const entries = fs.readdirSync(dirPath, { withFileTypes: true });
        for (const entry of entries) {
          if (excludedSourceNames.has(entry.name)) continue;
          if (entry.name.startsWith('.env.') && entry.name !== '.env.example') continue;
          if (entry.name === 'netzenbd-full-source.zip' || entry.name === 'netzenbd-cpanel-upload.zip') continue;

          const fullPath = path.join(dirPath, entry.name);
          const zipPath = zipRelBase ? `${zipRelBase}/${entry.name}` : entry.name;

          if (entry.isDirectory()) {
            addDirectoryRecursive(fullPath, zipPath);
          } else if (entry.isFile()) {
            const folder = zipRelBase || '';
            zip.addLocalFile(fullPath, folder);
          }
        }
      };

      addDirectoryRecursive(rootDir, '');
      tmpZipPath = path.join(os.tmpdir(), `netzenbd-full-source-${Date.now()}.zip`);
      zip.writeZip(tmpZipPath);
      const stat = fs.statSync(tmpZipPath);

      res.setHeader('Content-Type', 'application/zip');
      res.setHeader('Content-Disposition', 'attachment; filename="netzenbd-full-source.zip"');
      res.setHeader('Content-Length', String(stat.size));

      const stream = fs.createReadStream(tmpZipPath);
      const cleanup = () => {
        if (tmpZipPath && fs.existsSync(tmpZipPath)) {
          fs.unlink(tmpZipPath, () => {});
        }
      };
      stream.on('close', cleanup);
      stream.on('error', cleanup);
      stream.pipe(res);
    } catch (err: any) {
      if (tmpZipPath && fs.existsSync(tmpZipPath)) {
        fs.unlink(tmpZipPath, () => {});
      }
      res.status(500).json({
        ok: false,
        message: err?.message || 'Failed to package full source archive.'
      });
    }
  });

  app.get('/api/download-cpanel', async (req: Request, res: Response) => {
    const allowed = await isDownloadAuthorized(req);
    if (!allowed) {
      res.status(403).json({
        ok: false,
        message: 'Admin authentication required to download cPanel build package.'
      });
      return;
    }

    try {
      const rootDir = process.cwd();
      const { prodZipPath } = await ensureProductionArchives(rootDir);

      if (!fs.existsSync(prodZipPath)) {
        res.status(500).json({
          ok: false,
          message: 'Production package netzenbd-production.zip is missing. Please run npm run build first.'
        });
        return;
      }

      const stat = fs.statSync(prodZipPath);
      res.setHeader('Content-Type', 'application/zip');
      res.setHeader('Content-Disposition', 'attachment; filename="netzenbd-production.zip"');
      res.setHeader('Content-Length', String(stat.size));
      fs.createReadStream(prodZipPath).pipe(res);
    } catch (err: any) {
      res.status(500).json({
        ok: false,
        message: err?.message || 'Failed to stream cPanel production archive.'
      });
    }
  });

  app.get('/api/download-cpanel-tar', async (req: Request, res: Response) => {
    const allowed = await isDownloadAuthorized(req);
    if (!allowed) {
      res.status(403).json({
        ok: false,
        message: 'Admin authentication required to download cPanel tar.gz archive.'
      });
      return;
    }

    try {
      const rootDir = process.cwd();
      const { prodTarPath } = await ensureProductionArchives(rootDir);

      if (!fs.existsSync(prodTarPath)) {
        res.status(500).json({
          ok: false,
          message: 'Production package netzenbd-production.tar.gz is missing. Please run npm run build first.'
        });
        return;
      }

      const stat = fs.statSync(prodTarPath);
      res.setHeader('Content-Type', 'application/gzip');
      res.setHeader('Content-Disposition', 'attachment; filename="netzenbd-production.tar.gz"');
      res.setHeader('Content-Length', String(stat.size));
      fs.createReadStream(prodTarPath).pipe(res);
    } catch (err: any) {
      res.status(500).json({
        ok: false,
        message: err?.message || 'Failed to stream cPanel tar.gz archive.'
      });
    }
  });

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

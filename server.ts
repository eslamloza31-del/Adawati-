import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { injectServerSeoHtml, resolveRouteSeo } from './src/utils/serverSeo.ts';
import { createContactRouter } from './server/routes/contact.ts';
import { createMailTmRouter } from './server/routes/mailtm.ts';
import { compressionMiddleware } from './server/middleware/compression.ts';
import {
  createHealthPayload,
  getStaticAssetCacheControl,
  isStaticAssetRequest,
  securityHeadersMiddleware,
  shouldReturnDevStatic404,
} from './server/middleware/security.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);

function resolveServerOrigin(req: Request): string {
  const envUrl = process.env.APP_URL?.trim();
  if (envUrl) {
    return envUrl.replace(/\/+$/, '');
  }
  const forwardedProto = req.headers['x-forwarded-proto'];
  const proto =
    typeof forwardedProto === 'string' && forwardedProto.length > 0
      ? forwardedProto.split(',')[0].trim()
      : req.protocol || 'http';
  const host = req.get('host');
  return host ? `${proto}://${host}` : 'https://adawati.app';
}

function isPageDocumentRequest(req: Request): boolean {
  if (req.method !== 'GET') return false;
  if (req.path.startsWith('/api/')) return false;
  if (req.path.startsWith('/@')) return false;
  if (req.path.startsWith('/src/')) return false;
  if (req.path.startsWith('/node_modules/')) return false;
  if (path.extname(req.path) !== '') return false;
  return true;
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);
  app.use(securityHeadersMiddleware);
  app.use(compressionMiddleware());
  app.use(express.json({ limit: '16kb' }));

  app.use((err: unknown, _req: Request, res: Response, next: express.NextFunction) => {
    if (err && typeof err === 'object' && 'type' in err && (err as { type?: string }).type === 'entity.too.large') {
      res.status(413).json({ error: 'Request payload is too large.', code: 'PAYLOAD_TOO_LARGE' });
      return;
    }
    if (err instanceof SyntaxError && 'body' in err) {
      res.status(400).json({ error: 'Malformed JSON body.', code: 'INVALID_INPUT' });
      return;
    }
    next(err);
  });

  app.get('/api/health', (_req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    res.status(200).json(createHealthPayload());
  });

  // Validated, rate-limited Contact Form delivery route
  app.use('/api/contact', createContactRouter());

  // Validated, rate-limited Mail.tm API routes (no unrestricted proxy, no credential logging or message storage)
  app.use('/api/mailtm', createMailTmRouter());

  // Catch-all for unknown /api routes so SPA HTML fallback never masks missing API endpoints
  app.use('/api', (_req: Request, res: Response) => {
    res.status(404).json({ error: 'API endpoint not found', code: 'NOT_FOUND' });
  });

  const distDir = path.resolve(__dirname, 'dist');
  const distIndex = path.join(distDir, 'index.html');
  const useViteDev =
    process.env.NODE_ENV === 'development' ||
    (!fs.existsSync(distIndex) && process.env.NODE_ENV !== 'production');

  if (useViteDev) {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });

    app.use(async (req: Request, res: Response, next) => {
      if (!isPageDocumentRequest(req)) {
        next();
        return;
      }
      try {
        const rawHtml = fs.readFileSync(path.resolve(__dirname, 'index.html'), 'utf8');
        let html = await vite.transformIndexHtml(req.originalUrl, rawHtml);
        res.setHeader('Cache-Control', 'no-cache');
        const resolved = await resolveRouteSeo(req.path);
        if (resolved) {
          html = injectServerSeoHtml(html, resolved, resolveServerOrigin(req));
          res.status(resolved.statusCode).set('Content-Type', 'text/html; charset=utf-8').send(html);
          return;
        }
        res.status(200).set('Content-Type', 'text/html; charset=utf-8').send(html);
      } catch (err) {
        next(err);
      }
    });

    const publicDir = path.resolve(__dirname, 'public');
    app.use((req: Request, res: Response, next) => {
      if (shouldReturnDevStatic404(req.method, req.path, publicDir)) {
        res.status(404).type('text/plain; charset=utf-8').send('Not found');
        return;
      }
      next();
    });

    app.use(vite.middlewares);
  } else {
    const distTemplate = fs.existsSync(distIndex) ? fs.readFileSync(distIndex, 'utf8') : '';
    app.use(
      express.static(distDir, {
        index: false,
        setHeaders: (res, filePath) => {
          const relPath = '/' + path.relative(distDir, filePath).split(path.sep).join('/');
          res.setHeader('Cache-Control', getStaticAssetCacheControl(relPath));
        },
      })
    );
    app.get('*', async (req: Request, res: Response) => {
      if (isStaticAssetRequest(req.path)) {
        res.status(404).type('text/plain; charset=utf-8').send('Not found');
        return;
      }
      if (!distTemplate) {
        res.status(404).send('Not found');
        return;
      }
      res.setHeader('Cache-Control', 'no-cache');
      try {
        const resolved = await resolveRouteSeo(req.path);
        if (resolved) {
          const html = injectServerSeoHtml(distTemplate, resolved, resolveServerOrigin(req));
          res.status(resolved.statusCode).set('Content-Type', 'text/html; charset=utf-8').send(html);
          return;
        }
        res.status(200).set('Content-Type', 'text/html; charset=utf-8').send(distTemplate);
      } catch {
        res.status(200).sendFile(distIndex);
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

void startServer();

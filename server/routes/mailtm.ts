import express from 'express';
import type { Request, Response } from 'express';
import { createIpRateLimitMiddleware, UpstreamThrottleQueue } from '../middleware/rateLimit.ts';

const MAIL_TM_UPSTREAM = 'https://api.mail.tm';
const UPSTREAM_TIMEOUT_MS = 10000;

const EMAIL_REGEX = /^[a-zA-Z0-9._+-]{1,64}@[a-zA-Z0-9.-]{3,190}\.[a-zA-Z]{2,24}$/;
const MESSAGE_ID_REGEX = /^[a-zA-Z0-9_-]{4,128}$/;
const BEARER_TOKEN_REGEX = /^[A-Za-z0-9._~+/-]{20,2048}$/;

const upstreamQueue = new UpstreamThrottleQueue(8, 1000);

export interface ValidatedCredentials {
  address: string;
  password: string;
}

export function validateCredentialPayload(body: unknown): ValidatedCredentials | null {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return null;
  }
  const record = body as Record<string, unknown>;
  const keys = Object.keys(record);
  if (keys.some((k) => k !== 'address' && k !== 'password')) {
    return null;
  }

  const rawAddress = record.address;
  const rawPassword = record.password;
  if (typeof rawAddress !== 'string' || typeof rawPassword !== 'string') {
    return null;
  }

  const address = rawAddress.trim().toLowerCase();
  if (!EMAIL_REGEX.test(address)) {
    return null;
  }
  if (rawPassword.length < 8 || rawPassword.length > 128) {
    return null;
  }

  return { address, password: rawPassword };
}

export function extractBearerToken(authHeader: unknown): string | null {
  if (typeof authHeader !== 'string') return null;
  if (!authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  if (!BEARER_TOKEN_REGEX.test(token)) return null;
  return token;
}

export function validateMessageId(id: unknown): string | null {
  if (typeof id !== 'string') return null;
  if (!MESSAGE_ID_REGEX.test(id)) return null;
  return id;
}

async function callMailTmUpstream(
  path: string,
  options: { method: 'GET' | 'POST'; token?: string; body?: unknown }
): Promise<{ status: number; data: unknown }> {
  return upstreamQueue.schedule(async () => {
    const headers: Record<string, string> = {
      Accept: 'application/json',
    };
    if (options.token) {
      headers.Authorization = `Bearer ${options.token}`;
    }

    const init: RequestInit = {
      method: options.method,
      headers,
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
    };

    if (options.method === 'POST') {
      headers['Content-Type'] = 'application/json';
      init.body = JSON.stringify(options.body ?? {});
    }

    const upstreamRes = await fetch(`${MAIL_TM_UPSTREAM}${path}`, init);
    const text = await upstreamRes.text();
    let parsed: unknown = null;
    if (text) {
      try {
        parsed = JSON.parse(text);
      } catch {
        parsed = null;
      }
    }
    return { status: upstreamRes.status, data: parsed };
  });
}

function sendUpstreamError(res: Response, status: number): void {
  if (status === 401) {
    res.status(401).json({
      error: 'Temporary mailbox session expired.',
      code: 'SESSION_EXPIRED',
    });
    return;
  }
  if (status === 429) {
    res.status(429).json({
      error: 'Mail provider rate limit exceeded. Please try again shortly.',
      code: 'RATE_LIMITED',
    });
    return;
  }
  if (status === 404) {
    res.status(404).json({
      error: 'Requested mailbox resource was not found.',
      code: 'NOT_FOUND',
    });
    return;
  }
  if (status >= 400 && status < 500) {
    res.status(400).json({
      error: 'Request rejected by mail provider.',
      code: 'BAD_REQUEST',
    });
    return;
  }
  res.status(502).json({
    error: 'Upstream temporary mail provider is currently unavailable.',
    code: 'UPSTREAM_ERROR',
  });
}

function handleCaughtError(res: Response, err: unknown): void {
  if (err instanceof Error && (err.name === 'TimeoutError' || err.name === 'AbortError')) {
    res.status(504).json({
      error: 'Temporary mail provider timed out.',
      code: 'UPSTREAM_TIMEOUT',
    });
    return;
  }
  res.status(502).json({
    error: 'Unable to reach temporary mail provider.',
    code: 'UPSTREAM_ERROR',
  });
}

export function createMailTmRouter(): express.Router {
  const router = express.Router();

  // Per-IP safeguard (60 req/min covers creating mailbox + 10s polling + reading emails comfortably)
  router.use(
    createIpRateLimitMiddleware({
      maxRequests: 60,
      windowMs: 60_000,
    })
  );

  // Prevent caching of sensitive ephemeral inbox responses
  router.use((_req, res, next) => {
    res.setHeader('Cache-Control', 'no-store');
    next();
  });

  // 1. Fetch active Mail.tm domains
  router.get('/domains', async (req: Request, res: Response) => {
    const rawPage = req.query.page;
    let query = '';
    if (rawPage !== undefined) {
      if (typeof rawPage !== 'string' || !/^\d{1,3}$/.test(rawPage)) {
        res.status(400).json({ error: 'Invalid page parameter', code: 'INVALID_INPUT' });
        return;
      }
      query = `?page=${rawPage}`;
    }

    try {
      const upstream = await callMailTmUpstream(`/domains${query}`, { method: 'GET' });
      if (upstream.status < 200 || upstream.status >= 300) {
        sendUpstreamError(res, upstream.status);
        return;
      }
      res.status(200).json(upstream.data ?? []);
    } catch (err) {
      handleCaughtError(res, err);
    }
  });

  // 2. Create temporary Mail.tm account (never logs credentials, never persists data)
  router.post('/accounts', async (req: Request, res: Response) => {
    const validated = validateCredentialPayload(req.body);
    if (!validated) {
      res.status(400).json({
        error: 'Valid email address and password (8-128 chars) are required.',
        code: 'INVALID_INPUT',
      });
      return;
    }

    try {
      const upstream = await callMailTmUpstream('/accounts', {
        method: 'POST',
        body: validated,
      });
      if (upstream.status < 200 || upstream.status >= 300) {
        sendUpstreamError(res, upstream.status);
        return;
      }
      const payload = (upstream.data ?? {}) as { id?: string; address?: string };
      res.status(201).json({
        id: payload.id ?? '',
        address: payload.address ?? validated.address,
      });
    } catch (err) {
      handleCaughtError(res, err);
    }
  });

  // 3. Authenticate temporary Mail.tm account and return ephemeral bearer token
  router.post('/token', async (req: Request, res: Response) => {
    const validated = validateCredentialPayload(req.body);
    if (!validated) {
      res.status(400).json({
        error: 'Valid email address and password are required.',
        code: 'INVALID_INPUT',
      });
      return;
    }

    try {
      const upstream = await callMailTmUpstream('/token', {
        method: 'POST',
        body: validated,
      });
      if (upstream.status < 200 || upstream.status >= 300) {
        sendUpstreamError(res, upstream.status);
        return;
      }
      const payload = (upstream.data ?? {}) as { id?: string; token?: string };
      if (!payload.token) {
        sendUpstreamError(res, 502);
        return;
      }
      res.status(200).json({
        id: payload.id ?? '',
        token: payload.token,
      });
    } catch (err) {
      handleCaughtError(res, err);
    }
  });

  // 4. Retrieve incoming messages for authenticated session
  router.get('/messages', async (req: Request, res: Response) => {
    const token = extractBearerToken(req.headers.authorization);
    if (!token) {
      res.status(401).json({ error: 'Bearer token required.', code: 'SESSION_EXPIRED' });
      return;
    }

    const rawPage = req.query.page;
    let query = '';
    if (rawPage !== undefined) {
      if (typeof rawPage !== 'string' || !/^\d{1,3}$/.test(rawPage)) {
        res.status(400).json({ error: 'Invalid page parameter', code: 'INVALID_INPUT' });
        return;
      }
      query = `?page=${rawPage}`;
    }

    try {
      const upstream = await callMailTmUpstream(`/messages${query}`, {
        method: 'GET',
        token,
      });
      if (upstream.status < 200 || upstream.status >= 300) {
        sendUpstreamError(res, upstream.status);
        return;
      }
      res.status(200).json(upstream.data ?? []);
    } catch (err) {
      handleCaughtError(res, err);
    }
  });

  // 5. Retrieve a single email message by validated ID
  router.get('/messages/:id', async (req: Request, res: Response) => {
    const token = extractBearerToken(req.headers.authorization);
    if (!token) {
      res.status(401).json({ error: 'Bearer token required.', code: 'SESSION_EXPIRED' });
      return;
    }

    const messageId = validateMessageId(req.params.id);
    if (!messageId) {
      res.status(400).json({ error: 'Invalid message identifier.', code: 'INVALID_INPUT' });
      return;
    }

    try {
      const upstream = await callMailTmUpstream(`/messages/${encodeURIComponent(messageId)}`, {
        method: 'GET',
        token,
      });
      if (upstream.status < 200 || upstream.status >= 300) {
        sendUpstreamError(res, upstream.status);
        return;
      }
      res.status(200).json(upstream.data ?? {});
    } catch (err) {
      handleCaughtError(res, err);
    }
  });

  // Reject any unexpected method or subpath inside /api/mailtm
  router.use((_req: Request, res: Response) => {
    res.status(404).json({
      error: 'Unsupported Mail.tm endpoint.',
      code: 'NOT_FOUND',
    });
  });

  return router;
}

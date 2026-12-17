import express from 'express';
import type { Request, Response } from 'express';
import { createIpRateLimitMiddleware } from '../middleware/rateLimit.ts';

export const DESTINATION_CONTACT_EMAIL = 'adawati.contact@gmail.com';
export const DEFAULT_CONTACT_TIMEOUT_MS = 10_000;

export const CONTACT_FIELD_LIMITS = {
  nameMin: 2,
  nameMax: 100,
  emailMin: 5,
  emailMax: 254,
  subjectMin: 2,
  subjectMax: 150,
  messageMin: 10,
  messageMax: 3000,
} as const;

const ALLOWED_KEYS = new Set(['name', 'email', 'subject', 'message', 'lang']);
const SUPPORTED_LANGS = new Set(['ar', 'en', 'fr', 'es', 'tr', 'id']);
const EMAIL_REGEX = /^[^\s@]{1,64}@[a-zA-Z0-9.-]{3,190}\.[a-zA-Z]{2,24}$/;
const HEADER_CONTROL_REGEX = /[\r\n\0\x00-\x1f\x7f]/;
const BODY_CONTROL_REGEX = /[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/;

export type ContactValidationErrorType = 'required' | 'email' | 'tooShort' | 'tooLong';

export interface ValidatedContactPayload {
  name: string;
  email: string;
  subject: string;
  message: string;
  lang: string;
}

export type ContactValidationResult =
  | { ok: true; data: ValidatedContactPayload }
  | { ok: false; errorType: ContactValidationErrorType; error: string };

export function validateContactPayload(body: unknown): ContactValidationResult {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { ok: false, errorType: 'required', error: 'Invalid request payload.' };
  }

  const record = body as Record<string, unknown>;
  for (const key of Object.keys(record)) {
    if (!ALLOWED_KEYS.has(key)) {
      return { ok: false, errorType: 'required', error: 'Unexpected field in request payload.' };
    }
  }

  const rawName = record.name;
  const rawEmail = record.email;
  const rawSubject = record.subject;
  const rawMessage = record.message;
  const rawLang = record.lang;

  if (
    typeof rawName !== 'string' ||
    typeof rawEmail !== 'string' ||
    typeof rawSubject !== 'string' ||
    typeof rawMessage !== 'string'
  ) {
    return { ok: false, errorType: 'required', error: 'All contact fields are required.' };
  }

  if (
    HEADER_CONTROL_REGEX.test(rawName) ||
    HEADER_CONTROL_REGEX.test(rawEmail) ||
    HEADER_CONTROL_REGEX.test(rawSubject) ||
    BODY_CONTROL_REGEX.test(rawMessage)
  ) {
    return {
      ok: false,
      errorType: 'required',
      error: 'Invalid characters detected in contact fields.',
    };
  }

  const name = rawName.trim();
  const email = rawEmail.trim();
  const subject = rawSubject.trim();
  const message = rawMessage.trim();

  if (!name || !email || !subject || !message) {
    return { ok: false, errorType: 'required', error: 'All contact fields are required.' };
  }

  if (
    name.length > CONTACT_FIELD_LIMITS.nameMax ||
    email.length > CONTACT_FIELD_LIMITS.emailMax ||
    subject.length > CONTACT_FIELD_LIMITS.subjectMax ||
    message.length > CONTACT_FIELD_LIMITS.messageMax
  ) {
    return {
      ok: false,
      errorType: 'tooLong',
      error: 'One or more fields exceed the maximum allowed length.',
    };
  }

  if (email.length < CONTACT_FIELD_LIMITS.emailMin || !EMAIL_REGEX.test(email)) {
    return { ok: false, errorType: 'email', error: 'A valid email address is required.' };
  }

  if (
    name.length < CONTACT_FIELD_LIMITS.nameMin ||
    subject.length < CONTACT_FIELD_LIMITS.subjectMin ||
    message.length < CONTACT_FIELD_LIMITS.messageMin
  ) {
    return {
      ok: false,
      errorType: 'tooShort',
      error: 'Input fields do not meet the minimum required length.',
    };
  }

  const lang =
    typeof rawLang === 'string' && SUPPORTED_LANGS.has(rawLang.trim()) ? rawLang.trim() : 'en';

  return {
    ok: true,
    data: {
      name,
      email: email.toLowerCase(),
      subject,
      message,
      lang,
    },
  };
}

function isPrivateOrLoopbackHost(hostname: string): boolean {
  const lower = hostname.toLowerCase();
  if (
    lower === 'localhost' ||
    lower === '127.0.0.1' ||
    lower === '::1' ||
    lower === '0.0.0.0' ||
    lower.endsWith('.local') ||
    lower.endsWith('.internal')
  ) {
    return true;
  }
  if (/^10\./.test(lower) || /^192\.168\./.test(lower) || /^169\.254\./.test(lower)) {
    return true;
  }
  const match172 = /^172\.(\d{1,3})\./.exec(lower);
  if (match172) {
    const second = Number(match172[1]);
    if (second >= 16 && second <= 31) return true;
  }
  return false;
}

export function resolveConfiguredWebhookUrl(
  rawUrl: string | undefined,
  allowInsecureForTest = false
): string | null {
  if (!rawUrl || typeof rawUrl !== 'string') return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return null;
  }

  if (allowInsecureForTest) {
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null;
    return parsed.toString();
  }

  if (parsed.protocol !== 'https:') return null;
  if (parsed.username || parsed.password) return null;
  if (isPrivateOrLoopbackHost(parsed.hostname)) return null;

  return parsed.toString();
}

export function verifyWebhookDeliveryResponse(
  status: number,
  contentType: string | null,
  bodyText: string
): boolean {
  if (status < 200 || status >= 300) {
    return false;
  }

  const trimmed = bodyText.trim();
  const normalizedType = (contentType ?? '').toLowerCase();

  if (
    normalizedType.includes('text/html') ||
    /^<!doctype\s+html/i.test(trimmed) ||
    /^<html/i.test(trimmed)
  ) {
    return false;
  }

  if (!trimmed) {
    return false;
  }

  if (
    normalizedType.includes('application/json') ||
    trimmed.startsWith('{') ||
    trimmed.startsWith('[')
  ) {
    try {
      const parsed = JSON.parse(trimmed) as Record<string, unknown>;
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        return false;
      }
      if (
        parsed.ok === false ||
        parsed.success === false ||
        parsed.delivered === false ||
        parsed.status === 'error' ||
        Boolean(parsed.error)
      ) {
        return false;
      }
      return (
        parsed.ok === true ||
        parsed.success === true ||
        parsed.delivered === true ||
        parsed.status === 'ok' ||
        parsed.status === 'sent'
      );
    } catch {
      return false;
    }
  }

  return false;
}

const MAX_WEBHOOK_REDIRECTS = 5;
const REDIRECT_STATUSES = new Set([301, 302, 303, 307, 308]);

async function postWithSafeRedirects(
  fetchImpl: typeof fetch,
  initialUrl: string,
  payloadJson: string,
  timeoutMs: number,
  allowInsecureForTest: boolean
): Promise<globalThis.Response | null> {
  const signal = AbortSignal.timeout(timeoutMs);
  let currentUrl = initialUrl;
  let method: 'POST' | 'GET' = 'POST';

  for (let hop = 0; hop <= MAX_WEBHOOK_REDIRECTS; hop++) {
    const headers: Record<string, string> = {
      Accept: 'application/json',
    };
    const init: RequestInit = {
      method,
      headers,
      redirect: 'manual',
      signal,
    };
    if (method === 'POST') {
      headers['Content-Type'] = 'application/json';
      init.body = payloadJson;
    }

    const res = await fetchImpl(currentUrl, init);
    if (!REDIRECT_STATUSES.has(res.status)) {
      return res;
    }

    const location = res.headers.get('location');
    if (!location || hop === MAX_WEBHOOK_REDIRECTS) {
      return null;
    }

    let nextUrl: string;
    try {
      nextUrl = new URL(location, currentUrl).toString();
    } catch {
      return null;
    }

    const validatedNext = resolveConfiguredWebhookUrl(nextUrl, allowInsecureForTest);
    if (!validatedNext) {
      return null;
    }

    if (res.status === 301 || res.status === 302 || res.status === 303) {
      method = 'GET';
    }
    currentUrl = validatedNext;
  }

  return null;
}

export interface ContactRouterOptions {
  webhookUrl?: string;
  getWebhookUrl?: () => string | undefined;
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
  maxRequests?: number;
  windowMs?: number;
  allowInsecureForTest?: boolean;
}

export function createContactRouter(options: ContactRouterOptions = {}): express.Router {
  const router = express.Router();
  const fetchImpl = options.fetchImpl ?? fetch;
  const timeoutMs = options.timeoutMs ?? DEFAULT_CONTACT_TIMEOUT_MS;
  const allowInsecureForTest = Boolean(options.allowInsecureForTest);

  router.use(
    createIpRateLimitMiddleware({
      maxRequests: options.maxRequests ?? 5,
      windowMs: options.windowMs ?? 10 * 60_000,
    })
  );

  router.use((_req, res, next) => {
    res.setHeader('Cache-Control', 'no-store');
    next();
  });

  router.post('/', async (req: Request, res: Response) => {
    const validated = validateContactPayload(req.body);
    if (!validated.ok) {
      res.status(400).json({
        error: validated.error,
        code: 'INVALID_INPUT',
        errorType: validated.errorType,
      });
      return;
    }

    const rawWebhookUrl = options.getWebhookUrl
      ? options.getWebhookUrl()
      : options.webhookUrl !== undefined
      ? options.webhookUrl
      : process.env.CONTACT_WEBHOOK_URL;

    const webhookUrl = resolveConfiguredWebhookUrl(rawWebhookUrl, allowInsecureForTest);
    if (!webhookUrl) {
      res.status(503).json({
        error: 'Contact delivery service is not configured yet.',
        code: 'SERVICE_UNAVAILABLE',
      });
      return;
    }

    const forwardPayload = {
      to: DESTINATION_CONTACT_EMAIL,
      name: validated.data.name,
      email: validated.data.email,
      subject: validated.data.subject,
      message: validated.data.message,
      lang: validated.data.lang,
      source: 'adawati-contact-form',
      submittedAt: new Date().toISOString(),
    };

    try {
      const upstreamRes = await postWithSafeRedirects(
        fetchImpl,
        webhookUrl,
        JSON.stringify(forwardPayload),
        timeoutMs,
        allowInsecureForTest
      );

      if (!upstreamRes) {
        res.status(502).json({
          error: 'Contact delivery provider returned an invalid redirect.',
          code: 'UPSTREAM_ERROR',
        });
        return;
      }

      const responseText = await upstreamRes.text();
      const confirmed = verifyWebhookDeliveryResponse(
        upstreamRes.status,
        upstreamRes.headers.get('content-type'),
        responseText
      );

      if (!confirmed) {
        res.status(502).json({
          error: 'Contact delivery provider rejected or failed to confirm the message.',
          code: 'UPSTREAM_ERROR',
        });
        return;
      }

      res.status(200).json({
        ok: true,
        destination: DESTINATION_CONTACT_EMAIL,
      });
    } catch (err) {
      if (err instanceof Error && (err.name === 'TimeoutError' || err.name === 'AbortError')) {
        res.status(504).json({
          error: 'Contact delivery service timed out.',
          code: 'UPSTREAM_TIMEOUT',
        });
        return;
      }
      res.status(502).json({
        error: 'Unable to reach contact delivery service.',
        code: 'UPSTREAM_ERROR',
      });
    }
  });

  router.use((_req: Request, res: Response) => {
    res.status(404).json({
      error: 'Unsupported contact endpoint.',
      code: 'NOT_FOUND',
    });
  });

  return router;
}

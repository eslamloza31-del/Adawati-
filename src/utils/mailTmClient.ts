import { SITE_CONFIG } from '../config/site';

export interface MailTmDomain {
  id: string;
  domain: string;
  isActive: boolean;
}

export interface MailTmMessageSummary {
  id: string;
  from: { address: string; name: string };
  to: { address: string; name: string }[];
  subject: string;
  intro: string;
  seen: boolean;
  createdAt: string;
  size: number;
}

export interface MailTmMessageDetail extends MailTmMessageSummary {
  text?: string;
  html?: string[];
  attachments?: { id: string; filename: string; contentType: string; size: number }[];
}

export interface MailTmAccount {
  id: string;
  address: string;
  token: string;
  domain: string;
}

export class MailTmRateLimitError extends Error {
  constructor(message = 'Rate limit exceeded') {
    super(message);
    this.name = 'MailTmRateLimitError';
  }
}

export class MailTmSessionExpiredError extends Error {
  constructor(message = 'Temporary mailbox session expired') {
    super(message);
    this.name = 'MailTmSessionExpiredError';
  }
}

export class MailTmNetworkError extends Error {
  constructor(message = 'Network error communicating with Mail.tm') {
    super(message);
    this.name = 'MailTmNetworkError';
  }
}

/**
 * Sliding-window rate limiter enforcing <= 8 requests per second for Mail.tm API.
 */
export class SlidingWindowRateLimiter {
  private readonly maxRequests: number;
  private readonly windowMs: number;
  private timestamps: number[] = [];
  private queue: Promise<void> = Promise.resolve();

  constructor(maxRequests = SITE_CONFIG.apis.mailTmMaxReqPerSec, windowMs = 1000) {
    this.maxRequests = maxRequests;
    this.windowMs = windowMs;
  }

  async schedule<T>(fn: () => Promise<T>): Promise<T> {
    let release!: () => void;
    const prev = this.queue;
    this.queue = new Promise<void>((res) => {
      release = res;
    });

    await prev;
    try {
      const now = Date.now();
      this.timestamps = this.timestamps.filter((t) => now - t < this.windowMs);
      if (this.timestamps.length >= this.maxRequests) {
        const waitMs = Math.max(20, this.windowMs - (now - this.timestamps[0]) + 15);
        await new Promise((r) => setTimeout(r, waitMs));
      }
      this.timestamps.push(Date.now());
    } finally {
      release();
    }
    return fn();
  }
}

const limiter = new SlidingWindowRateLimiter(SITE_CONFIG.apis.mailTmMaxReqPerSec, 1000);

async function mailTmFetch<T>(
  path: string,
  options: RequestInit = {},
  attempt = 0
): Promise<T> {
  return limiter.schedule(async () => {
    let res: Response;
    try {
      res = await fetch(`${SITE_CONFIG.apis.mailTmBaseUrl}${path}`, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          ...(options.headers ?? {}),
        },
      });
    } catch {
      throw new MailTmNetworkError();
    }

    if (res.status === 401) {
      throw new MailTmSessionExpiredError();
    }

    if (res.status === 429) {
      if (attempt < 2) {
        const delayMs = 650 * (attempt + 1);
        await new Promise((r) => setTimeout(r, delayMs));
        return mailTmFetch<T>(path, options, attempt + 1);
      }
      throw new MailTmRateLimitError();
    }

    if (!res.ok) {
      throw new MailTmNetworkError(`Mail.tm HTTP ${res.status}`);
    }

    if (res.status === 204) {
      return undefined as T;
    }

    return (await res.json()) as T;
  });
}

function randomTokenString(len = 10): string {
  const chars = 'abcdefghijkmnopqrstuvwxyz23456789';
  const arr = new Uint8Array(len);
  globalThis.crypto.getRandomValues(arr);
  return Array.from(arr, (b) => chars[b % chars.length]).join('');
}

export async function fetchActiveDomains(): Promise<MailTmDomain[]> {
  const data = await mailTmFetch<MailTmDomain[] | { 'hydra:member': MailTmDomain[] }>('/domains');
  const list = Array.isArray(data) ? data : data['hydra:member'] ?? [];
  return list.filter((d) => d.isActive !== false);
}

export async function createTempMailbox(): Promise<MailTmAccount> {
  const domains = await fetchActiveDomains();
  if (domains.length === 0) {
    throw new MailTmNetworkError('No active Mail.tm domains available');
  }
  const chosenDomain = domains[0].domain;
  const localPart = `adw_${randomTokenString(9)}`;
  const address = `${localPart}@${chosenDomain}`;
  const password = `Pw!${randomTokenString(16)}`;

  const created = await mailTmFetch<{ id: string; address: string }>('/accounts', {
    method: 'POST',
    body: JSON.stringify({ address, password }),
  });

  const tokenResp = await mailTmFetch<{ token: string }>('/token', {
    method: 'POST',
    body: JSON.stringify({ address, password }),
  });

  // Password is intentionally discarded immediately after token issuance.
  return {
    id: created.id,
    address: created.address || address,
    token: tokenResp.token,
    domain: chosenDomain,
  };
}

export async function fetchMessages(token: string): Promise<MailTmMessageSummary[]> {
  const data = await mailTmFetch<
    MailTmMessageSummary[] | { 'hydra:member': MailTmMessageSummary[] }
  >('/messages', {
    headers: { Authorization: `Bearer ${token}` },
  });
  return Array.isArray(data) ? data : data['hydra:member'] ?? [];
}

export async function fetchMessageDetail(
  token: string,
  messageId: string
): Promise<MailTmMessageDetail> {
  return mailTmFetch<MailTmMessageDetail>(`/messages/${encodeURIComponent(messageId)}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
}

/**
 * Wraps incoming HTML emails with defense-in-depth stripping and a strict CSP header
 * inside an empty-sandbox iframe.
 */
export function buildSafeEmailSrcDoc(htmlParts: string[]): string {
  const joined = htmlParts.join('\n');
  const cleaned = joined
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/<(?:iframe|object|embed|form|base)\b[^>]*>[\s\S]*?<\/(?:iframe|object|embed|form|base)>/gi, '')
    .replace(/<(?:iframe|object|embed|base|meta)\b[^>]*\/?>/gi, '')
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/(href|src)\s*=\s*(["'])\s*javascript:[^"']*\2/gi, '$1=$2#$2');

  return [
    '<!doctype html>',
    '<html><head><meta charset="utf-8" />',
    '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; img-src https: data:;" />',
    '<style>body{font-family:system-ui,-apple-system,sans-serif;font-size:14px;line-height:1.55;color:#0f172a;margin:12px;word-break:break-word;}img{max-width:100%;height:auto;}</style>',
    '</head><body>',
    cleaned,
    '</body></html>',
  ].join('');
}


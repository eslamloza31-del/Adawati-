import fs from 'node:fs';
import path from 'node:path';
import type { NextFunction, Request, Response } from 'express';

export const PERMISSIONS_POLICY_VALUE =
  'camera=(), microphone=(), geolocation=(), payment=(), usb=()';

const STATIC_ASSET_EXTENSIONS = new Set([
  '.js',
  '.mjs',
  '.cjs',
  '.css',
  '.png',
  '.jpg',
  '.jpeg',
  '.webp',
  '.gif',
  '.svg',
  '.ico',
  '.xml',
  '.txt',
  '.json',
  '.webmanifest',
  '.woff',
  '.woff2',
  '.ttf',
  '.otf',
  '.eot',
  '.map',
]);

export interface SecurityHeaderOptions {
  isProduction?: boolean;
  isHttps?: boolean;
}

export const PAGE_CSP_REPORT_ONLY_VALUE = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com data:",
  "img-src 'self' data: blob:",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join('; ');

export const API_CSP_VALUE = "default-src 'none'; frame-ancestors 'none'";

export function isHttpsRequest(req: Pick<Request, 'secure' | 'headers'>): boolean {
  if (req.secure) return true;
  const forwarded = req.headers['x-forwarded-proto'];
  const raw = Array.isArray(forwarded) ? forwarded[0] : forwarded;
  if (typeof raw === 'string') {
    const firstProto = raw.split(',')[0]?.trim().toLowerCase();
    if (firstProto === 'https') return true;
  }
  return false;
}

/**
 * Returns HTTP security headers compatible with AI Studio's preview iframe,
 * React/Vite runtime, Google Fonts, blob/data tool previews, and Mail.tm sandbox.
 */
export function buildSecurityHeaders(
  isApiRoute: boolean,
  options: SecurityHeaderOptions = {}
): Record<string, string> {
  const headers: Record<string, string> = {
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': PERMISSIONS_POLICY_VALUE,
  };

  if (options.isProduction && options.isHttps) {
    headers['Strict-Transport-Security'] = 'max-age=31536000; includeSubDomains';
  }

  if (isApiRoute) {
    headers['X-Frame-Options'] = 'DENY';
    headers['Content-Security-Policy'] = API_CSP_VALUE;
  } else {
    headers['Content-Security-Policy-Report-Only'] = PAGE_CSP_REPORT_ONLY_VALUE;
  }

  return headers;
}

export function securityHeadersMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const isApi = req.path === '/api' || req.path.startsWith('/api/');
  const headers = buildSecurityHeaders(isApi, {
    isProduction: process.env.NODE_ENV === 'production',
    isHttps: isHttpsRequest(req),
  });
  for (const [name, value] of Object.entries(headers)) {
    res.setHeader(name, value);
  }
  next();
}

export function createHealthPayload() {
  return {
    status: 'ok' as const,
    service: 'adawati',
    timestamp: new Date().toISOString(),
  };
}

/**
 * Identifies static asset URLs (by /assets/ prefix or file extension) so
 * missing static files return HTTP 404 instead of SPA HTML.
 */
export function isStaticAssetRequest(reqPath: string): boolean {
  const cleanPath = reqPath.split('?')[0];
  if (cleanPath.startsWith('/assets/')) {
    return true;
  }
  const ext = path.posix.extname(cleanPath).toLowerCase();
  if (!ext) {
    return false;
  }
  return STATIC_ASSET_EXTENSIONS.has(ext) || /^[a-z0-9]{1,12}$/i.test(ext.slice(1));
}

/**
 * Computes Cache-Control headers for static files served in production:
 * - Vite content-hashed chunks/styles under /assets/ get immutable 1-year caching
 * - Unhashed brand/favicon/font assets get 1-day caching with SWR
 * - Root metadata/sitemaps/ads.txt/manifest get short 1-hour caching
 */
export function getStaticAssetCacheControl(reqPath: string): string {
  const cleanPath = reqPath.split('?')[0];
  if (
    cleanPath.startsWith('/assets/') &&
    !cleanPath.startsWith('/assets/brand/') &&
    /-[A-Za-z0-9_-]{6,}\.[a-z0-9]+$/i.test(cleanPath)
  ) {
    return 'public, max-age=31536000, immutable';
  }
  if (/\.(png|webp|jpg|jpeg|gif|svg|ico|woff|woff2|ttf|otf)$/i.test(cleanPath)) {
    return 'public, max-age=86400, stale-while-revalidate=604800';
  }
  return 'public, max-age=3600';
}

/**
 * In Vite development mode, prevents Vite's SPA HTML fallback from serving
 * HTTP 200 index.html for nonexistent static files (e.g. /missing.png) while
 * leaving Vite internals (/@*, /src/*, /node_modules/*) and real public/ files intact.
 */
export function shouldReturnDevStatic404(
  method: string,
  reqPath: string,
  publicDir: string
): boolean {
  if (method !== 'GET' && method !== 'HEAD') {
    return false;
  }
  const cleanPath = reqPath.split('?')[0];
  if (
    cleanPath === '/index.html' ||
    cleanPath.startsWith('/api/') ||
    cleanPath.startsWith('/@') ||
    cleanPath.startsWith('/src/') ||
    cleanPath.startsWith('/node_modules/')
  ) {
    return false;
  }
  if (!isStaticAssetRequest(cleanPath)) {
    return false;
  }

  let decoded: string;
  try {
    decoded = decodeURIComponent(cleanPath);
  } catch {
    return true;
  }
  if (decoded.includes('\0')) {
    return true;
  }

  const normalizedRel = path.posix.normalize(decoded).replace(/^\/+/, '');
  if (!normalizedRel || normalizedRel.startsWith('..')) {
    return true;
  }

  const resolvedPublicDir = path.resolve(publicDir);
  const candidate = path.resolve(resolvedPublicDir, normalizedRel);
  if (
    candidate !== resolvedPublicDir &&
    !candidate.startsWith(`${resolvedPublicDir}${path.sep}`)
  ) {
    return true;
  }

  try {
    return !fs.statSync(candidate).isFile();
  } catch {
    return true;
  }
}

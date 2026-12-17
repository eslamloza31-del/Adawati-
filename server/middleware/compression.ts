import zlib from 'node:zlib';
import type { NextFunction, Request, Response } from 'express';

export type SupportedCompressionEncoding = 'br' | 'gzip';

export interface CompressionOptions {
  threshold?: number;
}

const DEFAULT_THRESHOLD_BYTES = 1024;

const COMPRESSIBLE_CONTENT_TYPE_RE =
  /^(text\/(?!event-stream\b)|application\/(javascript|ecmascript|json|ld\+json|manifest\+json|xml|xhtml\+xml|x-javascript|wasm)|image\/svg\+xml)/i;

function normalizeHeaderString(value: string | number | string[] | undefined): string {
  if (typeof value === 'string') return value;
  if (typeof value === 'number') return String(value);
  if (Array.isArray(value)) return value.join(', ');
  return '';
}

export function selectCompressionEncoding(
  acceptEncodingHeader: string | string[] | undefined
): SupportedCompressionEncoding | null {
  const raw = normalizeHeaderString(acceptEncodingHeader).toLowerCase();
  if (!raw) return null;

  const encodings = new Map<string, number>();
  for (const part of raw.split(',')) {
    const trimmed = part.trim();
    if (!trimmed) continue;
    const [namePart, ...params] = trimmed.split(';').map((s) => s.trim());
    let q = 1;
    for (const p of params) {
      if (p.startsWith('q=')) {
        const parsed = Number.parseFloat(p.slice(2));
        if (Number.isFinite(parsed)) {
          q = parsed;
        }
      }
    }
    if (q > 0) {
      encodings.set(namePart, q);
    }
  }

  const brQ = encodings.get('br') ?? 0;
  const gzipQ = encodings.get('gzip') ?? encodings.get('x-gzip') ?? 0;

  if (brQ > 0 && brQ >= gzipQ) return 'br';
  if (gzipQ > 0) return 'gzip';
  if (brQ > 0) return 'br';
  return null;
}

export function isCompressibleContentType(
  contentTypeHeader: string | number | string[] | undefined
): boolean {
  const raw = normalizeHeaderString(contentTypeHeader).split(';')[0].trim();
  if (!raw) return false;
  return COMPRESSIBLE_CONTENT_TYPE_RE.test(raw);
}

export interface CompressionDecisionInput {
  method: string;
  statusCode: number;
  contentType: string | number | string[] | undefined;
  contentEncoding: string | number | string[] | undefined;
  cacheControl: string | number | string[] | undefined;
  contentLength: string | number | string[] | undefined;
  knownBodyBytes?: number;
  threshold: number;
}

export function shouldCompressResponse(input: CompressionDecisionInput): boolean {
  if (input.method === 'HEAD') return false;
  if (
    input.statusCode < 200 ||
    input.statusCode === 204 ||
    input.statusCode === 206 ||
    input.statusCode === 304
  ) {
    return false;
  }

  const existingEncoding = normalizeHeaderString(input.contentEncoding).trim().toLowerCase();
  if (existingEncoding && existingEncoding !== 'identity') {
    return false;
  }

  const cacheControl = normalizeHeaderString(input.cacheControl).toLowerCase();
  if (cacheControl.includes('no-transform')) {
    return false;
  }

  if (!isCompressibleContentType(input.contentType)) {
    return false;
  }

  if (typeof input.knownBodyBytes === 'number') {
    return input.knownBodyBytes >= input.threshold;
  }

  const headerLengthRaw = normalizeHeaderString(input.contentLength).trim();
  if (headerLengthRaw) {
    const parsedLength = Number.parseInt(headerLengthRaw, 10);
    if (Number.isFinite(parsedLength) && parsedLength < input.threshold) {
      return false;
    }
  }

  return true;
}

function appendVaryAcceptEncoding(res: Response): void {
  const current = normalizeHeaderString(res.getHeader('vary'));
  if (!current) {
    res.setHeader('Vary', 'Accept-Encoding');
    return;
  }
  const tokens = current
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
  if (!tokens.includes('accept-encoding') && !tokens.includes('*')) {
    res.setHeader('Vary', `${current}, Accept-Encoding`);
  }
}

function toBuffer(chunk: unknown, encoding?: BufferEncoding): Buffer {
  if (Buffer.isBuffer(chunk)) return chunk;
  if (chunk instanceof Uint8Array) return Buffer.from(chunk);
  if (typeof chunk === 'string') return Buffer.from(chunk, encoding ?? 'utf8');
  return Buffer.from(String(chunk));
}

/**
 * Zero-dependency Gzip + Brotli response compression middleware built on Node's
 * native `zlib`. Respects `Accept-Encoding`, skips binary/small/no-transform/HEAD/206
 * responses, forwards zlib backpressure drains cleanly for streamed static files,
 * weakens strong ETags when compressing, and cleans up streams on close.
 */
export function compressionMiddleware(options: CompressionOptions = {}) {
  const threshold = options.threshold ?? DEFAULT_THRESHOLD_BYTES;

  return function adawatiCompression(req: Request, res: Response, next: NextFunction): void {
    if (req.method === 'HEAD') {
      next();
      return;
    }

    const selectedEncoding = selectCompressionEncoding(req.headers['accept-encoding']);
    if (!selectedEncoding) {
      next();
      return;
    }

    const origWriteHead = res.writeHead.bind(res);
    const origWrite = res.write.bind(res);
    const origEnd = res.end.bind(res);

    let decided = false;
    let wroteChunk = false;
    let waitingSocketDrain = false;
    let waitingCompressorDrain = false;
    let compressor: zlib.BrotliCompress | zlib.Gzip | null = null;
    const pendingCallbacks: Array<() => void> = [];

    const flushPendingCallbacks = () => {
      while (pendingCallbacks.length > 0) {
        const cb = pendingCallbacks.shift();
        cb?.();
      }
    };

    const decide = (knownBodyBytes?: number) => {
      if (decided) return;
      decided = true;

      const contentType = res.getHeader('content-type');
      const hasRange = Boolean(res.getHeader('content-range'));
      const shouldCompress =
        !hasRange &&
        shouldCompressResponse({
          method: req.method,
          statusCode: res.statusCode,
          contentType,
          contentEncoding: res.getHeader('content-encoding'),
          cacheControl: res.getHeader('cache-control'),
          contentLength: res.getHeader('content-length'),
          knownBodyBytes,
          threshold,
        });

      if (isCompressibleContentType(contentType) && !res.headersSent) {
        appendVaryAcceptEncoding(res);
      }

      if (!shouldCompress || res.headersSent) {
        return;
      }

      res.removeHeader('Content-Length');
      res.setHeader('Content-Encoding', selectedEncoding);

      const etag = res.getHeader('etag');
      if (typeof etag === 'string' && !etag.startsWith('W/')) {
        res.setHeader('ETag', `W/${etag}`);
      }

      compressor =
        selectedEncoding === 'br'
          ? zlib.createBrotliCompress({
              params: {
                [zlib.constants.BROTLI_PARAM_QUALITY]: 4,
              },
            })
          : zlib.createGzip({ level: 6 });

      compressor.on('data', (compressedChunk: Buffer) => {
        if (!origWrite(compressedChunk)) {
          waitingSocketDrain = true;
          compressor?.pause();
        }
      });

      compressor.on('drain', () => {
        if (waitingCompressorDrain && !waitingSocketDrain) {
          waitingCompressorDrain = false;
          res.emit('drain');
        }
      });

      compressor.on('end', () => {
        origEnd(() => {
          flushPendingCallbacks();
        });
      });

      compressor.on('error', () => {
        if (!res.writableEnded) {
          origEnd(() => {
            flushPendingCallbacks();
          });
        }
      });
    };

    const onDrain = () => {
      if (waitingSocketDrain) {
        waitingSocketDrain = false;
        compressor?.resume();
        if (waitingCompressorDrain && compressor && !compressor.writableNeedDrain) {
          waitingCompressorDrain = false;
          res.emit('drain');
        }
      }
    };
    const onClose = () => {
      if (compressor && !compressor.destroyed) {
        compressor.destroy();
      }
      flushPendingCallbacks();
    };

    res.on('drain', onDrain);
    res.on('close', onClose);

    res.writeHead = function wrappedWriteHead(
      statusCode: number,
      reasonOrHeaders?: string | Record<string, string | number | readonly string[]>,
      maybeHeaders?: Record<string, string | number | readonly string[]>
    ): Response {
      res.statusCode = statusCode;
      let statusMessage: string | undefined;
      let headersObj: Record<string, string | number | readonly string[]> | undefined;

      if (typeof reasonOrHeaders === 'string') {
        statusMessage = reasonOrHeaders;
        headersObj = maybeHeaders;
      } else if (reasonOrHeaders && typeof reasonOrHeaders === 'object') {
        headersObj = reasonOrHeaders;
      }

      if (headersObj) {
        for (const [k, v] of Object.entries(headersObj)) {
          if (v !== undefined) {
            res.setHeader(k, v as string | number | readonly string[]);
          }
        }
      }

      decide(undefined);

      if (statusMessage !== undefined) {
        return origWriteHead(statusCode, statusMessage);
      }
      return origWriteHead(statusCode);
    } as typeof res.writeHead;

    res.write = function wrappedWrite(
      chunk: unknown,
      encodingOrCb?: BufferEncoding | ((error?: Error | null) => void),
      cb?: (error?: Error | null) => void
    ): boolean {
      const encoding = typeof encodingOrCb === 'string' ? encodingOrCb : undefined;
      const callback = typeof encodingOrCb === 'function' ? encodingOrCb : cb;

      if (!decided) {
        decide(undefined);
      }
      wroteChunk = true;

      if (!compressor) {
        return encoding
          ? origWrite(chunk as string, encoding, callback)
          : origWrite(chunk as Uint8Array, callback);
      }

      const buf = toBuffer(chunk, encoding);
      const ok = compressor.write(buf, callback);
      if (!ok) {
        waitingCompressorDrain = true;
      }
      return ok;
    } as typeof res.write;

    res.end = function wrappedEnd(
      chunkOrCb?: unknown | (() => void),
      encodingOrCb?: BufferEncoding | (() => void),
      cb?: () => void
    ): Response {
      let chunk: unknown;
      let encoding: BufferEncoding | undefined;
      let callback: (() => void) | undefined;

      if (typeof chunkOrCb === 'function') {
        callback = chunkOrCb as () => void;
      } else {
        chunk = chunkOrCb;
        if (typeof encodingOrCb === 'function') {
          callback = encodingOrCb;
        } else {
          encoding = encodingOrCb;
          callback = cb;
        }
      }

      if (!decided) {
        const knownLength =
          !wroteChunk && chunk !== undefined && chunk !== null
            ? toBuffer(chunk, encoding).byteLength
            : !wroteChunk
            ? 0
            : undefined;
        decide(knownLength);
      }

      if (!compressor) {
        if (chunk === undefined || chunk === null) {
          return origEnd(callback);
        }
        return encoding
          ? origEnd(chunk as string, encoding, callback)
          : origEnd(chunk as Uint8Array, callback);
      }

      if (callback) {
        pendingCallbacks.push(callback);
      }

      if (chunk !== undefined && chunk !== null) {
        compressor.write(toBuffer(chunk, encoding));
      }
      compressor.end();
      return res;
    } as typeof res.end;

    next();
  };
}

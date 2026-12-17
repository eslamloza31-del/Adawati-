import type { NextFunction, Request, Response } from 'express';

export interface RateLimiterOptions {
  maxRequests: number;
  windowMs: number;
}

/**
 * In-memory per-key sliding-window rate limiter with bounded memory cleanup.
 */
export class IpSlidingWindowLimiter {
  private readonly maxRequests: number;
  private readonly windowMs: number;
  private readonly hits = new Map<string, number[]>();

  constructor(options: RateLimiterOptions) {
    this.maxRequests = options.maxRequests;
    this.windowMs = options.windowMs;
  }

  check(key: string, now = Date.now()): { allowed: boolean; remaining: number; retryAfterSec: number } {
    if (this.hits.size > 5000) {
      this.prune(now);
    }

    const cutoff = now - this.windowMs;
    const prev = this.hits.get(key) ?? [];
    const active = prev.filter((ts) => ts > cutoff);

    if (active.length >= this.maxRequests) {
      const oldest = active[0];
      const retryAfterMs = Math.max(1000, this.windowMs - (now - oldest));
      this.hits.set(key, active);
      return {
        allowed: false,
        remaining: 0,
        retryAfterSec: Math.ceil(retryAfterMs / 1000),
      };
    }

    active.push(now);
    this.hits.set(key, active);
    return {
      allowed: true,
      remaining: Math.max(0, this.maxRequests - active.length),
      retryAfterSec: 0,
    };
  }

  private prune(now: number): void {
    const cutoff = now - this.windowMs;
    for (const [key, list] of this.hits.entries()) {
      const active = list.filter((ts) => ts > cutoff);
      if (active.length === 0) {
        this.hits.delete(key);
      } else {
        this.hits.set(key, active);
      }
    }
  }
}

export function createIpRateLimitMiddleware(options: RateLimiterOptions) {
  const limiter = new IpSlidingWindowLimiter(options);

  return (req: Request, res: Response, next: NextFunction): void => {
    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
    const result = limiter.check(clientIp);
    res.setHeader('X-RateLimit-Limit', String(options.maxRequests));
    res.setHeader('X-RateLimit-Remaining', String(result.remaining));

    if (!result.allowed) {
      res.setHeader('Retry-After', String(result.retryAfterSec));
      res.status(429).json({
        error: 'Too many requests. Please wait a few seconds before retrying.',
        code: 'RATE_LIMITED',
      });
      return;
    }

    next();
  };
}

/**
 * Shared upstream concurrency & rate-limit queue protecting Mail.tm's 8 req/sec quota.
 */
export class UpstreamThrottleQueue {
  private readonly maxRequests: number;
  private readonly windowMs: number;
  private timestamps: number[] = [];
  private queue: Promise<void> = Promise.resolve();

  constructor(maxRequests = 8, windowMs = 1000) {
    this.maxRequests = maxRequests;
    this.windowMs = windowMs;
  }

  async schedule<T>(fn: () => Promise<T>): Promise<T> {
    let release!: () => void;
    const prev = this.queue;
    this.queue = new Promise<void>((resolve) => {
      release = resolve;
    });

    await prev;
    try {
      const now = Date.now();
      this.timestamps = this.timestamps.filter((ts) => now - ts < this.windowMs);
      if (this.timestamps.length >= this.maxRequests) {
        const waitMs = Math.max(25, this.windowMs - (now - this.timestamps[0]) + 15);
        await new Promise((resolve) => setTimeout(resolve, waitMs));
      }
      this.timestamps.push(Date.now());
    } finally {
      release();
    }

    return fn();
  }
}

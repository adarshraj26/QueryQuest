import { NextResponse } from "next/server";

interface Bucket {
  count: number;
  resetAt: number;
}

const MAX_KEYS = 10_000;
const store = new Map<string, Bucket>();

function getClientIp(req: Request): string {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) {
    const first = fwd.split(",")[0]?.trim();
    if (first) return first;
  }
  return req.headers.get("x-real-ip")?.trim() || "local";
}

function pruneExpired(now: number) {
  if (store.size < MAX_KEYS) return;
  for (const [k, v] of store) {
    if (v.resetAt <= now) store.delete(k);
  }
  // If still full, evict oldest entries safely
  if (store.size >= MAX_KEYS) {
    const excess = store.size - Math.floor(MAX_KEYS * 0.8);
    let removed = 0;
    for (const k of store.keys()) {
      store.delete(k);
      removed++;
      if (removed >= excess) break;
    }
  }
}

export interface RateLimitOptions {
  /** Logical bucket namespace, e.g. "mysql-exec" or "challenge-submit" */
  bucket: string;
  /** Maximum requests allowed within windowMs */
  limit: number;
  /** Sliding/fixed window duration in milliseconds */
  windowMs: number;
  /** Optional explicit user/session identifier instead of IP */
  key?: string;
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetAt: number;
  retryAfterSeconds: number;
}

/**
 * Memory-bounded fixed-window rate limiter suitable for single-node Node
 * deployments. For multi-region serverless clusters, swap `store` for
 * Upstash Redis / Redis INCR+EXPIRE with the exact same interface.
 */
export function checkRateLimit(
  req: Request,
  opts: RateLimitOptions
): RateLimitResult {
  const now = Date.now();
  pruneExpired(now);

  const identity = opts.key || getClientIp(req);
  const fullKey = `${opts.bucket}:${identity}`;
  const existing = store.get(fullKey);

  if (!existing || existing.resetAt <= now) {
    const resetAt = now + opts.windowMs;
    store.set(fullKey, { count: 1, resetAt });
    return {
      allowed: true,
      remaining: Math.max(0, opts.limit - 1),
      resetAt,
      retryAfterSeconds: 0,
    };
  }

  existing.count += 1;
  const remaining = Math.max(0, opts.limit - existing.count);
  const allowed = existing.count <= opts.limit;
  const retryAfterSeconds = allowed
    ? 0
    : Math.max(1, Math.ceil((existing.resetAt - now) / 1000));

  return {
    allowed,
    remaining,
    resetAt: existing.resetAt,
    retryAfterSeconds,
  };
}

export function rateLimitResponse(
  result: RateLimitResult,
  message = "Too many requests. Please slow down and try again shortly."
): NextResponse {
  return NextResponse.json(
    {
      error: message,
      retryAfterSeconds: result.retryAfterSeconds,
    },
    {
      status: 429,
      headers: {
        "Retry-After": String(result.retryAfterSeconds),
        "X-RateLimit-Remaining": String(result.remaining),
        "X-RateLimit-Reset": String(Math.ceil(result.resetAt / 1000)),
      },
    }
  );
}

/**
 * Multi-instance distributed rate limiter powered by Upstash Redis REST API.
 * Automatically falls back to the bounded in-memory limiter if Upstash env
 * vars (`UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`) are not set.
 */
export async function checkRateLimitAsync(
  req: Request,
  opts: RateLimitOptions
): Promise<RateLimitResult> {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) {
    return checkRateLimit(req, opts);
  }

  const identity = opts.key || getClientIp(req);
  const fullKey = `qq:rl:${opts.bucket}:${identity}`;
  const ttlSeconds = Math.max(1, Math.ceil(opts.windowMs / 1000));

  try {
    const res = await fetch(`${url}/pipeline`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify([
        ["INCR", fullKey],
        ["EXPIRE", fullKey, ttlSeconds, "NX"],
        ["TTL", fullKey],
      ]),
    });

    if (!res.ok) {
      return checkRateLimit(req, opts);
    }

    const data = (await res.json()) as Array<{ result?: number }>;
    const count = Number(data?.[0]?.result ?? 1);
    const ttl = Math.max(1, Number(data?.[2]?.result ?? ttlSeconds));
    const allowed = count <= opts.limit;

    return {
      allowed,
      remaining: Math.max(0, opts.limit - count),
      resetAt: Date.now() + ttl * 1000,
      retryAfterSeconds: allowed ? 0 : ttl,
    };
  } catch {
    return checkRateLimit(req, opts);
  }
}

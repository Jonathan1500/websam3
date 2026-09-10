import { isIPBlocked, recordRequest } from "./ip-blocklist";

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

interface RateLimitConfig {
  windowMs: number;
  maxRequests: number;
}

const store = new Map<string, RateLimitEntry>();

const CLEANUP_INTERVAL = 60 * 1000;
let lastCleanup = Date.now();

function cleanup() {
  const now = Date.now();
  if (now - lastCleanup < CLEANUP_INTERVAL) return;
  
  lastCleanup = now;
  for (const [key, entry] of store.entries()) {
    if (now > entry.resetAt) {
      store.delete(key);
    }
  }
}

export function checkRateLimit(
  identifier: string,
  config: RateLimitConfig = { windowMs: 60 * 60 * 1000, maxRequests: 10 }
): { allowed: boolean; remaining: number; resetAt: number } {
  cleanup();
  
  const now = Date.now();
  const entry = store.get(identifier);

  if (!entry || now > entry.resetAt) {
    const resetAt = now + config.windowMs;
    store.set(identifier, { count: 1, resetAt });
    return { allowed: true, remaining: config.maxRequests - 1, resetAt };
  }

  if (entry.count >= config.maxRequests) {
    return { allowed: false, remaining: 0, resetAt: entry.resetAt };
  }

  entry.count++;
  return {
    allowed: true,
    remaining: config.maxRequests - entry.count,
    resetAt: entry.resetAt,
  };
}

export function getClientIP(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() || "unknown";
  }
  return request.headers.get("x-real-ip") || "unknown";
}

export function checkIPAndRateLimit(
  request: Request,
  rateLimitKey: string,
  config: RateLimitConfig
): {
  allowed: boolean;
  remaining?: number;
  resetAt?: number;
  retryAfter?: number;
  reason?: string;
} {
  const ip = getClientIP(request);
  
  const blockCheck = isIPBlocked(ip);
  if (blockCheck.blocked) {
    return {
      allowed: false,
      reason: "IP blocked",
    };
  }
  
  const rateCheck = recordRequest(ip);
  if (!rateCheck.allowed) {
    return {
      allowed: false,
      retryAfter: rateCheck.retryAfter,
      reason: "Rate limit exceeded",
    };
  }
  
  const limitCheck = checkRateLimit(`${rateLimitKey}:${ip}`, config);
  if (!limitCheck.allowed) {
    return {
      allowed: false,
      remaining: limitCheck.remaining,
      resetAt: limitCheck.resetAt,
      reason: "Endpoint rate limit exceeded",
    };
  }
  
  return {
    allowed: true,
    remaining: limitCheck.remaining,
    resetAt: limitCheck.resetAt,
  };
}

export const RATE_LIMITS = {
  quote: { windowMs: 60 * 60 * 1000, maxRequests: 5 },
  chat: { windowMs: 60 * 1000, maxRequests: 20 },
  analyze: { windowMs: 60 * 60 * 1000, maxRequests: 3 },
  pricing: { windowMs: 60 * 60 * 1000, maxRequests: 10 },
  webhook: { windowMs: 60 * 1000, maxRequests: 100 },
  pdf: { windowMs: 60 * 1000, maxRequests: 30 },
  telegram: { windowMs: 60 * 60 * 1000, maxRequests: 5 },
  stitch: { windowMs: 60 * 60 * 1000, maxRequests: 10 },
} as const;
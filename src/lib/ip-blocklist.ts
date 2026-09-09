interface IPBlockEntry {
  ip: string;
  reason: string;
  blockedAt: number;
  expiresAt: number | null;
  strikeCount: number;
}

interface IPActivity {
  ip: string;
  requests: number;
  firstRequest: number;
  lastRequest: number;
  blocked: boolean;
}

const blocklist = new Map<string, IPBlockEntry>();
const activity = new Map<string, IPActivity>();

const MAX_REQUESTS_PER_MINUTE = 60;
const MAX_REQUESTS_PER_SECOND = 10;
const STRIKE_THRESHOLD = 3;
const BLOCK_DURATION_1H = 60 * 60 * 1000;
const BLOCK_DURATION_24H = 24 * 60 * 60 * 1000;
const BLOCK_DURATION_PERMANENT = null;
const CLEANUP_INTERVAL = 5 * 60 * 1000;

let lastCleanup = Date.now();

function cleanup() {
  const now = Date.now();
  if (now - lastCleanup < CLEANUP_INTERVAL) return;
  
  lastCleanup = now;
  
  for (const [ip, entry] of blocklist.entries()) {
    if (entry.expiresAt && now > entry.expiresAt) {
      blocklist.delete(ip);
    }
  }
  
  for (const [ip, act] of activity.entries()) {
    if (now - act.lastRequest > 60 * 1000) {
      activity.delete(ip);
    }
  }
}

export function isIPBlocked(ip: string): { blocked: boolean; reason?: string } {
  cleanup();
  
  const entry = blocklist.get(ip);
  if (!entry) {
    return { blocked: false };
  }
  
  if (entry.expiresAt && Date.now() > entry.expiresAt) {
    blocklist.delete(ip);
    return { blocked: false };
  }
  
  return { blocked: true, reason: entry.reason };
}

export function recordRequest(ip: string): { allowed: boolean; retryAfter?: number } {
  const now = Date.now();
  
  const blockCheck = isIPBlocked(ip);
  if (blockCheck.blocked) {
    const entry = blocklist.get(ip);
    const retryAfter = entry?.expiresAt 
      ? Math.ceil((entry.expiresAt - now) / 1000)
      : undefined;
    return { allowed: false, retryAfter };
  }
  
  let act = activity.get(ip);
  if (!act) {
    act = {
      ip,
      requests: 0,
      firstRequest: now,
      lastRequest: now,
      blocked: false,
    };
    activity.set(ip, act);
  }
  
  const timeSinceFirst = now - act.firstRequest;
  
  if (timeSinceFirst > 60 * 1000) {
    act.requests = 0;
    act.firstRequest = now;
  }
  
  act.requests++;
  act.lastRequest = now;
  
  if (act.requests > MAX_REQUESTS_PER_SECOND && timeSinceFirst < 1000) {
    blockIP(ip, "Exceeded requests per second limit", BLOCK_DURATION_1H);
    return { allowed: false, retryAfter: 3600 };
  }
  
  if (act.requests > MAX_REQUESTS_PER_MINUTE) {
    const strikes = incrementStrikes(ip);
    if (strikes >= STRIKE_THRESHOLD) {
      blockIP(ip, "Repeated rate limit violations", BLOCK_DURATION_24H);
      return { allowed: false, retryAfter: 86400 };
    }
    blockIP(ip, "Rate limit exceeded", BLOCK_DURATION_1H);
    return { allowed: false, retryAfter: 3600 };
  }
  
  return { allowed: true };
}

function blockIP(ip: string, reason: string, duration: number | null) {
  const existing = blocklist.get(ip);
  
  blocklist.set(ip, {
    ip,
    reason,
    blockedAt: Date.now(),
    expiresAt: duration ? Date.now() + duration : BLOCK_DURATION_PERMANENT,
    strikeCount: (existing?.strikeCount || 0) + 1,
  });
  
  console.warn(`[SECURITY] IP blocked: ${ip} | Reason: ${reason} | Duration: ${duration ? `${duration / 1000}s` : 'permanent'}`);
}

function incrementStrikes(ip: string): number {
  const entry = blocklist.get(ip);
  if (entry) {
    entry.strikeCount++;
    return entry.strikeCount;
  }
  return 1;
}

export function manuallyBlockIP(ip: string, reason: string) {
  blockIP(ip, reason, BLOCK_DURATION_PERMANENT);
}

export function unblockIP(ip: string): boolean {
  return blocklist.delete(ip);
}

export function getBlockedIPs(): IPBlockEntry[] {
  return Array.from(blocklist.values());
}

export function getIPActivity(ip: string): IPActivity | undefined {
  return activity.get(ip);
}

export function getSecurityStats() {
  return {
    blockedIPs: blocklist.size,
    activeIPs: activity.size,
    topOffenders: Array.from(blocklist.values())
      .sort((a, b) => b.strikeCount - a.strikeCount)
      .slice(0, 10),
  };
}
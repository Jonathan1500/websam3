import { isIPBlocked } from "./ip-blocklist";

const BLOCKED_INTERNAL_IPS = [
  "127.0.0.0/8",
  "10.0.0.0/8",
  "172.16.0.0/12",
  "192.168.0.0/16",
  "169.254.0.0/16",
  "::1/128",
  "fc00::/7",
  "fe80::/10",
];

const BLOCKED_HOSTNAMES = [
  "localhost",
  "127.0.0.1",
  "0.0.0.0",
  "metadata.google.internal",
  "169.254.169.254",
  "instance-data",
];

const BLOCKED_PORTS = [22, 23, 25, 135, 139, 445, 1433, 3306, 3389, 5432, 6379, 27017];

function ipToNumber(ip: string): number {
  const parts = ip.split(".").map(Number);
  return ((parts[0] << 24) | (parts[1] << 16) | (parts[2] << 8) | parts[3]) >>> 0;
}

function cidrMatch(ip: string, cidr: string): boolean {
  const [range, bits] = cidr.split("/");
  const mask = ~(2 ** (32 - parseInt(bits)) - 1);
  return (ipToNumber(ip) & mask) === (ipToNumber(range) & mask);
}

function isPrivateIP(ip: string): boolean {
  if (ip.startsWith("::ffff:")) {
    ip = ip.slice(7);
  }
  
  for (const cidr of BLOCKED_INTERNAL_IPS) {
    if (cidrMatch(ip, cidr)) {
      return true;
    }
  }
  
  return false;
}

export function validateURL(url: string): { valid: boolean; error?: string } {
  try {
    const parsed = new URL(url);
    
    if (!["http:", "https:"].includes(parsed.protocol)) {
      return { valid: false, error: "Only HTTP/HTTPS protocols allowed" };
    }
    
    const hostname = parsed.hostname.toLowerCase();
    
    if (BLOCKED_HOSTNAMES.includes(hostname)) {
      return { valid: false, error: "Access to internal resources blocked" };
    }
    
    if (BLOCKED_PORTS.includes(parseInt(parsed.port))) {
      return { valid: false, error: "Access to this port is blocked" };
    }
    
    if (/^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(hostname)) {
      if (isPrivateIP(hostname)) {
        return { valid: false, error: "Access to private IP ranges blocked" };
      }
    }
    
    if (hostname.endsWith(".local") || hostname.endsWith(".internal")) {
      return { valid: false, error: "Access to internal domains blocked" };
    }
    
    return { valid: true };
  } catch {
    return { valid: false, error: "Invalid URL format" };
  }
}

export async function safeFetch(
  url: string,
  options?: RequestInit & { timeout?: number }
): Promise<Response> {
  const validation = validateURL(url);
  if (!validation.valid) {
    throw new Error(`SSRF protection: ${validation.error}`);
  }
  
  const controller = new AbortController();
  const timeout = options?.timeout || 10000;
  const timeoutId = setTimeout(() => controller.abort(), timeout);
  
  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
      headers: {
        ...options?.headers,
        "User-Agent": "SamDevGT-Server/1.0",
      },
    });
    
    return response;
  } finally {
    clearTimeout(timeoutId);
  }
}
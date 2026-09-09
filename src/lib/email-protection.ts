import { createHash, randomBytes } from "crypto";

const EMAIL_SECRET = process.env.EMAIL_SECRET || "default-email-secret-change-this";

export function generateEmailToken(email: string): string {
  const normalizedEmail = email.toLowerCase().trim();
  const timestamp = Date.now();
  const nonce = randomBytes(16).toString("hex");
  
  const payload = `${normalizedEmail}:${timestamp}:${nonce}`;
  const signature = createHash("sha256")
    .update(`${payload}:${EMAIL_SECRET}`)
    .digest("hex");
  
  return Buffer.from(`${timestamp}:${nonce}:${signature}`).toString("base64url");
}

export function validateEmailToken(
  email: string,
  token: string,
  maxAgeMs: number = 24 * 60 * 60 * 1000
): boolean {
  try {
    const decoded = Buffer.from(token, "base64url").toString("utf-8");
    const [timestampStr, nonce, signature] = decoded.split(":");
    const timestamp = parseInt(timestampStr);
    
    if (Date.now() - timestamp > maxAgeMs) {
      return false;
    }
    
    const normalizedEmail = email.toLowerCase().trim();
    const payload = `${normalizedEmail}:${timestamp}:${nonce}`;
    const expectedSignature = createHash("sha256")
      .update(`${payload}:${EMAIL_SECRET}`)
      .digest("hex");
    
    return signature === expectedSignature;
  } catch {
    return false;
  }
}

export function isValidEmailFormat(email: string): boolean {
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  
  if (!emailRegex.test(email)) return false;
  
  if (email.length > 254) return false;
  
  const [localPart, domain] = email.split("@");
  if (localPart.length > 64) return false;
  
  if (domain.length > 253) return false;
  
  if (domain.includes("..") || domain.startsWith("-") || domain.endsWith("-")) {
    return false;
  }
  
  return true;
}

export function detectDisposableEmail(email: string): boolean {
  const disposableDomains = [
    "tempmail.com",
    "throwaway.email",
    "guerrillamail.com",
    "mailinator.com",
    "yopmail.com",
    "10minutemail.com",
    "trashmail.com",
    "fakeinbox.com",
    "sharklasers.com",
    "guerrillamailblock.com",
    "grr.la",
    "dispostable.com",
    "mailnesia.com",
    "maildrop.cc",
    "temp-mail.org",
    "tempmailo.com",
    "mohmal.com",
  ];
  
  const domain = email.split("@")[1]?.toLowerCase();
  return disposableDomains.includes(domain);
}

export function sanitizeEmail(email: string): string {
  return email
    .toLowerCase()
    .trim()
    .replace(/[<>]/g, "")
    .replace(/["']/g, "");
}

export const EMAIL_SECURITY_HEADERS = {
  "X-Email-Verified": "true",
  "X-Content-Type-Options": "nosniff",
} as const;
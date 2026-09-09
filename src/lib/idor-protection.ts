import { createHash } from "crypto";

const ENTROPY_SECRET = process.env.IDOR_SECRET || "default-idor-secret-change-this";

export function generateResourceToken(resourceId: string, userId: string): string {
  const timestamp = Date.now();
  const payload = `${resourceId}:${userId}:${timestamp}`;
  const signature = createHash("sha256")
    .update(`${payload}:${ENTROPY_SECRET}`)
    .digest("hex");
  
  return Buffer.from(`${timestamp}:${signature}`).toString("base64");
}

export function validateResourceToken(
  resourceId: string,
  userId: string,
  token: string,
  maxAgeMs: number = 5 * 60 * 1000
): boolean {
  try {
    const decoded = Buffer.from(token, "base64").toString("utf-8");
    const [timestampStr, signature] = decoded.split(":");
    const timestamp = parseInt(timestampStr);
    
    if (Date.now() - timestamp > maxAgeMs) {
      return false;
    }
    
    const payload = `${resourceId}:${userId}:${timestamp}`;
    const expectedSignature = createHash("sha256")
      .update(`${payload}:${ENTROPY_SECRET}`)
      .digest("hex");
    
    return signature === expectedSignature;
  } catch {
    return false;
  }
}

export function obfuscateId(id: string): string {
  return createHash("sha256")
    .update(`${id}:${ENTROPY_SECRET}`)
    .digest("hex")
    .slice(0, 16);
}

export function deobfuscateId(obfuscated: string, originalIds: string[]): string | null {
  for (const id of originalIds) {
    if (obfuscateId(id) === obfuscated) {
      return id;
    }
  }
  return null;
}

export function isValidUUID(uuid: string): boolean {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  return uuidRegex.test(uuid);
}

export function sanitizeQueryParams(params: URLSearchParams): Record<string, string> {
  const sanitized: Record<string, string> = {};
  
  for (const [key, value] of params.entries()) {
    if (key.includes("..") || key.includes("__proto__") || key.includes("constructor")) {
      continue;
    }
    
    if (typeof value === "string") {
      sanitized[key] = value.replace(/[<>'"]/g, "");
    }
  }
  
  return sanitized;
}
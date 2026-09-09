const errorPatterns = [
  /invalid (email|password|token)/i,
  /user not found/i,
  /incorrect password/i,
  /account.*not.*exist/i,
  /record.*not.*found/i,
  /no rows/i,
];

const enumerationAttempts = new Map<string, { count: number; resetAt: number }>();

const ENUM_THRESHOLD = 10;
const ENUM_WINDOW = 15 * 60 * 1000;

export function detectEnumerationAttempt(
  identifier: string,
  errorMessage: string
): { suspicious: boolean; blocked: boolean } {
  const now = Date.now();
  
  for (const pattern of errorPatterns) {
    if (pattern.test(errorMessage)) {
      const entry = enumerationAttempts.get(identifier);
      
      if (!entry || now > entry.resetAt) {
        enumerationAttempts.set(identifier, {
          count: 1,
          resetAt: now + ENUM_WINDOW,
        });
        return { suspicious: false, blocked: false };
      }
      
      entry.count++;
      
      if (entry.count >= ENUM_THRESHOLD) {
        return { suspicious: true, blocked: true };
      }
      
      return { suspicious: entry.count > 3, blocked: false };
    }
  }
  
  return { suspicious: false, blocked: false };
}

export function generateGenericError(originalError: Error): string {
  const genericErrors = [
    "An error occurred processing your request",
    "Unable to process request at this time",
    "Request could not be completed",
    "An unexpected error occurred",
  ];
  
  return genericErrors[Math.floor(Math.random() * genericErrors.length)];
}

export function maskSensitiveData(data: Record<string, unknown>): Record<string, unknown> {
  const masked = { ...data };
  
  const sensitiveFields = [
    "password",
    "token",
    "secret",
    "key",
    "credit_card",
    "ssn",
    "authorization",
  ];
  
  for (const key of Object.keys(masked)) {
    if (sensitiveFields.some((field) => key.toLowerCase().includes(field))) {
      masked[key] = "[REDACTED]";
    }
  }
  
  return masked;
}

export function validateAPIKey(apiKey: string | null): boolean {
  if (!apiKey) return false;
  
  const apiKeyRegex = /^[a-zA-Z0-9]{32,}$/;
  return apiKeyRegex.test(apiKey);
}

export function generateAPIKey(): string {
  const array = new Uint8Array(32);
  crypto.getRandomValues(array);
  return Array.from(array, (byte) => byte.toString(36).padStart(2, "0")).join("");
}

export const RATE_LIMIT_TIERS = {
  public: { windowMs: 60 * 1000, maxRequests: 30 },
  authenticated: { windowMs: 60 * 1000, maxRequests: 100 },
  admin: { windowMs: 60 * 1000, maxRequests: 500 },
  internal: { windowMs: 60 * 1000, maxRequests: 1000 },
} as const;
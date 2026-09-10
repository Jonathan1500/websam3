import { createHmac, timingSafeEqual } from "crypto";

/**
 * Tokens firmados (HMAC-SHA256) de vida corta para descargar PDFs de cotización.
 * El token se genera server-side al crear la cotización y se usa en la URL
 * de éxito. Sin token válido, /api/quote/pdf responde 403.
 *
 * Formato: <quoteId>.<expiresAtMs>.<hmac>
 */

const TOKEN_TTL_MS = 24 * 60 * 60 * 1000; // 24 horas

function getSecret(): string {
  const secret =
    process.env.QUOTE_PDF_TOKEN_SECRET ||
    process.env.TELEGRAM_WEBHOOK_SECRET || // fallback: ya es un secreto de deploy
    "";
  return secret;
}

export function isPdfTokenConfigured(): boolean {
  return getSecret().length > 0;
}

export function generatePdfToken(quoteId: string): string {
  const secret = getSecret();
  const expiresAt = Date.now() + TOKEN_TTL_MS;
  const payload = `${quoteId}.${expiresAt}`;
  const hmac = createHmac("sha256", secret).update(payload).digest("hex");
  return `${payload}.${hmac}`;
}

export function verifyPdfToken(
  quoteId: string,
  token: string | null
): { valid: boolean; reason?: string } {
  const secret = getSecret();
  if (!secret) {
    // Sin secreto configurado no se puede validar: fallar cerrado.
    return { valid: false, reason: "token_secret_not_configured" };
  }
  if (!token) {
    return { valid: false, reason: "missing_token" };
  }

  const parts = token.split(".");
  if (parts.length !== 3) {
    return { valid: false, reason: "malformed_token" };
  }

  const [tokenQuoteId, expiresAtRaw, hmac] = parts;
  if (tokenQuoteId !== quoteId) {
    return { valid: false, reason: "quote_id_mismatch" };
  }

  const expiresAt = Number(expiresAtRaw);
  if (!Number.isFinite(expiresAt) || Date.now() > expiresAt) {
    return { valid: false, reason: "expired_token" };
  }

  const expected = createHmac("sha256", secret)
    .update(`${tokenQuoteId}.${expiresAtRaw}`)
    .digest("hex");

  const a = Buffer.from(hmac, "hex");
  const b = Buffer.from(expected, "hex");
  if (a.length !== b.length || a.length === 0) {
    return { valid: false, reason: "invalid_signature" };
  }
  if (!timingSafeEqual(a, b)) {
    return { valid: false, reason: "invalid_signature" };
  }

  return { valid: true };
}

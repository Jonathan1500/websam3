const DANGEROUS_HEADERS = [
  "x-forwarded-host",
  "x-forwarded-server",
  "x-host",
  "x-real-ip",
  "x-rewrite-url",
  "forwarded",
];

const MAX_HEADER_SIZE = 8192;
const MAX_HEADERS_COUNT = 50;
const MAX_URI_LENGTH = 2048;
const MAX_BODY_SIZE = 10 * 1024 * 1024;

const ALLOWED_CONTENT_TYPES = [
  "application/json",
  "application/x-www-form-urlencoded",
  "multipart/form-data",
  "text/plain",
];

export function validateRequestHeaders(request: Request): {
  valid: boolean;
  error?: string;
} {
  const headers = request.headers;
  
  let totalSize = 0;
  let headerCount = 0;
  
  for (const [key, value] of headers.entries()) {
    headerCount++;
    totalSize += key.length + value.length;
    
    if (totalSize > MAX_HEADER_SIZE) {
      return { valid: false, error: "Headers too large" };
    }
    
    if (headerCount > MAX_HEADERS_COUNT) {
      return { valid: false, error: "Too many headers" };
    }
    
    if (key.includes("\r") || key.includes("\n") || value.includes("\r") || value.includes("\n")) {
      return { valid: false, error: "Invalid header format" };
    }
    
    if (DANGEROUS_HEADERS.includes(key.toLowerCase())) {
      if (process.env.NODE_ENV === "production") {
        return { valid: false, error: "Forbidden header" };
      }
    }
  }
  
  const url = new URL(request.url);
  if (url.pathname.length > MAX_URI_LENGTH) {
    return { valid: false, error: "URI too long" };
  }
  
  const contentLength = request.headers.get("content-length");
  if (contentLength && parseInt(contentLength) > MAX_BODY_SIZE) {
    return { valid: false, error: "Request body too large" };
  }
  
  const contentType = request.headers.get("content-type");
  if (contentType) {
    const baseType = contentType.split(";")[0].trim().toLowerCase();
    if (!ALLOWED_CONTENT_TYPES.includes(baseType)) {
      return { valid: false, error: "Unsupported content type" };
    }
  }
  
  return { valid: true };
}

export function validateHTTPMethod(method: string): boolean {
  const allowedMethods = ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS", "HEAD"];
  return allowedMethods.includes(method.toUpperCase());
}

export function sanitizeHeaderValue(value: string): string {
  return value
    .replace(/[\r\n]/g, "")
    .replace(/[^\x20-\x7E]/g, "")
    .trim();
}

export function detectRequestSmuggling(request: Request): {
  suspicious: boolean;
  reasons: string[];
} {
  const reasons: string[] = [];
  
  const transferEncoding = request.headers.get("transfer-encoding");
  if (transferEncoding) {
    if (transferEncoding.includes(",")) {
      const encodings = transferEncoding.split(",").map((e) => e.trim().toLowerCase());
      if (encodings.includes("chunked") && encodings.includes("content-length")) {
        reasons.push("Multiple conflicting transfer encodings");
      }
    }
    
    if (!["chunked", "identity"].includes(transferEncoding.toLowerCase())) {
      reasons.push(`Suspicious Transfer-Encoding: ${transferEncoding}`);
    }
  }
  
  const te = request.headers.get("te");
  if (te && te.toLowerCase() !== "trailers") {
    reasons.push(`Suspicious TE header: ${te}`);
  }
  
  const connection = request.headers.get("connection");
  if (connection && connection.toLowerCase() === "upgrade") {
    const upgrade = request.headers.get("upgrade");
    if (upgrade && !["websocket", "h2c", "h2"].includes(upgrade.toLowerCase())) {
      reasons.push(`Suspicious Upgrade: ${upgrade}`);
    }
  }
  
  return {
    suspicious: reasons.length > 0,
    reasons,
  };
}
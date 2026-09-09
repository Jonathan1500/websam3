type SecurityEventType =
  | "rate_limit_exceeded"
  | "invalid_input"
  | "unauthorized_access"
  | "suspicious_request"
  | "api_error";

interface SecurityEvent {
  type: SecurityEventType;
  ip: string;
  path: string;
  timestamp: number;
  details?: Record<string, unknown>;
}

const securityLog: SecurityEvent[] = [];
const MAX_LOG_SIZE = 1000;

export function logSecurityEvent(event: Omit<SecurityEvent, "timestamp">) {
  const fullEvent: SecurityEvent = {
    ...event,
    timestamp: Date.now(),
  };

  securityLog.push(fullEvent);

  if (securityLog.length > MAX_LOG_SIZE) {
    securityLog.splice(0, securityLog.length - MAX_LOG_SIZE);
  }

  const severity = getSeverity(event.type);
  const logMessage = `[SECURITY ${severity}] ${event.type} | IP: ${event.ip} | Path: ${event.path}`;
  
  if (severity === "CRITICAL" || severity === "HIGH") {
    console.error(logMessage, event.details || "");
  } else {
    console.warn(logMessage, event.details || "");
  }
}

function getSeverity(type: SecurityEventType): string {
  switch (type) {
    case "unauthorized_access":
    case "suspicious_request":
      return "CRITICAL";
    case "rate_limit_exceeded":
      return "HIGH";
    case "invalid_input":
      return "MEDIUM";
    case "api_error":
      return "LOW";
    default:
      return "INFO";
  }
}

export function getSecurityLog(limit = 50): SecurityEvent[] {
  return securityLog.slice(-limit);
}

export function clearSecurityLog() {
  securityLog.length = 0;
}

import { type NextRequest, NextResponse } from "next/server";
import { isIPBlocked, recordRequest } from "@/lib/ip-blocklist";
import {
  validateRequestHeaders,
  detectRequestSmuggling,
  validateHTTPMethod,
} from "@/lib/request-validation";

const SUSPICIOUS_PATTERNS = [
  /(\.\.\/)/,
  /(<script[^>]*>)/i,
  /(javascript:)/i,
  /(on\w+\s*=)/i,
  /(union\s+select)/i,
  /(insert\s+into)/i,
  /(delete\s+from)/i,
  /(drop\s+table)/i,
  /(\/etc\/passwd)/i,
  /(\/proc\/self)/i,
  /(cmdexec)/i,
  /(exec\()/i,
  /(eval\()/i,
  /(base64_decode)/i,
  /(system\()/i,
  /(passthru)/i,
  /(shell_exec)/i,
  /(pcntl_exec)/i,
];

const BLOCKED_PATHS = [
  "/wp-admin",
  "/wp-login",
  "/xmlrpc.php",
  "/.env",
  "/.git",
  "/config.php",
  "/phpmyadmin",
  "/admin.php",
  "/cgi-bin",
  "/wp-content",
  "/wp-includes",
  "/administrator",
  "/user/login",
  "/node_modules",
  "/.htaccess",
  "/.htpasswd",
  "/backup",
  "/database",
  "/dump.sql",
  "/config",
  "/debug",
  "/trace",
  "/actuator",
  "/swagger",
  "/api-docs",
];

function detectSuspiciousActivity(pathname: string, userAgent: string | null): boolean {
  const fullPath = pathname.toLowerCase();
  
  for (const pattern of SUSPICIOUS_PATTERNS) {
    if (pattern.test(fullPath) || (userAgent && pattern.test(userAgent))) {
      return true;
    }
  }

  for (const path of BLOCKED_PATHS) {
    if (fullPath.includes(path)) {
      return true;
    }
  }

  if (userAgent) {
    const maliciousBots = [
      "nikto",
      "sqlmap",
      "nmap",
      "masscan",
      "zgrab",
      "gobuster",
      "dirbuster",
      "wfuzz",
      "ffuf",
      "nuclei",
      "burpsuite",
      "owasp",
      "acunetix",
      "nessus",
      "openvas",
    ];
    
    const lowerUA = userAgent.toLowerCase();
    for (const bot of maliciousBots) {
      if (lowerUA.includes(bot)) {
        return true;
      }
    }
  }

  return false;
}

export async function middleware(request: NextRequest) {
  if (!validateHTTPMethod(request.method)) {
    return new NextResponse("Method Not Allowed", { status: 405 });
  }
  
  const headerValidation = validateRequestHeaders(request);
  if (!headerValidation.valid) {
    console.warn(`[SECURITY] Invalid headers: ${headerValidation.error}`);
    return new NextResponse(
      JSON.stringify({ error: headerValidation.error }),
      { status: 400, headers: { "Content-Type": "application/json" } }
    );
  }
  
  const smugglingCheck = detectRequestSmuggling(request);
  if (smugglingCheck.suspicious) {
    console.warn(`[SECURITY] Request smuggling detected:`, smugglingCheck.reasons);
    return new NextResponse("Forbidden", { status: 403 });
  }

  const { pathname } = request.nextUrl;
  const userAgent = request.headers.get("user-agent");
  
  const clientIP =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "unknown";

  // Skip blocklist and rate limit for admin routes (owner access)
  const isAdmin = pathname.startsWith("/admin");

  if (!isAdmin) {
    const blockCheck = isIPBlocked(clientIP);
    if (blockCheck.blocked) {
      console.warn(`[SECURITY] Blocked request from banned IP: ${clientIP} | Path: ${pathname}`);
      return new NextResponse(
        JSON.stringify({ error: "Access denied" }),
        {
          status: 403,
          headers: { "Content-Type": "application/json" },
        }
      );
    }

    const rateCheck = recordRequest(clientIP);
    if (!rateCheck.allowed) {
      console.warn(`[SECURITY] Rate limit exceeded: ${clientIP} | Path: ${pathname}`);
      const response = new NextResponse(
        JSON.stringify({ error: "Too many requests" }),
        {
          status: 429,
          headers: {
            "Content-Type": "application/json",
            "Retry-After": String(rateCheck.retryAfter || 60),
          },
        }
      );
      return response;
    }
  }

  if (detectSuspiciousActivity(pathname, userAgent)) {
    console.warn(`[SECURITY] Suspicious request blocked: ${pathname} from ${clientIP}`);
    return new NextResponse("Forbidden", { status: 403 });
  }

  if (
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY &&
    process.env.NEXT_PUBLIC_SUPABASE_URL !== "https://placeholder.supabase.co"
  ) {
    const { updateSession } = await import("@/lib/supabase/middleware");
    return await updateSession(request);
  }

  const response = NextResponse.next();
  
  response.headers.set("X-Request-ID", crypto.randomUUID());
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("X-XSS-Protection", "1; mode=block");
  
  return response;
}

export const config = {
  matcher: [
    // Excluye assets y archivos de crawlers/SEO para no interferir con la
    // indexación (sitemap, robots, llms.txt, manifest, iconos, OG).
    "/((?!_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt|llms.txt|llms-full.txt|site.webmanifest|apple-touch-icon.png|og-image.png|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|txt|xml|json)$).*)",
  ],
};

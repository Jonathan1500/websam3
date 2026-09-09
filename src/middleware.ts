import { type NextRequest, NextResponse } from "next/server";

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
];

function detectSuspiciousActivity(pathname: string, userAgent: string | null): boolean {
  const fullPath = pathname.toLowerCase();
  
  for (const pattern of SUSPICIOUS_PATTERNS) {
    if (pattern.test(fullPath) || (userAgent && pattern.test(userAgent))) {
      return true;
    }
  }

  const suspiciousPaths = [
    "/wp-admin",
    "/wp-login",
    "/xmlrpc.php",
    "/.env",
    "/.git",
    "/config.php",
    "/phpmyadmin",
    "/admin.php",
    "/cgi-bin",
  ];

  for (const path of suspiciousPaths) {
    if (fullPath.includes(path)) {
      return true;
    }
  }

  return false;
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const userAgent = request.headers.get("user-agent");

  if (detectSuspiciousActivity(pathname, userAgent)) {
    const clientIP = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || 
                     request.headers.get("x-real-ip") || 
                     "unknown";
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
  
  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};

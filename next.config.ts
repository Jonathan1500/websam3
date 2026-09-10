import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";

// Orígenes externos que la app realmente usa en el navegador:
// - Supabase: REST/auth/storage (connect-src) y bucket público ai-designs (img-src)
// - Stitch (Google) previews FIFE: *.googleusercontent.com (img-src de respaldo)
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseOrigin =
  supabaseUrl && supabaseUrl.startsWith("https://")
    ? supabaseUrl.replace(/\/$/, "")
    : null;

// CSP sin nonces (patrón "Without Nonces" de la guía oficial de Next.js).
// 'unsafe-inline' en script-src es necesario porque el App Router incrusta
// scripts inline de hidratación; sin nonces no se puede evitar. A cambio:
// 'unsafe-eval' solo en dev y NINGÚN origen externo de scripts permitido.
// Si algún día se requiere CSP estricta con nonces, hay que migrar a
// middleware/proxy con nonce y aceptar renderizado 100% dinámico (ver docs).
const cspHeader = `
  default-src 'self';
  script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""};
  style-src 'self' 'unsafe-inline';
  img-src 'self' data: blob: https://*.supabase.co https://*.googleusercontent.com;
  connect-src 'self'${supabaseOrigin ? ` ${supabaseOrigin}` : ""}${isDev ? " ws:" : ""};
  font-src 'self';
  object-src 'none';
  base-uri 'self';
  form-action 'self';
  frame-ancestors 'none';
  frame-src 'none';
  upgrade-insecure-requests;
`;

const contentSecurityPolicy = cspHeader.replace(/\s{2,}/g, " ").trim();

const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  headers: async () => [
    {
      source: "/(.*)",
      headers: [
        {
          key: "Content-Security-Policy",
          value: contentSecurityPolicy,
        },
        {
          key: "X-Frame-Options",
          value: "DENY",
        },
        {
          key: "X-Content-Type-Options",
          value: "nosniff",
        },
        {
          key: "Referrer-Policy",
          value: "strict-origin-when-cross-origin",
        },
        {
          key: "Permissions-Policy",
          value: "camera=(), microphone=(), geolocation=(), payment=()",
        },
        {
          key: "Strict-Transport-Security",
          value: "max-age=63072000; includeSubDomains; preload",
        },
      ],
    },
    {
      // Admin y páginas transaccionales: fuera del índice (además de robots.txt).
      source: "/admin/:path*",
      headers: [
        {
          key: "X-Robots-Tag",
          value: "noindex, nofollow",
        },
      ],
    },
    {
      source: "/cotizar/exito",
      headers: [
        {
          key: "X-Robots-Tag",
          value: "noindex, nofollow",
        },
      ],
    },
    {
      source: "/api/(.*)",
      headers: [
        {
          key: "Cache-Control",
          value: "no-store, no-cache, must-revalidate",
        },
      ],
    },
    {
      source: "/(.*)\\.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)",
      headers: [
        {
          key: "Cache-Control",
          value: "public, max-age=31536000, immutable",
        },
      ],
    },
  ],
};

export default nextConfig;

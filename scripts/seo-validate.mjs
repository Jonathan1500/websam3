#!/usr/bin/env node

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

let totalPassed = 0;
let totalFailed = 0;
let totalWarnings = 0;
const failures = [];

function check(label, passed, detail = "") {
  if (passed) {
    console.log(`  ✅ ${label}`);
    totalPassed++;
  } else {
    console.log(`  ❌ ${label}${detail ? ` — ${detail}` : ""}`);
    totalFailed++;
    failures.push(label);
  }
}

function warn(label, detail = "") {
  console.log(`  ⚠️  ${label}${detail ? ` — ${detail}` : ""}`);
  totalWarnings++;
}

function read(rel) {
  const abs = path.join(ROOT, rel);
  if (!fs.existsSync(abs)) return null;
  return fs.readFileSync(abs, "utf-8");
}

function findFiles(dir, pattern) {
  const results = [];
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...findFiles(full, pattern));
    } else if (pattern.test(entry.name)) {
      results.push(full);
    }
  }
  return results;
}

// ── 1. layout.tsx ──────────────────────────────────────────────────
console.log("\n━━━ 1. src/app/layout.tsx ─────────────────────────━━━━");
const layout = read("src/app/layout.tsx");
if (!layout) {
  check("layout.tsx exists", false, "file not found");
} else {
  check("layout.tsx exists", true);
  check("metadataBase", /metadataBase/.test(layout));
  check("title", /title:\s*\{/.test(layout) || /title:\s*["']/.test(layout));
  check("description", /description:\s*["']/.test(layout));
  check("openGraph", /openGraph:\s*\{/.test(layout));
  check("twitter", /twitter:\s*\{/.test(layout));
  check("alternates.canonical", /alternates:\s*\{[^}]*canonical/.test(layout));
  check("robots", /robots:\s*\{/.test(layout));
  check("JSON-LD", /application\/ld\+json/.test(layout));
}

// ── 2. sitemap.ts ──────────────────────────────────────────────────
console.log("\n━━━ 2. src/app/sitemap.ts ─────────────────────────────");
const sitemap = read("src/app/sitemap.ts");
if (!sitemap) {
  check("sitemap.ts exists", false, "file not found");
} else {
  check("sitemap.ts exists", true);
  check("exports default function", /export\s+default\s+function/.test(sitemap));
}

// ── 3. robots.ts ───────────────────────────────────────────────────
console.log("\n━━━ 3. src/app/robots.ts ──────────────────────────────");
const robots = read("src/app/robots.ts");
if (!robots) {
  check("robots.ts exists", false, "file not found");
} else {
  check("robots.ts exists", true);
  check("exports default function", /export\s+default\s+function/.test(robots));
}

// ── 4. public/llms.txt + llms-full.txt ────────────────────────────
console.log("\n━━━ 4. public/llms.txt + llms-full.txt ────────────────");
const llms = read("public/llms.txt");
if (!llms) {
  check("llms.txt exists", false, "file not found");
} else {
  check("llms.txt exists", true);
  check("has content (>200 chars)", llms.length > 200);
  check("has About section", /##\s*About/i.test(llms));
  check("has Services section", /##\s*Services/i.test(llms));
  check("has Contact section", /##\s*Contact/i.test(llms));
  check("has Important URLs section", /##\s*Important URLs/i.test(llms));
  check("no placeholder urls", !/yourusername|example\.com|yourbrand/i.test(llms));
}
const llmsFull = read("public/llms-full.txt");
if (!llmsFull) {
  check("llms-full.txt exists", false, "file not found");
} else {
  check("llms-full.txt exists", true);
  check("llms-full has content (>500 chars)", llmsFull.length > 500);
}

// ── 4b. SEO assets (OG, icons, manifest) ────────────────────────────
console.log("\n━━━ 4b. SEO / branding assets ─────────────────────────");
check("public/og-image.png exists (1200x630)", fs.existsSync(path.join(ROOT, "public/og-image.png")));
check("public/apple-touch-icon.png exists", fs.existsSync(path.join(ROOT, "public/apple-touch-icon.png")));
check("public/site.webmanifest exists", fs.existsSync(path.join(ROOT, "public/site.webmanifest")));
check("src/app/favicon.ico exists", fs.existsSync(path.join(ROOT, "src/app/favicon.ico")));

// ── 5. Page metadata exports ───────────────────────────────────────
console.log("\n━━━ 5. Page metadata exports ──────────────────────────");

const pageFiles = findFiles(path.join(ROOT, "src/app"), /page\.tsx$/);
const dynamicRouteSkip = /\[.*\]/;
// Rutas intencionalmente no-indexables: cubiertas por robots.txt
// (disallow) + X-Robots-Tag en next.config.ts, no por metadata.
const noindexByConfig = [/^admin\//, /^cotizar\/exito\/page\.tsx$/];

let pagesWithMeta = 0;
let pagesWithoutMeta = 0;
const pagesMissingMeta = [];

for (const pf of pageFiles) {
  const relFromApp = path.relative(path.join(ROOT, "src/app"), pf);
  if (dynamicRouteSkip.test(relFromApp)) continue;
  if (noindexByConfig.some((re) => re.test(relFromApp))) continue;

  const content = fs.readFileSync(pf, "utf-8");
  const hasMetadataExport = /export\s+(const|let|var)\s+metadata\s*[=:]/.test(content);

  if (hasMetadataExport) {
    pagesWithMeta++;
    // Acepta canonical explícito o el helper pageMetadata() (src/lib/seo.ts),
    // que genera canonical + Open Graph de forma centralizada.
    const hasCanonical = /canonical/.test(content) || /pageMetadata\s*\(/.test(content);
    if (!hasCanonical) {
      pagesWithoutMeta++;
      pagesMissingMeta.push(`${relFromApp} (sin canonical)`);
    }
  } else {
    pagesWithoutMeta++;
    pagesMissingMeta.push(relFromApp);
  }
}

check(`${pagesWithMeta} public page(s) have metadata + canonical`, pagesWithoutMeta === 0,
  pagesWithoutMeta > 0 ? `missing in: ${pagesMissingMeta.join(", ")}` : ""
);

// Verificar que next.config.ts marque noindex en rutas privadas
const nextConfig = read("next.config.ts") || "";
check("X-Robots-Tag noindex for /admin", /admin.*X-Robots-Tag.*noindex/s.test(nextConfig));
check("X-Robots-Tag noindex for /cotizar/exito", /cotizar\/exito.*X-Robots-Tag.*noindex/s.test(nextConfig));

// ── 6. Placeholder values in config.ts ─────────────────────────────
console.log("\n━━━ 6. Placeholder values in config.ts ────────────────");
const config = read("src/lib/config.ts");
if (!config) {
  check("config.ts exists", false, "file not found");
} else {
  check("config.ts exists", true);
  const placeholders = ["yourusername", "yourbrand", "placeholder"];
  const found = [];
  for (const ph of placeholders) {
    const re = new RegExp(ph, "gi");
    let m;
    while ((m = re.exec(config)) !== null) {
      const line = config.slice(0, m.index).split("\n").length;
      found.push(`${ph} (line ${line})`);
    }
  }
  check("no placeholder values", found.length === 0,
    found.length > 0 ? `found: ${found.join(", ")}` : ""
  );
}

// ── 7. Sensitive data in API routes ────────────────────────────────
console.log("\n━━━ 7. Sensitive data in API routes ───────────────────");
const apiDir = path.join(ROOT, "src/app/api");
const apiFiles = fs.existsSync(apiDir) ? findFiles(apiDir, /\.(ts|tsx|js|jsx)$/) : [];

const sensitivePatterns = [
  { re: /\bAPI_KEY\s*[:=]\s*["'][^"']+["']/i, label: "hardcoded API_KEY" },
  { re: /\bTOKEN\s*[:=]\s*["'][^"']+["']/i, label: "hardcoded TOKEN" },
  { re: /\bSECRET\s*[:=]\s*["'][^"']+["']/i, label: "hardcoded SECRET" },
  { re: /\bPASSWORD\s*[:=]\s*["'][^"']+["']/i, label: "hardcoded PASSWORD" },
];

let sensitiveHits = [];
for (const af of apiFiles) {
  const content = fs.readFileSync(af, "utf-8");
  const lines = content.split("\n");
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    // Skip comments, process.env refs, type definitions, and header name strings
    if (/^\s*\/\//.test(line)) continue;
    if (/process\.env/.test(line)) continue;
    if (/["'].*(?:secret|token|api.?key|password).*["']/i.test(line) &&
        /header|get\(|name/i.test(line)) continue;
    for (const { re, label } of sensitivePatterns) {
      if (re.test(line)) {
        const relFromRoot = path.relative(ROOT, af);
        sensitiveHits.push(`${label} in ${relFromRoot}:${i + 1}`);
      }
    }
  }
}

check("no hardcoded sensitive data in API routes", sensitiveHits.length === 0,
  sensitiveHits.length > 0 ? sensitiveHits.join("; ") : ""
);

if (apiFiles.length === 0) {
  warn("no API route files found — skipping sensitive data check");
}

// ── 8. Internal link validation ────────────────────────────────────
console.log("\n━━━ 8. Internal link validation ───────────────────────");

// Build route set from filesystem
const allPageFiles = findFiles(path.join(ROOT, "src/app"), /page\.tsx$/);
const routeSet = new Set();
const routePatterns = []; // for dynamic segment matching

routeSet.add("/");

for (const pf of allPageFiles) {
  const relFromApp = path.relative(path.join(ROOT, "src/app"), pf);
  let route = relFromApp
    .replace(/\/page\.tsx$/, "")
    .replace(/\\page\.tsx$/, "")
    .replace(/page\.tsx$/, "");
  if (route === "") route = "/";
  // Ensure leading slash for consistency with href links
  if (route !== "/") route = "/" + route;

  if (/\[.*?\]/.test(route)) {
    // Dynamic route: store as regex pattern
    const regexStr = "^" + route.replace(/\[.*?\]/g, "[^/]+") + "$";
    routePatterns.push({ pattern: regexStr, original: route });
  } else {
    routeSet.add(route);
  }
}

function routeExists(link) {
  if (routeSet.has(link)) return true;
  // Check dynamic patterns
  for (const { pattern } of routePatterns) {
    if (new RegExp(pattern).test(link)) return true;
  }
  // Check if link is a prefix of any known route (directory with layout)
  // e.g., /admin/conversations should match because admin/conversations/[id]/page.tsx exists
  for (const { pattern } of routePatterns) {
    // Strip the last dynamic segment to see if parent matches
    const parentPattern = pattern.replace(/\/\[^\/]+\$$/, "");
    if (new RegExp(parentPattern).test(link)) return true;
  }
  return false;
}

// Scan source files for href="/..." patterns
const allSrcFiles = findFiles(path.join(ROOT, "src"), /\.(tsx|ts|jsx|js)$/);
const brokenLinks = [];
const checkedLinks = new Set();

for (const sf of allSrcFiles) {
  const content = fs.readFileSync(sf, "utf-8");
  const hrefRegex = /href=["'{`](\/[^'"`\s{}]+)/g;
  let match;
  while ((match = hrefRegex.exec(content)) !== null) {
    let link = match[1];
    if (link.startsWith("//") || link.startsWith("/api")) continue;
    link = link.split("?")[0].split("#")[0];
    if (link !== "/") link = link.replace(/\/$/, "");

    if (checkedLinks.has(link)) continue;
    checkedLinks.add(link);

    if (!routeExists(link)) {
      const relFromRoot = path.relative(ROOT, sf);
      brokenLinks.push(`${link} (referenced in ${relFromRoot})`);
    }
  }
}

const uniqueBroken = [...new Set(brokenLinks)];

check("all internal links point to existing pages", uniqueBroken.length === 0,
  uniqueBroken.length > 0 ? `broken: ${uniqueBroken.join("; ")}` : ""
);

// ── Summary ────────────────────────────────────────────────────────
console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
console.log(`\n  📊 SUMMARY\n`);
console.log(`  ✅ Passed:   ${totalPassed}`);
console.log(`  ❌ Failed:   ${totalFailed}`);
console.log(`  ⚠️  Warnings: ${totalWarnings}`);

if (totalFailed > 0) {
  console.log(`\n  Failed checks:`);
  for (const f of failures) {
    console.log(`    • ${f}`);
  }
  console.log();
}

const verdict = totalFailed === 0
  ? "  🎉 All critical checks passed!"
  : `  🚨 ${totalFailed} critical check(s) failed.`;
console.log(verdict);
console.log();

process.exit(totalFailed > 0 ? 1 : 0);

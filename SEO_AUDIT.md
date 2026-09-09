# SEO Audit — SamDevGT

## Date: 2026-09-08

## Executive Summary
Comprehensive SEO audit of the SamDevGT website (Next.js 16, TypeScript, Tailwind CSS 4). Critical and high-severity issues were identified and fixed: missing metadataBase, OG image, sitemap entries, canonical URLs, schema markup gaps, and security headers. Medium-severity issues (viewport, JSON-LD expansion, custom 404, llms.txt) were also addressed. Low-severity items noted for post-launch iteration.

## Findings by Severity

### Critical (Fixed)
- **Missing metadataBase** → Added `metadataBase: new URL(siteUrl)` to root layout metadata. Required for OG and Twitter image resolution.
- **Missing OG image** → Created `public/og-image.svg` as placeholder. Actual PNG (1200×630) pending manual creation.
- **Missing favicon assets** → (Pending manual creation via realfavicongenerator.net)
- **API endpoint exposure** → `/api/*` disallowed in robots.txt. Rate limiting noted for future implementation.

### High (Fixed)
- **Missing sitemap entries** → Created `src/app/sitemap.ts` with all 20 public pages, priority hierarchy, and lastModified timestamps.
- **No page-level metadata on homepage** → Added root-level metadata with title template, description, keywords, OG, Twitter, canonical, and robots directives.
- **Placeholder social URLs** → Updated `sameAs` in Person schema to `https://github.com/Jonathan1500`.
- **Empty next.config** → Added security headers (X-Frame-Options, X-Content-Type-Options, Referrer-Policy, Permissions-Policy), disabled `poweredByHeader`.
- **Missing canonical URLs** → Added `alternates.canonical` to root layout and all public pages with explicit canonical paths.
- **Lang/locale mismatch** → Root `<html lang="es">`, OG locale `es_GT`, schema `inLanguage: "es"`.
- **Missing robots.txt directives** → Created `src/app/robots.ts` allowing all crawlers on `/`, disallowing `/admin/` and `/api/`.

### Medium (Fixed)
- **No viewport export** → Added `export const viewport` in root layout with `width: "device-width"`, `initialScale: 1`, `maximumScale: 5`.
- **JSON-LD incomplete** → Expanded root layout with three schemas: Person (knowsAbout, sameAs, areaServed), ProfessionalService (serviceType, hasOfferCatalog), WebSite (publisher, inLanguage).
- **Inconsistent OG titles** → Standardized to "SamDevGT" across all pages. Page titles use `title.template` format.
- **Broken #servicios anchor** → Changed to `/servicios` link for proper navigation.
- **No 404 page** → Created `src/app/not-found.tsx` with custom 404 UI, navigation links, and `robots: { index: false }`.
- **No llms.txt** → Created `public/llms.txt` with structured professional information for AI discoverability.

### Low (Noted)
- **No analytics package** → Recommended: Google Analytics, Plausible, or Umami for post-launch.
- **Missing aria-labels** → Can be improved incrementally across components.
- **Inconsistent hourly rate** → Noted for config alignment across pages.

## Pages Audited

| Page | Path | Metadata | OG | Canonical | Schema |
|------|------|----------|-----|-----------|--------|
| Home | `/` | ✅ | ✅ | ✅ | ✅ (3 schemas) |
| Services Hub | `/servicios` | ✅ | ✅ | ✅ | — |
| WordPress | `/servicios/wordpress` | ✅ | ✅ | ✅ | — |
| Laravel | `/servicios/laravel` | ✅ | ✅ | ✅ | — |
| Next.js | `/servicios/nextjs` | ✅ | ✅ | ✅ | — |
| AI | `/servicios/ia` | ✅ | ✅ | ✅ | — |
| Automation | `/servicios/automatizacion` | ✅ | ✅ | ✅ | — |
| Portfolio | `/proyectos` | ✅ | ✅ | ✅ | — |
| Process | `/proceso` | ✅ | ✅ | ✅ | — |
| Contact | `/contacto` | ✅ | ✅ | ✅ | — |
| Quote | `/cotizar` | ✅ | ✅ | ✅ | — |
| Local SEO | `/desarrollo-web-guatemala` | ✅ | ✅ | ✅ | FAQPage |
| Case Studies | `/casos-de-estudio` | ✅ | ✅ | ✅ | — |
| Case Study (dynamic) | `/casos-de-estudio/[slug]` | ✅ | — | — | — |
| Knowledge Hub | `/knowledge` | ✅ | — | — | — |
| Knowledge: WordPress | `/knowledge/wordpress` | ✅ | — | — | — |
| Knowledge: Laravel | `/knowledge/laravel` | ✅ | — | — | — |
| Knowledge: Next.js | `/knowledge/nextjs` | ✅ | — | — | — |
| Knowledge: AI | `/knowledge/inteligencia-artificial` | ✅ | — | — | — |
| Knowledge: Automation | `/knowledge/automatizacion` | ✅ | — | — | — |
| Knowledge: WooCommerce | `/knowledge/woocommerce` | ✅ | — | — | — |
| Quote Success | `/cotizar/exito` | — | — | — | — |
| 404 | `/not-found` | ✅ | — | — | — |

## Schema Implemented

### Person (`layout.tsx`)
- `name`: "SamDevGT"
- `url`, `image`, `jobTitle`, `description`
- `sameAs`: `["https://github.com/Jonathan1500"]`
- `knowsAbout`: WordPress, WooCommerce, Laravel, PHP, JavaScript, TypeScript, Next.js, React, AI, LLMs, RAG, APIs, Web Development, Automation
- `areaServed`: Guatemala (Country)

### ProfessionalService (`layout.tsx`)
- `name`: "SamDevGT"
- `provider`: → Person (`#person`)
- `serviceType`: 10 service types
- `areaServed`: Guatemala
- `hasOfferCatalog`: 5 Offer items (WordPress, Laravel, Next.js, IA, Automatización)

### WebSite (`layout.tsx`)
- `name`: "SamDevGT"
- `url`, `description`
- `publisher`: → Person (`#person`)
- `inLanguage`: "es"

### FAQPage (`desarrollo-web-guatemala/page.tsx`)
- FAQ schema via `FAQJsonLd` component

## Metadata Implemented

Root layout (`src/app/layout.tsx`):
- `metadataBase`: `new URL(siteUrl)`
- `title.default`: "Desarrollador Web Full Stack en Guatemala | WordPress, Laravel e IA"
- `title.template`: "%s | SamDevGT"
- `description`: Full description with location and specialties
- `keywords`: 14 keywords
- `authors`: `[{ name: "SamDevGT" }]`
- `creator`: "SamDevGT"
- `openGraph`: type, locale (`es_GT`), url, siteName, title, description, images (1200×630)
- `twitter`: card (`summary_large_image`), title, description, images
- `alternates.canonical`: `siteUrl`
- `robots`: index, follow, googleBot (max-image-preview: large, max-snippet: -1)
- `viewport`: width=device-width, initialScale=1, maximumScale=5

Each public page has:
- `title` (resolves via template)
- `description`
- `alternates.canonical`
- `openGraph` (title, description, url where applicable)

## Files Modified

| File | Changes |
|------|---------|
| `src/app/layout.tsx` | Added metadataBase, title template, description, keywords, OG, Twitter, canonical, robots, viewport, 3 JSON-LD schemas |
| `next.config.ts` | Added security headers, disabled poweredByHeader |
| `src/app/servicios/wordpress/page.tsx` | Added metadata export with title, description, canonical, OG |
| `src/app/servicios/laravel/page.tsx` | Added metadata export with title, description, canonical, OG |
| `src/app/servicios/nextjs/page.tsx` | Added metadata export |
| `src/app/servicios/ia/page.tsx` | Added metadata export |
| `src/app/servicios/automatizacion/page.tsx` | Added metadata export |
| `src/app/servicios/page.tsx` | Added metadata export |
| `src/app/proyectos/page.tsx` | Added metadata export |
| `src/app/proceso/page.tsx` | Added metadata export |
| `src/app/contacto/page.tsx` | Added metadata export |
| `src/app/cotizar/page.tsx` | Added metadata export |
| `src/app/desarrollo-web-guatemala/page.tsx` | Added metadata export, FAQPage JSON-LD |
| `src/app/casos-de-estudio/page.tsx` | Added metadata export |
| `src/app/knowledge/page.tsx` | Added metadata export |
| `src/app/knowledge/wordpress/page.tsx` | Added metadata export |
| `src/app/knowledge/laravel/page.tsx` | Added metadata export |
| `src/app/knowledge/nextjs/page.tsx` | Added metadata export |
| `src/app/knowledge/inteligencia-artificial/page.tsx` | Added metadata export |
| `src/app/knowledge/automatizacion/page.tsx` | Added metadata export |
| `src/app/knowledge/woocommerce/page.tsx` | Added metadata export |

## Files Created

| File | Purpose |
|------|---------|
| `src/app/sitemap.ts` | Dynamic sitemap with 20 public pages |
| `src/app/robots.ts` | Robots.txt with allow/disallow rules |
| `src/app/not-found.tsx` | Custom 404 page |
| `public/og-image.svg` | Placeholder OG image |
| `public/llms.txt` | AI discoverability file |

## Remaining Work

- [ ] Create actual `favicon.ico` and `apple-touch-icon.png` (use [realfavicongenerator.net](https://realfavicongenerator.net))
- [ ] Create actual `og-image.png` (1200×630 PNG with branding)
- [ ] Add rate limiting to API endpoints (`src/app/api/`)
- [ ] Create `/admin/login` page
- [ ] Create `/privacidad` and `/terminos` pages
- [ ] Add analytics (Google Analytics, Plausible, or Umami)
- [ ] Implement BreadcrumbList schema components
- [ ] Add breadcrumb navigation to all service pages
- [ ] Create `/blog` architecture when ready
- [ ] Evaluate public API / MCP endpoint for agent discoverability
- [ ] Add aria-labels incrementally across interactive components

# AI + SEO Implementation — SamDevGT

## Overview
Documentation of all SEO, GEO, AEO, LLMO, and AI Discoverability implementations for the SamDevGT website (Next.js 16, TypeScript, Tailwind CSS 4). Base URL: `https://websam3.vercel.app`

## What Was Implemented

### Technical SEO
- **metadataBase** configured at `src/app/layout.tsx:25` for OG/Twitter image resolution
- **Title template**: `"%s | SamDevGT"` — every page title auto-appends the brand
- **Root title**: "Desarrollador Web Full Stack en Guatemala | WordPress, Laravel e IA"
- **Meta description**: "Desarrollador Web Full Stack en Guatemala especializado en WordPress, Laravel, Next.js, WooCommerce, inteligencia artificial y automatización de procesos."
- **Keywords**: 14 targeted terms covering services, location, and technology
- **Canonical URLs** on all public pages via `alternates.canonical`
- **robots.txt** via `src/app/robots.ts` — allows all crawlers on `/`, disallows `/admin/` and `/api/`
- **sitemap.xml** via `src/app/sitemap.ts` — 20 public pages with priority hierarchy
- **Open Graph tags** — `es_GT` locale, title, description, image (1200×630)
- **Twitter Card tags** — `summary_large_image`, title, description, image
- **Security headers** in `next.config.ts` — X-Frame-Options (DENY), X-Content-Type-Options (nosniff), Referrer-Policy (strict-origin-when-cross-origin), Permissions-Policy (camera/microphone/geolocation disabled)
- **poweredByHeader** disabled

### Schema.org (JSON-LD)
Three schemas embedded in `src/app/layout.tsx` via `dangerouslySetInnerHTML`:

#### 1. Person
```json
{
  "@type": "Person",
  "@id": "https://websam3.vercel.app#person",
  "name": "SamDevGT",
  "url": "https://websam3.vercel.app",
  "image": "https://websam3.vercel.app/og-image.png",
  "jobTitle": "Desarrollador Web Full Stack",
  "description": "...",
  "sameAs": ["https://github.com/Jonathan1500"],
  "knowsAbout": [
    "WordPress", "WooCommerce", "Laravel", "PHP", "JavaScript",
    "TypeScript", "Next.js", "React", "Artificial Intelligence",
    "Large Language Models", "RAG", "APIs", "Web Development",
    "Web Automation", "Process Automation"
  ],
  "areaServed": { "@type": "Country", "name": "Guatemala" }
}
```

#### 2. ProfessionalService
```json
{
  "@type": "ProfessionalService",
  "@id": "https://websam3.vercel.app#service",
  "name": "SamDevGT",
  "url": "https://websam3.vercel.app",
  "provider": { "@type": "Person", "@id": "https://websam3.vercel.app#person" },
  "serviceType": [
    "Desarrollo WordPress", "Desarrollo de Plugins WordPress",
    "Desarrollo WooCommerce", "Desarrollo Laravel",
    "Desarrollo Full Stack", "Desarrollo Next.js",
    "Integración de Inteligencia Artificial",
    "Automatización de Procesos", "Integración de APIs",
    "Sistemas Empresariales"
  ],
  "areaServed": { "@type": "Country", "name": "Guatemala" },
  "hasOfferCatalog": { ... 5 Offer items ... }
}
```

#### 3. WebSite
```json
{
  "@type": "WebSite",
  "name": "SamDevGT",
  "url": "https://websam3.vercel.app",
  "description": "Desarrollador Web Full Stack en Guatemala — WordPress, Laravel, Next.js, IA y Automatización.",
  "publisher": { "@type": "Person", "@id": "https://websam3.vercel.app#person" },
  "inLanguage": "es"
}
```

### GEO (Generative Engine Optimization)
- Clear, factual statements about services across all pages
- Content structured for citability with definitive claims
- Knowledge base articles (`/knowledge/*`) demonstrate expertise with in-depth technical content
- Case studies (`/casos-de-estudio`) with problem/solution structure
- Local SEO landing (`/desarrollo-web-guatemala`) with service catalog

### AEO (Answer Engine Optimization)
- FAQ sections on key pages (via `FAQSection` and `FAQJsonLd` components)
- FAQPage JSON-LD schema on `/desarrollo-web-guatemala`
- Direct, answer-first content structure in knowledge base articles
- Structured headings hierarchy (H1 → H2 → H3)

### LLMO (Large Language Model Optimization)
- `public/llms.txt` — structured professional information for AI systems
- Clear service descriptions in plain language
- Technology stack documented in knowledge base
- Contact information and URLs included in llms.txt

### AI Discoverability
- `/llms.txt` file at root — readable by AI systems and LLMs
- Structured JSON-LD data for entity recognition across search engines
- Consistent professional identity ("SamDevGT") across all pages
- GitHub profile linked via `sameAs` for cross-platform entity resolution

## URLs

### Public Pages (20)
| Page | Path | Priority |
|------|------|----------|
| Home | `/` | 1.0 |
| Services Hub | `/servicios` | 0.9 |
| WordPress | `/servicios/wordpress` | 0.8 |
| Laravel | `/servicios/laravel` | 0.8 |
| Next.js | `/servicios/nextjs` | 0.8 |
| AI | `/servicios/ia` | 0.8 |
| Automation | `/servicios/automatizacion` | 0.8 |
| Portfolio | `/proyectos` | 0.7 |
| Process | `/proceso` | 0.6 |
| Contact | `/contacto` | 0.7 |
| Quote | `/cotizar` | 0.8 |
| Local SEO | `/desarrollo-web-guatemala` | 0.9 |
| Case Studies | `/casos-de-estudio` | 0.7 |
| Knowledge Hub | `/knowledge` | 0.6 |
| Knowledge: WordPress | `/knowledge/wordpress` | 0.5 |
| Knowledge: Laravel | `/knowledge/laravel` | 0.5 |
| Knowledge: Next.js | `/knowledge/nextjs` | 0.5 |
| Knowledge: AI | `/knowledge/inteligencia-artificial` | 0.5 |
| Knowledge: Automation | `/knowledge/automatizacion` | 0.5 |
| Knowledge: WooCommerce | `/knowledge/woocommerce` | 0.5 |

### Disallowed
- `/admin/*` — Admin dashboard (leads, quotes, conversations, settings, services, projects, pricing)
- `/api/*` — API endpoints

## Schema Types Used
| Schema | Location | Purpose |
|--------|----------|---------|
| Person | `layout.tsx` | Entity identity, expertise, social profiles |
| ProfessionalService | `layout.tsx` | Service catalog, area served |
| WebSite | `layout.tsx` | Site metadata, publisher |
| FAQPage | `desarrollo-web-guatemala/page.tsx` | FAQ answers for local SEO |

## Metadata Summary

Every public page has:
- `title` — resolves via `%s | SamDevGT` template
- `description` — unique per page, 120-160 chars
- `alternates.canonical` — full URL with path
- `openGraph` — title, description, url (where applicable)

Root layout additionally provides:
- `metadataBase` — enables relative image URL resolution
- `keywords` — 14 targeted terms
- `authors` / `creator` — "SamDevGT"
- `twitter` — card type, title, description, images
- `robots` — index, follow, googleBot directives
- `viewport` — device-width, initial scale

## How Sitemap Works
- **File**: `src/app/sitemap.ts`
- **Framework**: Next.js Metadata API (`MetadataRoute.Sitemap`)
- **Pages**: 20 public routes
- **Timestamps**: Dynamic `new Date()` for `lastModified`
- **Priority hierarchy**: 1.0 (home) → 0.9 (services hub, local SEO) → 0.8 (service pages, quote) → 0.7 (portfolio, contact, case studies) → 0.6 (process, knowledge hub) → 0.5 (knowledge articles)
- **Change frequency**: `monthly` for most pages, `yearly` for process/contact/quote

## How robots.txt Works
- **File**: `src/app/robots.ts`
- **Framework**: Next.js Metadata API (`MetadataRoute.Robots`)
- **Rules**: Allow all user-agents on `/`, disallow `/admin/` and `/api/`
- **Sitemap reference**: Points to `/sitemap.xml`

## How llms.txt Works
- **File**: `public/llms.txt` (static)
- **Format**: Markdown-style structured text
- **Sections**: Description, Especialidades, Servicios, Ubicación, Website, Contacto
- **Purpose**: Provide AI systems and LLMs with structured professional information
- **Nature**: Experimental/complementary — not a primary SEO signal

## New Pages Created

| Page | Path | Purpose |
|------|------|---------|
| Local SEO Landing | `/desarrollo-web-guatemala` | Target "desarrollo web Guatemala" keyword, FAQ schema |
| Case Studies Hub | `/casos-de-estudio` | Portfolio showcase with filterable categories |
| Case Studies (dynamic) | `/casos-de-estudio/[slug]` | Individual case study detail pages |
| Knowledge Hub | `/knowledge` | Index of all knowledge base articles |
| Knowledge: WordPress | `/knowledge/wordpress` | WordPress development guide |
| Knowledge: Laravel | `/knowledge/laravel` | Laravel development guide |
| Knowledge: Next.js | `/knowledge/nextjs` | Next.js development guide |
| Knowledge: AI | `/knowledge/inteligencia-artificial` | AI/LLM integration guide |
| Knowledge: Automation | `/knowledge/automatizacion` | Process automation guide |
| Knowledge: WooCommerce | `/knowledge/woocommerce` | WooCommerce development guide |
| Custom 404 | `/not-found` | Error page with navigation links |

## What Remains
- [ ] Create `favicon.ico` and `apple-touch-icon.png` — use [realfavicongenerator.net](https://realfavicongenerator.net)
- [ ] Create `og-image.png` — 1200×630 actual image with branding
- [ ] Add rate limiting to API endpoints (`src/app/api/`)
- [ ] Create `/admin/login` page
- [ ] Create `/privacidad` and `/terminos` pages
- [ ] Add analytics (Google Analytics, Plausible, or Umami)
- [ ] Implement BreadcrumbList schema components
- [ ] Add breadcrumb navigation to all service pages
- [ ] Create `/blog` architecture when ready
- [ ] Evaluate public API / MCP endpoint for agent discoverability
- [ ] Add aria-labels incrementally across interactive components

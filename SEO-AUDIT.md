# SEO-AUDIT.md — Auditoría SEO + GEO + LLM · SamDevGT

Fecha: 2026-09-09 · Sitio: https://websam3.vercel.app/

## Framework

- Next.js 16.3.4 (App Router) + React 19 + TypeScript + Tailwind CSS 4
- Routing: filesystem en `src/app/` (rutas públicas + `/admin/*` + `/api/*`)
- Metadata: Next.js Metadata API (`layout.tsx` + `metadata` por página)
- Sitemap/robots: rutas generadas (`src/app/sitemap.ts`, `src/app/robots.ts`)
- Deploy: Vercel (push a `main`), sin `vercel.json` (config por defecto)

## Estado actual (post-implementación)

| Elemento | Estado |
|---|---|
| Title home | ✅ `SamDevGT \| Desarrollador Full Stack en Guatemala — WordPress, Laravel e IA` (`absolute`, sin duplicar marca) |
| Title template | ✅ `%s \| SamDevGT` |
| Meta description home | ✅ Quién + qué + tecnologías + ubicación + remoto |
| Canonical home | ✅ `https://websam3.vercel.app/` |
| Canonical por página | ✅ Todas las públicas (helper `src/lib/seo.ts`) |
| Open Graph | ✅ `es_GT`, title/desc/url/imagen 1200×630 |
| Twitter Card | ✅ `summary_large_image` + imagen absoluta |
| robots.txt | ✅ Allow `/`, disallow `/admin/` y `/api/`, referencia a sitemap |
| sitemap.xml | ✅ 22+ URLs públicas + slugs dinámicos de casos de estudio |
| Schema.org | ✅ Person, ProfessionalService, WebSite, Organization, WebPage, Service, BreadcrumbList, FAQPage |
| H1 | ✅ Uno por página pública (verificado) |
| Múltiples H1 | ✅ Ninguno detectado |
| Imágenes alt | ✅ Logos con alt descriptivo; preview dinámico con `alt={design.label}` + `loading="lazy"` |
| Enlaces internos | ✅ Validados por `scripts/seo-validate.mjs` (0 rotos; `/privacidad` y `/terminos` creadas) |
| Enlaces externos | ✅ Solo reales: GitHub, Telegram, `mailto:`. Sin LinkedIn/Twitter inventados |
| Contenido indexable | ✅ SSR por defecto (App Router); sin renderizado solo-cliente en páginas públicas |
| Accesibilidad | ✅ `<html lang="es">`, landmarks, `aria-label`/`aria-expanded` en menú móvil y chat |
| Performance | ✅ `next/image` con dimensiones, `priority` solo en logos above-fold, `loading="lazy"` en resto |
| URLs existentes | ✅ 24 públicas (ver sitemap) + `/admin/*` (noindex) + `/api/*` (noindex) + `/cotizar/exito` (noindex) |
| Páginas sin metadata | ✅ Ninguna pública (admin/exito cubiertas por `X-Robots-Tag`) |
| Páginas sin canonical | ✅ Ninguna pública |
| Páginas sin H1 | ✅ Ninguna pública |
| Contenido duplicado | ✅ Titles/descriptions únicos por página; template evita duplicar marca |
| Indexación | ✅ Públicas indexables; privadas con triple protección (robots.txt + `X-Robots-Tag`; admin además requiere auth) |

## Rutas públicas indexables

`/`, `/servicios`, `/servicios/wordpress`, `/servicios/laravel`,
`/servicios/nextjs`, `/servicios/ia`, `/servicios/automatizacion`,
`/proyectos`, `/proceso`, `/contacto`, `/cotizar`, `/desarrollo-web-guatemala`,
`/casos-de-estudio`, `/casos-de-estudio/[slug]`, `/knowledge`,
`/knowledge/wordpress`, `/knowledge/laravel`, `/knowledge/nextjs`,
`/knowledge/inteligencia-artificial`, `/knowledge/automatizacion`,
`/knowledge/woocommerce`, `/privacidad`, `/terminos`, `/sobre-mi`

## Rutas no indexables (correcto)

`/admin/*` (robots disallow + `X-Robots-Tag: noindex, nofollow` + auth),
`/api/*` (robots disallow + `Cache-Control: no-store`),
`/cotizar/exito` (`X-Robots-Tag: noindex, nofollow`; URL transaccional con query params)

## Problemas encontrados y corregidos en esta sesión

1. Title del home duplicaba la marca (`… | SamDevGT` vía template) → `title.absolute`.
2. `sameAs` y footer contenían LinkedIn/Twitter falsos (`yourusername`) → eliminados; solo GitHub real.
3. `llms.txt`/`llms-full.txt` con caracteres extraños (`权威`) y métricas/precios no verificables → reescritos factuales con estructura `About/Services/Technologies/Projects/Contact/Important URLs`.
4. `/og-image.png` referenciado pero inexistente (solo `.svg`) → PNG 1200×630 generado; sumados `apple-touch-icon.png`, `icon-192/512.png` y `site.webmanifest`.
5. Footer enlazaba a `/privacidad` y `/terminos` inexistentes → páginas creadas con metadata + canonical + JSON-LD.
6. Knowledge base y casos de estudio sin canonical/OG URL → helper `pageMetadata()` + canonical en slug dinámico.
7. Sin `Service`/`WebPage`/`BreadcrumbList` por página → componente `src/components/seo/json-ld.tsx` + breadcrumbs visibles en las 5 páginas de servicios.
8. Middleware aplicaba rate-limit/validación a `sitemap.xml`, `robots.txt`, `llms.txt` → excluidos del matcher.
9. `scripts/seo-validate.mjs` fallaba (3 checks) → criterios corregidos y ampliados a 33 checks (assets, noindex por headers, canonical vía helper).

## Pendiente (requiere al propietario)

- Analítica (GA/Plausible/Umami) y Search Console: ver `SEARCH-CONSOLE.md`.
- OG con fotografía/diseño de marca profesional (el actual es placeholder generado, válido pero básico).

## Actualización 2026-09-09 — página Sobre mí + LinkedIn

- Creada `/sobre-mi` (Jonathan Motta — SamDevGT) con datos reales del
  [perfil de LinkedIn](https://www.linkedin.com/in/jonathan-motta-72283823)
  (lectura directa bloqueada por LinkedIn —error 999—; datos obtenidos de la
  versión pública indexada: nombre, titular Software Engineer II, resumen
  profesional, roles y empresas). Sin años de experiencia, certificaciones ni
  métricas inventadas: solo roles, empresas y stack declarados en el perfil.
- LinkedIn real integrado en `siteConfig.social`, footer, `sameAs` (Person y
  Organization), `alternateName: Jonathan Motta` en Person, `llms.txt` y
  `llms-full.txt`. Enlace con `rel="me"` en `/sobre-mi` para verificación
  de identidad bidireccional.
- `/sobre-mi` agregada a navbar, footer, sitemap (0.8) y enlazado interno.

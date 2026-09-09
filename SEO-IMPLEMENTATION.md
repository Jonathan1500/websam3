# SEO-IMPLEMENTATION.md — Qué se implementó · SamDevGT

Base: https://websam3.vercel.app/ · Stack: Next.js 16 App Router

## Archivos creados

| Archivo | Propósito |
|---|---|
| `src/lib/seo.ts` | Helper `pageMetadata({title, description, path, keywords})` → title + description + canonical + OG URL consistentes |
| `src/components/seo/json-ld.tsx` | `WebPageJsonLd`, `ServiceJsonLd`, `BreadcrumbJsonLd` (JSON-LD por página) |
| `src/app/privacidad/page.tsx` | Política de privacidad (metadata + canonical + WebPage + breadcrumb) |
| `src/app/terminos/page.tsx` | Términos del servicio (metadata + canonical + WebPage + breadcrumb) |
| `public/og-image.png` | OG/Twitter image 1200×630 generada con marca SamDevGT |
| `public/apple-touch-icon.png` | Icono Apple 180×180 |
| `public/icon-192.png`, `public/icon-512.png` | Iconos manifest |
| `public/site.webmanifest` | Manifest (`SamDevGT`, `es`, iconos, theme) |
| `SEO-AUDIT.md` | Auditoría (Fase 1) |
| `SEO-IMPLEMENTATION.md` | Este archivo (Fase 28) |
| `SEARCH-CONSOLE.md` | Alta en Google Search Console (Fase 20) |
| `SEARCH-ENGINES.md` | Bing Webmaster + otros buscadores (Fase 21) |
| `LLM-GEO.md` | Estrategia GEO/LLM (Fase 28) |

## Actualización 2026-09-09 — `/sobre-mi` + LinkedIn real

- `src/app/sobre-mi/page.tsx`: H1 único, Quién soy / Experiencia (5 roles reales
  del perfil) / Tecnologías / Cómo trabajo, CTAs a `/cotizar` y `/contacto`,
  `WebPageJsonLd` + `Person` propio (`@id …/sobre-mi#person`, `sameAs` con
  LinkedIn + GitHub + sitio, enlace `rel="me"`).
- LinkedIn `https://www.linkedin.com/in/jonathan-motta-72283823` en
  `siteConfig.social`, footer, `sameAs` global y `llms.txt`/`llms-full.txt`;
  `alternateName: Jonathan Motta` y `knowsAbout` ampliado (FilamentPHP, jQuery,
  Elementor) en Person. Fuente: perfil público indexado (LinkedIn bloquea
  lectura directa con 999); sin datos inventados.

## Archivos modificados

| Archivo | Cambio |
|---|---|
| `src/app/layout.tsx` | Title default con marca al inicio + `absolute` en home; description con ubicación + remoto; `publisher`, `category`, `icons`, `manifest`; OG/Twitter con URLs absolutas; `@id` `#website` agregado al schema WebSite |
| `src/app/page.tsx` | `title.absolute` (evita `… \| SamDevGT \| SamDevGT`) |
| `src/lib/config.ts` | Eliminados `linkedin`/`twitter` falsos (`yourusername`) |
| `src/components/layout/footer.tsx` | Eliminado enlace LinkedIn falso |
| `src/components/layout/navbar.tsx` | `aria-label` ES + `aria-expanded` en botón móvil |
| `src/components/quotes/design-picker.tsx` | `loading="lazy"` en preview |
| `src/app/sitemap.ts` | Agregados `/privacidad`, `/terminos` y slugs dinámicos de `/casos-de-estudio/*` vía `getAllSlugs()` |
| `src/app/casos-de-estudio/page.tsx` | Migrado a `pageMetadata()` (canonical + OG URL) |
| `src/app/casos-de-estudio/[slug]/page.tsx` | Canonical + OG URL dinámicos por slug |
| `src/app/knowledge/page.tsx` + 6 artículos | Migrados a `pageMetadata()` (canonical + OG URL + keywords); título sin marca duplicada |
| 5 páginas `/servicios/*` | `WebPageJsonLd` + `ServiceJsonLd` + `BreadcrumbJsonLd` + breadcrumb visible con `aria-label="Breadcrumb"` |
| `next.config.ts` | `X-Robots-Tag: noindex, nofollow` para `/admin/*` y `/cotizar/exito` |
| `src/middleware.ts` | Matcher excluye `sitemap.xml`, `robots.txt`, `llms.txt`, `llms-full.txt`, `site.webmanifest`, iconos y OG (no interferir con crawlers) |
| `public/llms.txt` | Reescrito a estructura `About/Services/Technologies/Projects/Contact/Important URLs`, factual |
| `public/llms-full.txt` | Reescrito factual: servicios (qué/problema/incluye/tecnologías), stack real, sin métricas inventadas |
| `scripts/seo-validate.mjs` | 33 checks: secciones llms, assets, canonical vía helper, noindex por headers, placeholders, secretos, enlaces |

## Decisiones técnicas

1. **Sin migración ni rediseño**: todo sobre App Router existente y Metadata API nativa (mejor que `next-seo` para este tamaño).
2. **Helper centralizado** en vez de repetir canonical/OG en 20 archivos: menos deriva futura.
3. **Noindex por headers** (no por metadata) para `/admin` y `/cotizar/exito`: ambos son client components donde `export const metadata` es imposible; robots.txt + `X-Robots-Tag` es la vía correcta.
4. **Sin lista de User-Agents de IA en robots.txt**: regla simple `Allow: /` + disallows privados. No se bloquea a nadie legítimo (Fase 23).
5. **Sin página `/sobre-mi` auto-generada**: thin content daña más que ayuda; el about vive en home/proceso/knowledge.
6. **Sin precios ni métricas en `llms-full.txt`**: no verificables en el código → fuera (anti-black-hat, Fase 27).

## URLs indexables (sitemap)

Home (1.0) → `/servicios` y `/desarrollo-web-guatemala` (0.9) → servicios + `/cotizar` (0.8) → `/proyectos`, `/contacto`, `/casos-de-estudio` (0.7) → slugs de casos (0.6), `/proceso`, `/knowledge` (0.6) → artículos knowledge (0.5) → `/privacidad`, `/terminos` (0.3).

## Schema implementado

- Global (`layout.tsx`): `Person` (`#person`, `knowsAbout`, `areaServed: Guatemala`, `sameAs` solo GitHub real), `ProfessionalService` (10 `serviceType` + `OfferCatalog` de 5), `WebSite` (`#website`, `inLanguage: es`), `Organization` (`founder → #person`).
- Por página: `WebPage` (+ `isPartOf #website`, `about #person`) en servicios/legales, `Service` (+ `areaServed` Guatemala + remoto) en los 5 servicios, `BreadcrumbList` con breadcrumb visible, `FAQPage` en `/desarrollo-web-guatemala` (preexistente).

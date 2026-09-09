# LLM-GEO.md — GEO / LLM Optimization · SamDevGT

> `llms.txt` NO garantiza aparecer en ChatGPT, Gemini, Claude o Perplexity.
> Su función es hacer el contenido rastreable, comprensible, estructurado,
> verificable y consistente para cualquier sistema que lea la web pública.

## Archivos

| Archivo | URL | Contenido |
|---|---|---|
| `public/llms.txt` | `/llms.txt` | Resumen: About, Services, Technologies, Projects, Contact, Important URLs |
| `public/llms-full.txt` | `/llms-full.txt` | Versión extendida: cada servicio (qué/problema/incluye/tecnologías), stack real, knowledge base, contacto |

Ambos son estáticos (sirven directo desde `public/`), excluidos del middleware
para que ningún rate-limit afecte a crawlers, y validados en
`scripts/seo-validate.mjs` (secciones, longitud, sin URLs falsas).

## robots.txt (`src/app/robots.ts`)

- `Allow: /` para `*`, `Disallow: /admin/` y `/api/`, con `Sitemap:` absoluto.
- Sin listas de User-Agents de IA: no se asume cómo se llama cada crawler y no
  se bloquea a ninguno legítimo. CSS/JS/imágenes nunca bloqueados.

## Estructura semántica

- Landmarks reales (`header/nav/main/section/article/footer`), un H1 por página,
  jerarquía H1→H2→H3 (los artículos knowledge usan H2/H3 de contenido).
- Breadcrumbs visibles + `aria-label="Breadcrumb"` en servicios, casos y
  legales; `ArticleLayout` ya incluía breadcrumb en knowledge.

## Entity signals (WHO/WHAT/WHERE)

- **WHO**: `SamDevGT` consistente en titles, OG, `siteName`, JSON-LD, footer,
  `llms.txt`, manifest. Sin nombres genéricos ("React App", etc.).
- **WHAT**: Full Stack Developer + AI Solutions (tagline, footer, hero,
  descriptions, `jobTitle`, `serviceType`).
- **WHERE**: Guatemala + remoto (descriptions, hero, `areaServed`, servicios).
- **WHAT SERVICES / TECH**: WordPress, WooCommerce, Laravel, Next.js, React,
  PHP, JavaScript, APIs, IA, automatización — en H1/intros/servicios/about/
  metadata/schema de forma natural, sin keyword stuffing.

## Schema.org (ver `SEO-IMPLEMENTATION.md`)

`Person` + `ProfessionalService` + `WebSite` + `Organization` globales;
`WebPage`, `Service`, `BreadcrumbList` por página; `FAQPage` en landing local.

## sameAs / identidad digital

Solo URLs reales y verificables en el proyecto:

- Website → https://websam3.vercel.app/
- Sobre mí → https://websam3.vercel.app/sobre-mi
- GitHub → https://github.com/Jonathan1500 (en `sameAs`, footer, llms)
- LinkedIn → https://www.linkedin.com/in/jonathan-motta-72283823 (en `sameAs`,
  footer, llms; `rel="me"` en `/sobre-mi`)
- Telegram/Email → del `siteConfig` real

## Contenido

- Base de conocimiento (`/knowledge/*`): 6 guías que responden preguntas
  reales (WordPress, Laravel, Next.js, IA, automatización, WooCommerce).
- Casos (`/casos-de-estudio/[slug]`): problema → solución → funcionalidades →
  proceso → resultado, con canonical y OG propios.
- Criterio anti-spam: sin keyword stuffing, sin texto oculto, sin doorway
  pages, sin métricas/clientes inventados, sin schema falso.

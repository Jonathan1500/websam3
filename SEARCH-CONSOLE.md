# SEARCH-CONSOLE.md — Google Search Console · SamDevGT

Sitio: https://websam3.vercel.app/ · Sitemap: https://websam3.vercel.app/sitemap.xml

## Pre-requisitos (ya cumplidos en el código)

- [x] `robots.txt` permite el rastreo y referencia al sitemap
- [x] `sitemap.xml` con solo URLs públicas (sin admin/api/exito/404/parámetros)
- [x] Canonical autocontenido en cada página pública
- [x] Metadata única por página (sin duplicados)
- [x] `https://websam3.vercel.app/` devuelve 200 (Vercel, deploy desde `main`)

## Procedimiento (manual, con cuenta de Google del propietario)

1. Entrar a https://search.google.com/search-console
2. **Agregar propiedad** → tipo "Prefijo de URL": `https://websam3.vercel.app/`
3. **Verificar propiedad**: método "Etiqueta HTML" o "Proveedor de nombres de dominio".
   No subir secretos al repo: la verificación es configuración externa, no código.
4. **Enviar sitemap**: Sitemaps → agregar `sitemap.xml` → enviar.
5. **Inspección de URL**: solicitar indexación de `/` y luego de
   `/servicios`, `/desarrollo-web-guatemala`, `/cotizar`, `/contacto`.
6. Revisar a los 3–7 días: Cobertura, Mejoras (Core Web Vitals, HTTPS, enlaces).

## Qué NO hacer

- No solicitar indexación de `/admin/*`, `/api/*` ni `/cotizar/exito` (noindex por diseño).
- No crear propiedades duplicadas (www vs sin www): el canónico es sin www en `websam3.vercel.app`.
- No automatizar Search Console sin credenciales API: este repo no incluye ni debe incluir tokens.

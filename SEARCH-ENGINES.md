# SEARCH-ENGINES.md — Bing y otros buscadores · SamDevGT

Sitio: https://websam3.vercel.app/ · Sitemap: https://websam3.vercel.app/sitemap.xml

## Bing Webmaster Tools (manual, cuenta Microsoft del propietario)

1. Entrar a https://www.bing.com/webmasters
2. **Agregar sitio**: `https://websam3.vercel.app/`
   (opcional: importar desde Google Search Console con un clic).
3. **Verificar**: etiqueta meta o registro DNS. No commitear tokens al repo.
4. **Enviar sitemap**: Sitemaps → `https://websam3.vercel.app/sitemap.xml`.
5. Revisar: rastreo, errores, backlinks, rendimiento en Bing/DuckDuckGo/Yahoo
   (Bing alimenta a varios de ellos).

## Otros sistemas (sin acción de código requerida)

- **ChatGPT Search / Perplexity / Claude / Gemini**: consumen el HTML público +
  `llms.txt` / `llms-full.txt` + JSON-LD. No hay "alta" manual; la elegibilidad
  viene de contenido rastreable y consistente (ver `LLM-GEO.md`).
- **robots.txt** (`src/app/robots.ts`): regla única permisiva
  (`Allow: /`, disallow solo `/admin/` y `/api/`). No se bloquea a ningún
  crawler legítimo y no se mantiene lista de User-Agents (simple y seguro).
- **Vercel**: sin `vercel.json`; no hay redirects/rewrites que alteren
  status codes. Verificar tras cada deploy que respondan 200:
  `/`, `/robots.txt`, `/sitemap.xml`, `/llms.txt`, `/llms-full.txt`.

## Credenciales

No inventar ni commitear credenciales de Webmaster Tools. Toda verificación
vive fuera del repositorio.

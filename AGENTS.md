<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Deploy workflow (obligatorio)

Cada cambio realizado en este proyecto debe subirse a git para que Vercel haga el deploy automáticamente:

1. Al terminar cualquier cambio (feature, fix, refactor, contenido), verifica con `git status` y `git diff` qué se modificó.
2. Haz commit en la rama `main` con un mensaje conciso en español o inglés siguiendo el estilo del historial (ej. `fix: ...`, `feat: ...`).
3. Haz `push` a `origin/main` inmediatamente después del commit.
4. Vercel despliega solo con el push a `main` — no ejecutes deploys manuales ni comandos de Vercel CLI salvo que el usuario lo pida.
5. Nunca hagas commit de secretos: `.env.local`, `stitch-api-key.txt` y demás archivos ignorados en `.gitignore` no deben subirse (verifica antes de cada commit).
6. Si `tsc --noEmit` o `eslint` fallan, corrige los errores antes de hacer push.

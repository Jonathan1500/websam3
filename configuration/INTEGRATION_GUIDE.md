# Guia de Integracion — SamDevGT

Paso a paso para integrar todos los servicios del proyecto.

---

## FASE 1: Supabase (Base de datos)

**Necesario para:** todo el backend, admin, cotizaciones, leads

### Paso 1 — Crear proyecto
1. Ve a https://supabase.com → New Project
2. Nombre: `samdevgt`
3. Espera ~2 minutos

### Paso 2 — Copiar credenciales
Ve a Settings → API:
```
NEXT_PUBLIC_SUPABASE_URL=https://samdevgt.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...
```

### Paso 3 — Ejecutar migraciones
Ve a SQL Editor y ejecuta en orden:
1. `supabase/migrations/001_initial_schema.sql`
2. `supabase/migrations/002_create_indexes.sql`
3. `supabase/migrations/003_create_functions.sql`
4. `supabase/seed.sql`

### Paso 4 — Crear Storage buckets
Ve a Storage → New bucket:
- `client-files` (private)
- `project-files` (private)
- `quote-files` (private)

### Paso 5 — Crear usuario admin
Ve a Authentication → Users → Add user:
- Email: tu email
- Password: segura

### Paso 6 — Agregar en Vercel
Ve a Vercel → Settings → Environment Variables y agrega las 3 keys.

---

## FASE 2: Google Gemini (IA)

**Necesario para:** analisis de proyectos, chat, pricing

### Paso 1 — Obtener API key
1. Ve a https://aistudio.google.com/apikey
2. Create API Key (sin tarjeta)

### Paso 2 — Agregar en Vercel
```
AI_API_KEY=AIzaSy...
AI_MODEL=gemini-3.6-flash
```

---

## FASE 3: Telegram Bot

**Necesario para:** atencion automatizada, leads por Telegram

### Paso 1 — Crear bot
1. Habla con @BotFather en Telegram
2. `/newbot` → nombre: `SamDevGT Bot`
3. Copia el token

### Paso 2 — Agregar en Vercel
```
TELEGRAM_BOT_TOKEN=tu_token
TELEGRAM_WEBHOOK_SECRET= (genera uno: openssl rand -hex 32)
```

### Paso 3 — Configurar webhook
Despues del deploy, ve a:
```
https://tu-app.vercel.app/api/telegram/webhook/setup
```
Esto conecta tu bot con Vercel.

---

## FASE 4: Cosas que faltan por integrar

| Componente | Estado | Que falta |
|-----------|--------|-----------|
| Landing page | Listo | Nada |
| Cotizar form | UI lista | Necesita Supabase para guardar |
| Admin dashboard | Codigo listo | Necesita Supabase + Auth |
| AI Engine | Codigo listo | Necesita Gemini API key |
| Telegram Bot | Codigo listo | Necesita token + webhook |
| Pricing Engine | Codigo listo | Necesita Supabase (pricing_rules) |
| PDF Quotes | **NO EXISTE** | Crear generador PDF |
| Email notifications | **NO EXISTE** | Agregar Resend/SendGrid |
| File uploads | UI lista | Necesita Supabase Storage |
| Contact form | UI lista | Necesita endpoint para enviar email |
| Login page | **NO EXISTE** | Crear `/admin/login` |
| Auth middleware | Codigo listo | Necesita Supabase Auth |

---

## Resumen de prioridad

```
URGENTE (sin esto no funciona):
1. Supabase → base de datos
2. Supabase Auth → login admin
3. Gemini API key → IA

DESPUES:
4. Telegram bot → atencion automatizada
5. Login page → poder entrar al admin
6. Email → notificaciones
7. PDF → cotizaciones formales
```

---

## Variables de entorno completas

```bash
# Supabase
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

# Gemini IA
AI_API_KEY=
AI_MODEL=gemini-3.6-flash
AI_API_URL=https://generativelanguage.googleapis.com/v1beta/openai/chat/completions

# Telegram
TELEGRAM_BOT_TOKEN=
TELEGRAM_WEBHOOK_SECRET=

# App
NEXT_PUBLIC_APP_URL=https://tu-app.vercel.app
ADMIN_EMAIL=tu@email.com
BASE_HOURLY_RATE=75
```

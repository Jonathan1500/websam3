# Supabase Setup Guide

Paso a paso para configurar Supabase para este proyecto.

---

## 1. Crear proyecto

1. Ve a https://supabase.com
2. Crea una cuenta gratis
3. Haz clic en "New Project"
4. Nombre: `webdev3` (o el que prefieras)
5. Database Password: genera una contraseña segura
6. Region: la mas cercana a tus usuarios
7. Espera ~2 minutos a que se cree

---

## 2. Obtener credenciales

Ve a **Settings > API** (icono de engranaje):

| Campo | Donde va en .env.local |
|-------|----------------------|
| Project URL | `NEXT_PUBLIC_SUPABASE_URL` |
| `anon` `public` key | `NEXT_PUBLIC_SUPABASE_ANON_KEY` |
| `service_role` key | `SUPABASE_SERVICE_ROLE_KEY` |

**NUNCA** expongas la `service_role` key al navegador.

---

## 3. Ejecutar migraciones

Ve a **SQL Editor** en el dashboard de Supabase.

### Paso 1: Ejecutar esquema inicial

Copia y pega el contenido de:
```
supabase/migrations/001_initial_schema.sql
```
Haz clic en "Run".

### Paso 2: Ejecutar indices

Copia y pega el contenido de:
```
supabase/migrations/002_create_indexes.sql
```
Haz clic en "Run".

### Paso 3: Ejecutar funciones

Copia y pega el contenido de:
```
supabase/migrations/003_create_functions.sql
```
Haz clic en "Run".

### Paso 4: Cargar datos demo

Copia y pega el contenido de:
```
supabase/seed.sql
```
Haz clic en "Run".

---

## 4. Verificar tablas

Ve a **Table Editor** y verifica que existan estas tablas:

- users
- clients
- leads
- services
- projects
- quotes
- quote_items
- conversations
- messages
- requirements
- attachments
- bot_sessions
- pricing_rules
- ai_analysis
- notifications

---

## 5. Configurar Auth

Ve a **Authentication > Providers**:

1. **Email** (ya habilitado por defecto)
   - Confirma que "Confirm email" este segun tu preferencia
   - Para desarrollo, puedes desactivarlo

2. **GitHub** (opcional)
   - Haz clic en GitHub > Enable
   - Necesitas crear una OAuth App en GitHub
   - Client ID y Client Secret van en Supabase

---

## 6. Configurar Storage

Ve a **Storage**:

### Crear buckets

Haz clic en "New bucket" para crear cada uno:

| Bucket | Public | Para que sirve |
|--------|--------|----------------|
| `client-files` | No | Archivos que suben los clientes |
| `project-files` | No | Archivos de proyectos |
| `quote-files` | No | Archivos de cotizaciones |

### Configurar politicas

Para cada bucket, ve a **Policies** y agrega:

```sql
-- Permitir insertar archivos (authenticated)
CREATE POLICY "Allow authenticated uploads"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'client-files');

-- Permitir leer archivos propios
CREATE POLICY "Allow read own files"
ON storage.objects FOR SELECT
TO authenticated
USING (bucket_id = 'client-files');
```

Repite para `project-files` y `quote-files`.

---

## 7. Configurar RLS

Ve a **Authentication > Policies** o usa el SQL Editor:

RLS ya esta habilitado por las migraciones. Para verificar:

```sql
-- Verificar que RLS este activo
SELECT tablename, rowsecurity
FROM pg_tables
WHERE schemaname = 'public';
```

Todos los campos `rowsecurity` deben ser `true`.

---

## 8. Crear usuario admin

### Opcion A: Desde el dashboard

Ve a **Authentication > Users > Add user**:
- Email: tu email
- Password: contraseña segura
- Email Confirm: true

### Opcion B: Desde el codigo

Despues de registrarte en la app, ejecuta en el SQL Editor:

```sql
-- Asignar rol de admin a un usuario
UPDATE users
SET role = 'admin'
WHERE id = (SELECT id FROM auth.users WHERE email = 'tu@email.com');
```

---

## 9. Variables de entorno

Tu `.env.local` debe verse asi:

```
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIs...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIs...
```

---

## 10. Probar la conexion

Ejecuta el proyecto:

```bash
npm run dev
```

Ve a http://localhost:3000 y verifica:
- La landing carga correctamente
- El formulario de cotizacion funciona
- Puedes crear un lead
- El dashboard de admin carga (necesitas estar logueado)

---

## Comandos utiles

```bash
# Ver estado del proyecto
supabase status

# Ejecutar migraciones localmente (si usas CLI)
supabase db reset

# Ver logs
supabase logs
```

---

## Errores comunes

| Error | Solucion |
|-------|----------|
| `supabaseUrl is required` | Falta `NEXT_PUBLIC_SUPABASE_URL` en .env.local |
| `relation does not exist` | No ejecutaste las migraciones |
| `permission denied` | RLS no configurado o falta service_role |
| `new row violates row-level security` | Politica RLS no permite la operacion |

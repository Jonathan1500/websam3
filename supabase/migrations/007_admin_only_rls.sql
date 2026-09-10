-- ============================================================
-- MIGRATION 007: Endurecimiento de RLS
-- 1. Elimina las policies "authenticated_read_*" de la migración 006 que
--    daban lectura de TODO el PII a cualquier usuario autenticado.
-- 2. Crea policies de lectura solo para el rol admin (tabla users.role='admin').
-- 3. La tabla `settings` queda protegida: sin policy para anon/authenticated,
--    solo service_role (ya cubierto por service_role_full_access_*).
--
-- Ejecutar en Supabase Dashboard → SQL Editor.
-- Requisito previo: tu usuario admin debe existir en public.users con
-- role='admin', ej:
--   UPDATE public.users SET role='admin' WHERE id='<tu-auth-user-id>';
-- ============================================================

-- ------------------------------------------------------------
-- 1. Eliminar policies demasiado permisivas (migración 006)
-- ------------------------------------------------------------
DROP POLICY IF EXISTS "authenticated_read_quotes" ON quotes;
DROP POLICY IF EXISTS "authenticated_read_quote_items" ON quote_items;
DROP POLICY IF EXISTS "authenticated_read_leads" ON leads;
DROP POLICY IF EXISTS "authenticated_read_clients" ON clients;
DROP POLICY IF EXISTS "authenticated_read_projects" ON projects;
DROP POLICY IF EXISTS "authenticated_read_conversations" ON conversations;
DROP POLICY IF EXISTS "authenticated_read_messages" ON messages;

-- ------------------------------------------------------------
-- 2. Policies de lectura/escritura solo para admin
--    (helper: auth.uid() presente en public.users con role='admin')
-- ------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.users
    WHERE id = auth.uid()
      AND role = 'admin'
  );
$$;

-- quotes
CREATE POLICY "admin_read_quotes" ON quotes
  FOR SELECT USING (public.is_admin());
CREATE POLICY "admin_update_quotes" ON quotes
  FOR UPDATE USING (public.is_admin()) WITH CHECK (public.is_admin());

-- quote_items
CREATE POLICY "admin_read_quote_items" ON quote_items
  FOR SELECT USING (public.is_admin());

-- leads
CREATE POLICY "admin_read_leads" ON leads
  FOR SELECT USING (public.is_admin());

-- clients
CREATE POLICY "admin_read_clients" ON clients
  FOR SELECT USING (public.is_admin());

-- projects
CREATE POLICY "admin_read_projects" ON projects
  FOR SELECT USING (public.is_admin());

-- conversations
CREATE POLICY "admin_read_conversations" ON conversations
  FOR SELECT USING (public.is_admin());

-- messages
CREATE POLICY "admin_read_messages" ON messages
  FOR SELECT USING (public.is_admin());

-- settings: solo lectura para admin, nunca para anon/authenticated genérico
-- (si la tabla no existe aún, ejecutar esto después de crearla)
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables
             WHERE table_schema = 'public' AND table_name = 'settings') THEN
    EXECUTE 'ALTER TABLE settings ENABLE ROW LEVEL SECURITY';
    EXECUTE 'CREATE POLICY "admin_read_settings" ON settings FOR SELECT USING (public.is_admin())';
    EXECUTE 'CREATE POLICY "admin_write_settings" ON settings FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin())';
  END IF;
END $$;

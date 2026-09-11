-- ============================================================
-- MIGRATION 008: Portafolio público de proyectos finalizados
--
-- Permite que el sitio público muestre únicamente los proyectos con
-- status='completed'. Todo lo demás (PII, proyectos en proceso, etc.)
-- sigue bloqueado para anon/authenticated.
--
-- Ejecutar en Supabase Dashboard → SQL Editor.
-- ============================================================

-- Lectura pública SOLO de proyectos finalizados, sin columnas sensibles
-- (la query del sitio selecciona id, name, description, technology,
--  start_date, end_date; RLS no filtra columnas, así que el cliente
--  público solo debe pedir esas — ver src/app/proyectos/page.tsx).
CREATE POLICY "anon_read_completed_projects" ON projects
  FOR SELECT USING (
    auth.role() = 'anon'
    AND status = 'completed'::project_status
  );

-- Nota: los proyectos con lead_id vinculado exponen solo el UUID del lead
-- en la columna lead_id. El sitio público nunca selecciona esa columna.
-- Si prefieres blindarlo a nivel de BD, crea una vista pública en su lugar.

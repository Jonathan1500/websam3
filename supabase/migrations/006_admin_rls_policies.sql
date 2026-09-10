-- Agregar policies para que usuarios autenticados (admin) puedan leer las tablas
-- Ejecutar en Supabase SQL Editor

-- quotes: lectura para autenticados
CREATE POLICY "authenticated_read_quotes" ON quotes
  FOR SELECT USING (auth.role() = 'authenticated');

-- quote_items: lectura para autenticados
CREATE POLICY "authenticated_read_quote_items" ON quote_items
  FOR SELECT USING (auth.role() = 'authenticated');

-- leads: lectura para autenticados
CREATE POLICY "authenticated_read_leads" ON leads
  FOR SELECT USING (auth.role() = 'authenticated');

-- clients: lectura para autenticados
CREATE POLICY "authenticated_read_clients" ON clients
  FOR SELECT USING (auth.role() = 'authenticated');

-- projects: lectura para autenticados
CREATE POLICY "authenticated_read_projects" ON projects
  FOR SELECT USING (auth.role() = 'authenticated');

-- conversations: lectura para autenticados
CREATE POLICY "authenticated_read_conversations" ON conversations
  FOR SELECT USING (auth.role() = 'authenticated');

-- messages: lectura para autenticados
CREATE POLICY "authenticated_read_messages" ON messages
  FOR SELECT USING (auth.role() = 'authenticated');

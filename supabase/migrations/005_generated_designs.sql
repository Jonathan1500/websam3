-- Tabla para persistir metadata de diseños generados por Stitch.
-- Cada diseño recibe un ID público corto que se usa en /diseno/[id].

CREATE TABLE IF NOT EXISTS generated_designs (
  id TEXT PRIMARY KEY,
  stitch_screen_id TEXT,
  stitch_project_id TEXT,
  project_name TEXT,
  preview_url TEXT,
  design_url TEXT,
  colors JSONB,
  prompt TEXT,
  service TEXT,
  style TEXT,
  status TEXT DEFAULT 'completed' CHECK (status IN ('generating', 'completed', 'failed')),
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_generated_designs_created ON generated_designs(created_at DESC);

-- RLS: lectura pública (cualquiera puede ver diseños), escritura solo service_role.
ALTER TABLE generated_designs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read access for generated designs" ON generated_designs;
CREATE POLICY "Public read access for generated designs"
  ON generated_designs FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Service role full access generated designs" ON generated_designs;
CREATE POLICY "Service role full access generated designs"
  ON generated_designs FOR ALL
  USING (auth.role() = 'service_role')
  WITH CHECK (auth.role() = 'service_role');

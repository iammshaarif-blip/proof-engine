-- 003: Raw Ingestions
CREATE TABLE raw_ingestions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  team_id UUID NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
  source_id UUID REFERENCES sources(id) ON DELETE SET NULL,
  source_type TEXT NOT NULL,
  external_id TEXT,
  content TEXT NOT NULL,
  metadata JSONB DEFAULT '{}',
  file_path TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','processing','extracted','failed')),
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(source_type, external_id)
);

CREATE INDEX idx_raw_ingestions_team_id ON raw_ingestions(team_id);
CREATE INDEX idx_raw_ingestions_status ON raw_ingestions(team_id, status);

ALTER TABLE raw_ingestions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "users can read team ingestions" ON raw_ingestions
  FOR SELECT USING (
    team_id IN (SELECT team_id FROM profiles WHERE id = auth.uid())
  );

CREATE POLICY "users can insert team ingestions" ON raw_ingestions
  FOR INSERT WITH CHECK (
    team_id IN (SELECT team_id FROM profiles WHERE id = auth.uid())
  );

CREATE POLICY "users can update team ingestions" ON raw_ingestions
  FOR UPDATE USING (
    team_id IN (SELECT team_id FROM profiles WHERE id = auth.uid())
  );

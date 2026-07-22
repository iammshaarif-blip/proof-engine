-- 004: Proofs
CREATE TABLE proofs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  team_id UUID NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
  source_id UUID REFERENCES sources(id) ON DELETE SET NULL,
  raw_ingestion_id UUID REFERENCES raw_ingestions(id) ON DELETE SET NULL,
  company TEXT NOT NULL,
  industry TEXT,
  problem TEXT,
  solution TEXT,
  result TEXT,
  quote TEXT,
  marketing_angle TEXT,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','approved','published','archived')),
  confidence REAL DEFAULT 0.0,
  source_type TEXT NOT NULL,
  extracted_at TIMESTAMPTZ DEFAULT now(),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_proofs_team_id ON proofs(team_id);
CREATE INDEX idx_proofs_status ON proofs(team_id, status);
CREATE INDEX idx_proofs_company ON proofs(team_id, company);
CREATE INDEX idx_proofs_source_type ON proofs(team_id, source_type);
CREATE INDEX idx_proofs_search ON proofs USING gin(
  to_tsvector('english', coalesce(company,'') || ' ' || coalesce(quote,'') || ' ' || coalesce(problem,'') || ' ' || coalesce(result,''))
);

ALTER TABLE proofs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "users can read team proofs" ON proofs
  FOR SELECT USING (
    team_id IN (SELECT team_id FROM profiles WHERE id = auth.uid())
  );

CREATE POLICY "users can insert team proofs" ON proofs
  FOR INSERT WITH CHECK (
    team_id IN (SELECT team_id FROM profiles WHERE id = auth.uid())
  );

CREATE POLICY "users can update team proofs" ON proofs
  FOR UPDATE USING (
    team_id IN (SELECT team_id FROM profiles WHERE id = auth.uid())
  );

CREATE POLICY "users can delete team proofs" ON proofs
  FOR DELETE USING (
    team_id IN (SELECT team_id FROM profiles WHERE id = auth.uid())
  );

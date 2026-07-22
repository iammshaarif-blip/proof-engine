-- 005: Assets
CREATE TABLE assets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  team_id UUID NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
  asset_type TEXT NOT NULL CHECK (asset_type IN ('case_study','linkedin_post','testimonial')),
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  proof_ids UUID[] NOT NULL DEFAULT '{}',
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','published','archived')),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_assets_team_id ON assets(team_id);
CREATE INDEX idx_assets_type ON assets(team_id, asset_type);

ALTER TABLE assets ENABLE ROW LEVEL SECURITY;

CREATE POLICY "users can read team assets" ON assets
  FOR SELECT USING (
    team_id IN (SELECT team_id FROM profiles WHERE id = auth.uid())
  );

CREATE POLICY "users can insert team assets" ON assets
  FOR INSERT WITH CHECK (
    team_id IN (SELECT team_id FROM profiles WHERE id = auth.uid())
  );

CREATE POLICY "users can update team assets" ON assets
  FOR UPDATE USING (
    team_id IN (SELECT team_id FROM profiles WHERE id = auth.uid())
  );

CREATE POLICY "users can delete team assets" ON assets
  FOR DELETE USING (
    team_id IN (SELECT team_id FROM profiles WHERE id = auth.uid())
  );

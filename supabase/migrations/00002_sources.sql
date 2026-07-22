-- 002: Sources
CREATE TABLE sources (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  team_id UUID NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
  source_type TEXT NOT NULL CHECK (source_type IN (
    'g2','capterra','trustpilot','google_reviews',
    'intercom','zendesk','freshdesk',
    'fathom','zoom','google_meet'
  )),
  name TEXT NOT NULL,
  config JSONB NOT NULL DEFAULT '{}',
  status TEXT NOT NULL DEFAULT 'disconnected' CHECK (status IN ('connected','disconnected','error')),
  last_sync_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(team_id, source_type)
);

ALTER TABLE sources ENABLE ROW LEVEL SECURITY;

CREATE POLICY "users can read team sources" ON sources
  FOR SELECT USING (
    team_id IN (SELECT team_id FROM profiles WHERE id = auth.uid())
  );

CREATE POLICY "users can insert team sources" ON sources
  FOR INSERT WITH CHECK (
    team_id IN (SELECT team_id FROM profiles WHERE id = auth.uid())
  );

CREATE POLICY "users can update team sources" ON sources
  FOR UPDATE USING (
    team_id IN (SELECT team_id FROM profiles WHERE id = auth.uid())
  );

CREATE POLICY "users can delete team sources" ON sources
  FOR DELETE USING (
    team_id IN (SELECT team_id FROM profiles WHERE id = auth.uid())
  );

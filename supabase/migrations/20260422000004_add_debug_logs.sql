CREATE TABLE IF NOT EXISTS debug_logs (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at timestamptz DEFAULT now(),
  payload jsonb,
  event_type text
);

ALTER TABLE debug_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Enable all for everyone" ON debug_logs FOR ALL USING (true);

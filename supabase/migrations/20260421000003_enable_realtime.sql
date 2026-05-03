-- Enable real-time for conversations and messages tables
-- This is required for the dashboard to update automatically when new messages arrive

-- Check if publication exists, if not create it
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime') THEN
    CREATE PUBLICATION supabase_realtime;
  END IF;
END $$;

-- Add tables to the publication
ALTER PUBLICATION supabase_realtime ADD TABLE conversations;
ALTER PUBLICATION supabase_realtime ADD TABLE messages;
ALTER PUBLICATION supabase_realtime ADD TABLE customers;

-- Ensure replica identity is set to FULL for all tables to get full row data in real-time events
ALTER TABLE conversations REPLICA IDENTITY FULL;
ALTER TABLE messages REPLICA IDENTITY FULL;
ALTER TABLE customers REPLICA IDENTITY FULL;

COMMENT ON TABLE conversations IS 'Enabled for real-time updates on dashboard';
COMMENT ON TABLE messages IS 'Enabled for real-time updates on dashboard';
COMMENT ON TABLE customers IS 'Enabled for real-time updates on dashboard';

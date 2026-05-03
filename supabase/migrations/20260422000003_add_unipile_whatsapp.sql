-- Add Unipile WhatsApp integration columns to businesses table
ALTER TABLE businesses
ADD COLUMN IF NOT EXISTS unipile_whatsapp_account_id text,
ADD COLUMN IF NOT EXISTS unipile_whatsapp_phone text,
ADD COLUMN IF NOT EXISTS whatsapp_provider text DEFAULT 'twilio';

-- Add index for quick lookup
CREATE INDEX IF NOT EXISTS idx_businesses_unipile_whatsapp ON businesses(unipile_whatsapp_account_id);

-- Update conversations channel constraint to include both providers
ALTER TABLE conversations
DROP CONSTRAINT IF EXISTS conversations_channel_check;

ALTER TABLE conversations
ADD CONSTRAINT conversations_channel_check
CHECK (channel IN ('web', 'whatsapp', 'instagram'));

COMMENT ON COLUMN businesses.unipile_whatsapp_account_id IS
  'Unipile account ID for WhatsApp integration (alternative to Twilio)';

COMMENT ON COLUMN businesses.whatsapp_provider IS
  'WhatsApp provider: twilio or unipile';

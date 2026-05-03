-- Add Twilio WhatsApp integration support to ConvoiQ
-- This migration adds multi-provider WhatsApp support with Twilio as the primary option

-- ══════════════════════════════════════════════════════════════════════════════
-- 1. Add WhatsApp provider and credentials to businesses table
-- ══════════════════════════════════════════════════════════════════════════════

ALTER TABLE businesses
ADD COLUMN IF NOT EXISTS whatsapp_provider text 
  CHECK (whatsapp_provider IN ('twilio', 'wasenderapi', 'whapi', 'meta')),
ADD COLUMN IF NOT EXISTS twilio_account_sid text,
ADD COLUMN IF NOT EXISTS twilio_auth_token text,
ADD COLUMN IF NOT EXISTS twilio_whatsapp_number text,
ADD COLUMN IF NOT EXISTS twilio_sandbox_mode boolean DEFAULT true;

-- Add index for webhook lookups by Twilio number
CREATE INDEX IF NOT EXISTS idx_businesses_twilio_number 
ON businesses(twilio_whatsapp_number) 
WHERE twilio_whatsapp_number IS NOT NULL;

-- ══════════════════════════════════════════════════════════════════════════════
-- 2. Add channel support to conversations table
-- ══════════════════════════════════════════════════════════════════════════════

ALTER TABLE conversations
ADD COLUMN IF NOT EXISTS channel text NOT NULL DEFAULT 'web' 
  CHECK (channel IN ('web', 'whatsapp'));

-- Add index for channel filtering
CREATE INDEX IF NOT EXISTS idx_conversations_channel 
ON conversations(business_id, channel);

-- ══════════════════════════════════════════════════════════════════════════════
-- 3. Add provider-specific message ID to messages table
-- ══════════════════════════════════════════════════════════════════════════════

ALTER TABLE messages
ADD COLUMN IF NOT EXISTS provider_message_id text;

-- Add index for message ID lookups (useful for delivery status tracking)
CREATE INDEX IF NOT EXISTS idx_messages_provider_id 
ON messages(provider_message_id) 
WHERE provider_message_id IS NOT NULL;

-- ══════════════════════════════════════════════════════════════════════════════
-- 4. Add comments for documentation
-- ══════════════════════════════════════════════════════════════════════════════

COMMENT ON COLUMN businesses.whatsapp_provider IS 
  'WhatsApp integration provider: twilio (official BSP), wasenderapi/whapi (unofficial), meta (direct)';

COMMENT ON COLUMN businesses.twilio_account_sid IS 
  'Twilio Account SID for WhatsApp API authentication';

COMMENT ON COLUMN businesses.twilio_auth_token IS 
  'Twilio Auth Token for WhatsApp API authentication (stored securely)';

COMMENT ON COLUMN businesses.twilio_whatsapp_number IS 
  'Twilio WhatsApp-enabled phone number in E.164 format (e.g., +14155238886)';

COMMENT ON COLUMN businesses.twilio_sandbox_mode IS 
  'Whether using Twilio Sandbox (true) or production WhatsApp number (false)';

COMMENT ON COLUMN conversations.channel IS 
  'Communication channel: web (website chat widget) or whatsapp';

COMMENT ON COLUMN messages.provider_message_id IS 
  'Provider-specific message identifier (e.g., Twilio MessageSid, WhatsApp message ID)';

-- ══════════════════════════════════════════════════════════════════════════════
-- 5. Create helper function to get WhatsApp connection status
-- ══════════════════════════════════════════════════════════════════════════════

CREATE OR REPLACE FUNCTION get_whatsapp_status(business_row businesses)
RETURNS text
LANGUAGE plpgsql
STABLE
AS $$
BEGIN
  IF business_row.whatsapp_provider IS NULL THEN
    RETURN 'disconnected';
  END IF;
  
  CASE business_row.whatsapp_provider
    WHEN 'twilio' THEN
      IF business_row.twilio_account_sid IS NOT NULL 
         AND business_row.twilio_auth_token IS NOT NULL 
         AND business_row.twilio_whatsapp_number IS NOT NULL THEN
        RETURN 'connected';
      ELSE
        RETURN 'incomplete';
      END IF;
    WHEN 'meta' THEN
      -- Check for Meta credentials (from previous migration)
      IF business_row.whatsapp_phone_number_id IS NOT NULL 
         AND business_row.whatsapp_access_token IS NOT NULL THEN
        RETURN 'connected';
      ELSE
        RETURN 'incomplete';
      END IF;
    ELSE
      RETURN 'disconnected';
  END CASE;
END;
$$;

COMMENT ON FUNCTION get_whatsapp_status IS 
  'Returns WhatsApp connection status: connected, disconnected, or incomplete';

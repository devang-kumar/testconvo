-- Remove Instagram Integration
-- This migration removes all Instagram-related columns and constraints

-- First, update any existing Instagram conversations to 'web' channel
UPDATE conversations 
SET channel = 'web' 
WHERE channel = 'instagram';

-- Drop Instagram-related columns from businesses table
ALTER TABLE businesses
DROP COLUMN IF EXISTS apify_api_token,
DROP COLUMN IF EXISTS instagram_email,
DROP COLUMN IF EXISTS instagram_password_encrypted,
DROP COLUMN IF EXISTS instagram_session_active,
DROP COLUMN IF EXISTS instagram_last_poll,
DROP COLUMN IF EXISTS instagram_enabled,
DROP COLUMN IF EXISTS unipile_instagram_account_id,
DROP COLUMN IF EXISTS instagram_username;

-- Drop Instagram-related columns from customers table
ALTER TABLE customers
DROP COLUMN IF EXISTS instagram_username,
DROP COLUMN IF EXISTS instagram_user_id;

-- Drop Instagram-related indexes
DROP INDEX IF EXISTS idx_customers_instagram_username;
DROP INDEX IF EXISTS idx_customers_instagram_user_id;
DROP INDEX IF EXISTS idx_businesses_unipile_instagram;

-- Update conversations channel constraint to remove instagram
ALTER TABLE conversations 
DROP CONSTRAINT IF EXISTS conversations_channel_check;

ALTER TABLE conversations
ADD CONSTRAINT conversations_channel_check 
CHECK (channel IN ('web', 'whatsapp'));

-- Drop processed Instagram messages table
DROP TABLE IF EXISTS processed_instagram_messages;

-- Drop Instagram poller function
DROP FUNCTION IF EXISTS trigger_instagram_poller();

-- Remove Instagram poller cron job
SELECT cron.unschedule('instagram-message-poller');

-- Drop cleanup function
DROP FUNCTION IF EXISTS cleanup_old_processed_messages();

-- Add comment
COMMENT ON CONSTRAINT conversations_channel_check ON conversations IS 
  'Communication channel: web (website) or whatsapp';


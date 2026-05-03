-- Restore Instagram Integration
-- This migration re-adds Instagram-related columns and constraints removed in a previous migration

-- 1. Add Instagram-related columns to businesses table
ALTER TABLE businesses
ADD COLUMN IF NOT EXISTS unipile_instagram_account_id text,
ADD COLUMN IF NOT EXISTS instagram_username text,
ADD COLUMN IF NOT EXISTS instagram_password_encrypted text,
ADD COLUMN IF NOT EXISTS instagram_enabled boolean DEFAULT false;

-- 2. Add Instagram-related columns to customers table
ALTER TABLE customers
ADD COLUMN IF NOT EXISTS instagram_username text,
ADD COLUMN IF NOT EXISTS instagram_user_id text;

-- 3. Add Instagram-related indexes and constraints
CREATE INDEX IF NOT EXISTS idx_customers_instagram_username ON customers(instagram_username);
CREATE INDEX IF NOT EXISTS idx_customers_instagram_user_id ON customers(instagram_user_id);
CREATE INDEX IF NOT EXISTS idx_businesses_unipile_instagram ON businesses(unipile_instagram_account_id);

-- Create unique constraint for Instagram users per business
CREATE UNIQUE INDEX IF NOT EXISTS customers_instagram_business_id_key 
ON customers(instagram_user_id, business_id) 
WHERE instagram_user_id IS NOT NULL AND business_id IS NOT NULL;

-- 4. Update conversations channel constraint to include instagram
ALTER TABLE conversations 
DROP CONSTRAINT IF EXISTS conversations_channel_check;

ALTER TABLE conversations
ADD CONSTRAINT conversations_channel_check 
CHECK (channel IN ('web', 'whatsapp', 'instagram'));

-- 5. Add comments for documentation
COMMENT ON COLUMN businesses.unipile_instagram_account_id IS 
  'Unipile account ID for Instagram integration';

COMMENT ON COLUMN businesses.instagram_username IS 
  'Instagram handle for the business';

COMMENT ON COLUMN conversations.channel IS 
  'Communication channel: web, whatsapp, or instagram';

COMMENT ON CONSTRAINT conversations_channel_check ON conversations IS 
  'Communication channel: web (website), whatsapp, or instagram';

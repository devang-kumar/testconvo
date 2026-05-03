-- Add Messenger support to businesses
ALTER TABLE businesses ADD COLUMN IF NOT EXISTS unipile_messenger_account_id text;
ALTER TABLE businesses ADD COLUMN IF NOT EXISTS messenger_enabled boolean DEFAULT false;

-- Add Messenger support to customers
ALTER TABLE customers ADD COLUMN IF NOT EXISTS messenger_user_id text;

-- Add messenger to channel check if exists
-- Assuming channel is just text for now based on previous sql view

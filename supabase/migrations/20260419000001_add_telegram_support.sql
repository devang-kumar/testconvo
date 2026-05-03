-- Add Telegram support to businesses table
ALTER TABLE businesses ADD COLUMN IF NOT EXISTS telegram_bot_token TEXT;
ALTER TABLE businesses ADD COLUMN IF NOT EXISTS telegram_bot_username TEXT;
ALTER TABLE businesses ADD COLUMN IF NOT EXISTS telegram_enabled BOOLEAN DEFAULT false;

-- Add Telegram username to customers
ALTER TABLE customers ADD COLUMN IF NOT EXISTS telegram_user_id TEXT;
ALTER TABLE customers ADD COLUMN IF NOT EXISTS telegram_username TEXT;
ALTER TABLE customers ADD COLUMN IF NOT EXISTS telegram_first_name TEXT;
ALTER TABLE customers ADD COLUMN IF NOT EXISTS telegram_last_name TEXT;

-- Add index for faster lookups
CREATE INDEX IF NOT EXISTS idx_customers_telegram_user_id ON customers(telegram_user_id);

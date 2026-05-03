/*
  # WhatsApp Meta Integration Schema Extensions

  ## Changes

  ### `businesses` table
  - Add `whatsapp_phone_number_id` (text, nullable)
  - Add `whatsapp_business_account_id` (text, nullable)
  - Add `whatsapp_access_token` (text, nullable)
  - Add `whatsapp_verify_token` (text, nullable)

  ### `conversations` table
  - Add `channel` (text, NOT NULL, DEFAULT 'web', CHECK IN ('web', 'whatsapp'))
*/

-- Add WhatsApp credential columns to businesses
ALTER TABLE businesses
  ADD COLUMN IF NOT EXISTS whatsapp_phone_number_id text,
  ADD COLUMN IF NOT EXISTS whatsapp_business_account_id text,
  ADD COLUMN IF NOT EXISTS whatsapp_access_token text,
  ADD COLUMN IF NOT EXISTS whatsapp_verify_token text;

-- Add channel column to conversations
ALTER TABLE conversations
  ADD COLUMN IF NOT EXISTS channel text NOT NULL DEFAULT 'web' CHECK (channel IN ('web', 'whatsapp'));

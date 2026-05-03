-- Add translation support for bilingual conversations

-- Add columns to store original and translated content
ALTER TABLE messages
ADD COLUMN IF NOT EXISTS original_language text,
ADD COLUMN IF NOT EXISTS translated_content text;

-- Add language preference to customers
ALTER TABLE customers
ADD COLUMN IF NOT EXISTS preferred_language text DEFAULT 'English';

-- Create index for language queries
CREATE INDEX IF NOT EXISTS idx_messages_original_language ON messages(original_language);

COMMENT ON COLUMN messages.original_language IS 
  'The language the message was originally written in';

COMMENT ON COLUMN messages.translated_content IS 
  'Translated version of the message for the recipient';

COMMENT ON COLUMN customers.preferred_language IS 
  'Customer preferred language for receiving messages';

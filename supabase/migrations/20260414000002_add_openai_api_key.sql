-- Add OpenAI API key support to businesses table

ALTER TABLE businesses
ADD COLUMN IF NOT EXISTS openai_api_key text;

COMMENT ON COLUMN businesses.openai_api_key IS 
  'OpenAI API key for GPT-powered responses (optional, falls back to rule-based if not set)';

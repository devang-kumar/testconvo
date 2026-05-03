-- Add OpenRouter API key column to businesses table
ALTER TABLE businesses 
ADD COLUMN IF NOT EXISTS openrouter_api_key TEXT;

-- Add comment
COMMENT ON COLUMN businesses.openrouter_api_key IS 'OpenRouter API key for AI-powered responses';

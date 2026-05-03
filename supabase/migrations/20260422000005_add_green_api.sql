ALTER TABLE businesses 
ADD COLUMN IF NOT EXISTS green_api_id_instance TEXT,
ADD COLUMN IF NOT EXISTS green_api_token TEXT;

-- We'll keep the old columns for now but we won't use them in the UI

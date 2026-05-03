-- Automatically copy Twilio credentials to new businesses
-- DISABLED: Each business should provide their own Twilio credentials

-- Create a function that does NOT auto-copy Twilio credentials
-- This ensures each business has their own isolated WhatsApp integration
CREATE OR REPLACE FUNCTION auto_setup_twilio_for_new_business()
RETURNS TRIGGER AS $$
BEGIN
  -- Do nothing - each business must configure their own Twilio account
  -- This ensures proper multi-tenant isolation
  RAISE NOTICE 'New business created: %. Please configure Twilio credentials in Settings.', NEW.name;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Drop and recreate trigger
DROP TRIGGER IF EXISTS trigger_auto_setup_twilio ON businesses;
CREATE TRIGGER trigger_auto_setup_twilio
  BEFORE INSERT ON businesses
  FOR EACH ROW
  EXECUTE FUNCTION auto_setup_twilio_for_new_business();

COMMENT ON FUNCTION auto_setup_twilio_for_new_business IS 
  'Placeholder function for new businesses. Each business must configure their own Twilio WhatsApp credentials for proper multi-tenant isolation.';

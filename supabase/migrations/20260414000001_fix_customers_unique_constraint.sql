-- Fix customers table to support WhatsApp integration
-- Add business_id and unique constraint for proper upsert operations

-- ══════════════════════════════════════════════════════════════════════════════
-- 1. Add business_id to customers table
-- ══════════════════════════════════════════════════════════════════════════════

ALTER TABLE customers
ADD COLUMN IF NOT EXISTS business_id uuid REFERENCES businesses(id) ON DELETE CASCADE;

-- ══════════════════════════════════════════════════════════════════════════════
-- 2. Create unique constraint on (phone, business_id)
-- ══════════════════════════════════════════════════════════════════════════════

-- Drop existing constraint if it exists
ALTER TABLE customers DROP CONSTRAINT IF EXISTS customers_phone_business_id_key;

-- Create unique constraint (allows same phone for different businesses)
CREATE UNIQUE INDEX IF NOT EXISTS customers_phone_business_id_key 
ON customers(phone, business_id) 
WHERE phone IS NOT NULL AND business_id IS NOT NULL;

-- ══════════════════════════════════════════════════════════════════════════════
-- 3. Create unique constraint on (business_id, customer_id) for conversations
-- ══════════════════════════════════════════════════════════════════════════════

-- Drop existing constraint if it exists
ALTER TABLE conversations DROP CONSTRAINT IF EXISTS conversations_business_customer_key;

-- Create unique constraint (one conversation per customer per business)
CREATE UNIQUE INDEX IF NOT EXISTS conversations_business_customer_key 
ON conversations(business_id, customer_id);

-- ══════════════════════════════════════════════════════════════════════════════
-- 4. Add index for better query performance
-- ══════════════════════════════════════════════════════════════════════════════

CREATE INDEX IF NOT EXISTS idx_customers_business_id ON customers(business_id);
CREATE INDEX IF NOT EXISTS idx_customers_phone ON customers(phone) WHERE phone IS NOT NULL;

-- ══════════════════════════════════════════════════════════════════════════════
-- 5. Add comments for documentation
-- ══════════════════════════════════════════════════════════════════════════════

COMMENT ON COLUMN customers.business_id IS 
  'Links customer to a specific business (same phone can be customer of multiple businesses)';

COMMENT ON INDEX customers_phone_business_id_key IS 
  'Ensures one customer record per phone number per business for WhatsApp integration';

COMMENT ON INDEX conversations_business_customer_key IS 
  'Ensures one conversation per customer per business';

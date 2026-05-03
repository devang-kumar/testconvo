/*
  # Add Sales Features to ConvoIQ

  ## Overview
  Extends ConvoIQ with AI sales assistant capabilities including products, services, and offers

  ## 1. New Tables
  
  ### `products_services`
  - `id` (uuid, primary key) - Unique identifier
  - `business_id` (uuid, foreign key) - Links to business
  - `name` (text) - Product/service name
  - `price` (numeric, nullable) - Price amount
  - `description` (text, nullable) - Description
  - `category` (text) - Category type
  - `is_active` (boolean) - Active status
  - `created_at` (timestamptz) - Creation timestamp

  ### `offers`
  - `id` (uuid, primary key) - Unique identifier
  - `business_id` (uuid, foreign key) - Links to business
  - `title` (text) - Offer title
  - `description` (text) - Offer description
  - `discount_type` (text) - Type of discount (percentage, fixed, combo)
  - `discount_value` (text) - Discount value
  - `is_active` (boolean) - Active status
  - `valid_until` (timestamptz, nullable) - Expiration date
  - `created_at` (timestamptz) - Creation timestamp

  ## 2. Schema Changes
  - Add columns to businesses table for currency, country, and business_type
  - Add address field for location information

  ## 3. Security
  - Enable RLS on new tables
  - Business owners can only manage their own products and offers

  ## 4. Important Notes
  - All monetary values stored as numeric for precision
  - Currency formatting handled in application layer
  - Offers can be time-limited or permanent
*/

-- Add new columns to businesses table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'businesses' AND column_name = 'business_type'
  ) THEN
    ALTER TABLE businesses ADD COLUMN business_type text DEFAULT 'general' NOT NULL;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'businesses' AND column_name = 'country'
  ) THEN
    ALTER TABLE businesses ADD COLUMN country text DEFAULT 'India' NOT NULL;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'businesses' AND column_name = 'currency'
  ) THEN
    ALTER TABLE businesses ADD COLUMN currency text DEFAULT 'INR' NOT NULL;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'businesses' AND column_name = 'address'
  ) THEN
    ALTER TABLE businesses ADD COLUMN address text;
  END IF;
END $$;

-- Create products_services table
CREATE TABLE IF NOT EXISTS products_services (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id uuid REFERENCES businesses(id) ON DELETE CASCADE NOT NULL,
  name text NOT NULL,
  price numeric,
  description text,
  category text DEFAULT 'general' NOT NULL,
  is_active boolean DEFAULT true NOT NULL,
  created_at timestamptz DEFAULT now() NOT NULL
);

-- Create offers table
CREATE TABLE IF NOT EXISTS offers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id uuid REFERENCES businesses(id) ON DELETE CASCADE NOT NULL,
  title text NOT NULL,
  description text NOT NULL,
  discount_type text DEFAULT 'percentage' NOT NULL,
  discount_value text NOT NULL,
  is_active boolean DEFAULT true NOT NULL,
  valid_until timestamptz,
  created_at timestamptz DEFAULT now() NOT NULL
);

-- Enable Row Level Security
ALTER TABLE products_services ENABLE ROW LEVEL SECURITY;
ALTER TABLE offers ENABLE ROW LEVEL SECURITY;

-- RLS Policies for products_services table
CREATE POLICY "Users can view own products"
  ON products_services FOR SELECT
  TO authenticated
  USING (
    business_id IN (
      SELECT id FROM businesses WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Anyone can view products by business"
  ON products_services FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Users can insert own products"
  ON products_services FOR INSERT
  TO authenticated
  WITH CHECK (
    business_id IN (
      SELECT id FROM businesses WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update own products"
  ON products_services FOR UPDATE
  TO authenticated
  USING (
    business_id IN (
      SELECT id FROM businesses WHERE user_id = auth.uid()
    )
  )
  WITH CHECK (
    business_id IN (
      SELECT id FROM businesses WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete own products"
  ON products_services FOR DELETE
  TO authenticated
  USING (
    business_id IN (
      SELECT id FROM businesses WHERE user_id = auth.uid()
    )
  );

-- RLS Policies for offers table
CREATE POLICY "Users can view own offers"
  ON offers FOR SELECT
  TO authenticated
  USING (
    business_id IN (
      SELECT id FROM businesses WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Anyone can view offers by business"
  ON offers FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Users can insert own offers"
  ON offers FOR INSERT
  TO authenticated
  WITH CHECK (
    business_id IN (
      SELECT id FROM businesses WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update own offers"
  ON offers FOR UPDATE
  TO authenticated
  USING (
    business_id IN (
      SELECT id FROM businesses WHERE user_id = auth.uid()
    )
  )
  WITH CHECK (
    business_id IN (
      SELECT id FROM businesses WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete own offers"
  ON offers FOR DELETE
  TO authenticated
  USING (
    business_id IN (
      SELECT id FROM businesses WHERE user_id = auth.uid()
    )
  );

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_products_services_business_id ON products_services(business_id);
CREATE INDEX IF NOT EXISTS idx_offers_business_id ON offers(business_id);
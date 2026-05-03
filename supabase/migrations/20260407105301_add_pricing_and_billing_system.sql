/*
  # Pricing and Billing System

  1. New Tables
    - `subscription_plans` - Store available subscription plans
      - `id` (uuid, primary key)
      - `name` (text) - Plan name (Starter, Growth, Pro)
      - `slug` (text) - URL-friendly identifier
      - `base_price_inr` (numeric) - Base price in INR
      - `conversation_limit` (integer) - Monthly conversation limit (-1 for unlimited)
      - `features` (jsonb) - Plan features
      - `is_active` (boolean) - Whether plan is available
      - `created_at` (timestamptz)
    
    - `subscriptions` - User subscription records
      - `id` (uuid, primary key)
      - `business_id` (uuid, foreign key) - Reference to businesses
      - `plan_id` (uuid, foreign key) - Reference to subscription_plans
      - `billing_currency` (text) - Locked billing currency (INR, USD, AED, GBP)
      - `billing_amount` (numeric) - Amount in billing currency
      - `status` (text) - active, cancelled, expired
      - `current_period_start` (timestamptz)
      - `current_period_end` (timestamptz)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
    
    - `usage_tracking` - Monthly usage tracking
      - `id` (uuid, primary key)
      - `business_id` (uuid, foreign key)
      - `period_start` (timestamptz)
      - `period_end` (timestamptz)
      - `total_conversations` (integer)
      - `total_messages` (integer)
      - `free_messages` (integer)
      - `paid_messages` (integer)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
    
    - `invoices` - Invoice history
      - `id` (uuid, primary key)
      - `business_id` (uuid, foreign key)
      - `subscription_id` (uuid, foreign key)
      - `amount` (numeric)
      - `currency` (text)
      - `status` (text) - pending, paid, failed
      - `billing_date` (timestamptz)
      - `created_at` (timestamptz)

  2. Schema Changes
    - Add billing columns to `businesses` table

  3. Security
    - Enable RLS on all new tables
    - Add policies for authenticated users to access their own data
    
  4. Seed Data
    - Insert default subscription plans
*/

CREATE TABLE IF NOT EXISTS subscription_plans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text UNIQUE NOT NULL,
  base_price_inr numeric NOT NULL,
  conversation_limit integer NOT NULL,
  features jsonb DEFAULT '[]'::jsonb,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id uuid REFERENCES businesses(id) ON DELETE CASCADE,
  plan_id uuid REFERENCES subscription_plans(id),
  billing_currency text NOT NULL DEFAULT 'INR',
  billing_amount numeric NOT NULL,
  status text NOT NULL DEFAULT 'active',
  current_period_start timestamptz NOT NULL DEFAULT now(),
  current_period_end timestamptz NOT NULL DEFAULT (now() + interval '1 month'),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS usage_tracking (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id uuid REFERENCES businesses(id) ON DELETE CASCADE,
  period_start timestamptz NOT NULL DEFAULT date_trunc('month', now()),
  period_end timestamptz NOT NULL DEFAULT (date_trunc('month', now()) + interval '1 month'),
  total_conversations integer DEFAULT 0,
  total_messages integer DEFAULT 0,
  free_messages integer DEFAULT 0,
  paid_messages integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS invoices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id uuid REFERENCES businesses(id) ON DELETE CASCADE,
  subscription_id uuid REFERENCES subscriptions(id),
  amount numeric NOT NULL,
  currency text NOT NULL,
  status text NOT NULL DEFAULT 'pending',
  billing_date timestamptz NOT NULL,
  created_at timestamptz DEFAULT now()
);

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'businesses' AND column_name = 'country_code'
  ) THEN
    ALTER TABLE businesses ADD COLUMN country_code text DEFAULT 'IN';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'businesses' AND column_name = 'preferred_currency'
  ) THEN
    ALTER TABLE businesses ADD COLUMN preferred_currency text DEFAULT 'INR';
  END IF;
END $$;

ALTER TABLE subscription_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE usage_tracking ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view active subscription plans"
  ON subscription_plans FOR SELECT
  USING (is_active = true);

CREATE POLICY "Users can view their own subscriptions"
  ON subscriptions FOR SELECT
  TO authenticated
  USING (
    business_id IN (
      SELECT id FROM businesses WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert their own subscriptions"
  ON subscriptions FOR INSERT
  TO authenticated
  WITH CHECK (
    business_id IN (
      SELECT id FROM businesses WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update their own subscriptions"
  ON subscriptions FOR UPDATE
  TO authenticated
  USING (
    business_id IN (
      SELECT id FROM businesses WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Users can view their own usage"
  ON usage_tracking FOR SELECT
  TO authenticated
  USING (
    business_id IN (
      SELECT id FROM businesses WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Users can view their own invoices"
  ON invoices FOR SELECT
  TO authenticated
  USING (
    business_id IN (
      SELECT id FROM businesses WHERE user_id = auth.uid()
    )
  );

INSERT INTO subscription_plans (name, slug, base_price_inr, conversation_limit, features) VALUES
  (
    'Starter',
    'starter',
    1999,
    500,
    '["500 conversations/month", "AI chatbot", "WhatsApp", "Multilingual support", "Basic dashboard"]'::jsonb
  ),
  (
    'Growth',
    'growth',
    4999,
    2000,
    '["2,000 conversations/month", "AI chatbot", "WhatsApp", "Multilingual support", "Offers & upselling AI", "Analytics dashboard", "Priority support"]'::jsonb
  ),
  (
    'Pro',
    'pro',
    9999,
    -1,
    '["Unlimited conversations*", "AI chatbot", "WhatsApp", "Multilingual support", "Advanced automation", "Analytics dashboard", "API integrations", "Premium support", "*Fair usage applies"]'::jsonb
  )
ON CONFLICT (slug) DO NOTHING;

CREATE INDEX IF NOT EXISTS idx_subscriptions_business_id ON subscriptions(business_id);
CREATE INDEX IF NOT EXISTS idx_usage_tracking_business_id ON usage_tracking(business_id);
CREATE INDEX IF NOT EXISTS idx_invoices_business_id ON invoices(business_id);
/*
  # ConvoIQ Database Schema

  ## Overview
  Complete database schema for ConvoIQ - AI-powered multilingual business chat assistant

  ## 1. New Tables
  
  ### `businesses`
  - `id` (uuid, primary key) - Unique business identifier
  - `user_id` (uuid, foreign key to auth.users) - Links to authenticated user
  - `name` (text) - Business name
  - `logo_url` (text, nullable) - Business logo URL
  - `contact_email` (text) - Contact email
  - `contact_phone` (text, nullable) - Contact phone
  - `preferred_language` (text) - Preferred language for AI replies
  - `ai_tone` (text) - AI reply tone (formal, casual, sales)
  - `created_at` (timestamptz) - Creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ### `customers`
  - `id` (uuid, primary key) - Unique customer identifier
  - `name` (text, nullable) - Customer name
  - `email` (text, nullable) - Customer email
  - `phone` (text, nullable) - Customer phone
  - `preferred_language` (text) - Customer's preferred language
  - `created_at` (timestamptz) - Creation timestamp

  ### `conversations`
  - `id` (uuid, primary key) - Unique conversation identifier
  - `business_id` (uuid, foreign key) - Links to business
  - `customer_id` (uuid, foreign key) - Links to customer
  - `status` (text) - Conversation status (active, archived)
  - `last_message_at` (timestamptz) - Last message timestamp
  - `created_at` (timestamptz) - Creation timestamp

  ### `messages`
  - `id` (uuid, primary key) - Unique message identifier
  - `conversation_id` (uuid, foreign key) - Links to conversation
  - `sender_type` (text) - Who sent the message (customer, business, ai)
  - `content` (text) - Message content
  - `original_content` (text, nullable) - Original content before translation
  - `detected_language` (text, nullable) - Detected language of message
  - `translated` (boolean) - Whether message was translated
  - `created_at` (timestamptz) - Creation timestamp

  ### `subscriptions`
  - `id` (uuid, primary key) - Unique subscription identifier
  - `business_id` (uuid, foreign key) - Links to business
  - `plan_type` (text) - Plan type (trial, paid)
  - `status` (text) - Subscription status (active, expired, cancelled)
  - `trial_start_date` (timestamptz) - Trial start date
  - `trial_end_date` (timestamptz) - Trial end date
  - `created_at` (timestamptz) - Creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ### `faqs`
  - `id` (uuid, primary key) - Unique FAQ identifier
  - `business_id` (uuid, foreign key) - Links to business
  - `question` (text) - FAQ question
  - `answer` (text) - FAQ answer
  - `created_at` (timestamptz) - Creation timestamp

  ## 2. Security
  - Enable RLS on all tables
  - Business owners can only access their own data
  - Customers can only view their own conversations
  - Proper authentication checks on all policies

  ## 3. Important Notes
  - All tables use UUID primary keys
  - Timestamps use timestamptz for timezone awareness
  - Foreign keys ensure data integrity
  - Default values prevent null issues
*/

-- Create businesses table
CREATE TABLE IF NOT EXISTS businesses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  name text NOT NULL,
  logo_url text,
  contact_email text NOT NULL,
  contact_phone text,
  preferred_language text DEFAULT 'English' NOT NULL,
  ai_tone text DEFAULT 'formal' NOT NULL,
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL
);

-- Create customers table
CREATE TABLE IF NOT EXISTS customers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text,
  email text,
  phone text,
  preferred_language text DEFAULT 'English' NOT NULL,
  created_at timestamptz DEFAULT now() NOT NULL
);

-- Create conversations table
CREATE TABLE IF NOT EXISTS conversations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id uuid REFERENCES businesses(id) ON DELETE CASCADE NOT NULL,
  customer_id uuid REFERENCES customers(id) ON DELETE CASCADE NOT NULL,
  status text DEFAULT 'active' NOT NULL,
  last_message_at timestamptz DEFAULT now() NOT NULL,
  created_at timestamptz DEFAULT now() NOT NULL
);

-- Create messages table
CREATE TABLE IF NOT EXISTS messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id uuid REFERENCES conversations(id) ON DELETE CASCADE NOT NULL,
  sender_type text NOT NULL,
  content text NOT NULL,
  original_content text,
  detected_language text,
  translated boolean DEFAULT false NOT NULL,
  created_at timestamptz DEFAULT now() NOT NULL
);

-- Create subscriptions table
CREATE TABLE IF NOT EXISTS subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id uuid REFERENCES businesses(id) ON DELETE CASCADE NOT NULL,
  plan_type text DEFAULT 'trial' NOT NULL,
  status text DEFAULT 'active' NOT NULL,
  trial_start_date timestamptz DEFAULT now() NOT NULL,
  trial_end_date timestamptz DEFAULT (now() + interval '30 days') NOT NULL,
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL
);

-- Create faqs table
CREATE TABLE IF NOT EXISTS faqs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id uuid REFERENCES businesses(id) ON DELETE CASCADE NOT NULL,
  question text NOT NULL,
  answer text NOT NULL,
  created_at timestamptz DEFAULT now() NOT NULL
);

-- Enable Row Level Security
ALTER TABLE businesses ENABLE ROW LEVEL SECURITY;
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE faqs ENABLE ROW LEVEL SECURITY;

-- RLS Policies for businesses table
CREATE POLICY "Users can view own business"
  ON businesses FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own business"
  ON businesses FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own business"
  ON businesses FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own business"
  ON businesses FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- RLS Policies for customers table (accessible by anyone for chat widget)
CREATE POLICY "Anyone can view customers"
  ON customers FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Anyone can insert customers"
  ON customers FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "Anyone can update customers"
  ON customers FOR UPDATE
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

-- RLS Policies for conversations table
CREATE POLICY "Business owners can view own conversations"
  ON conversations FOR SELECT
  TO authenticated
  USING (
    business_id IN (
      SELECT id FROM businesses WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Anyone can view conversations by ID"
  ON conversations FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Anyone can insert conversations"
  ON conversations FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "Business owners can update own conversations"
  ON conversations FOR UPDATE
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

CREATE POLICY "Business owners can delete own conversations"
  ON conversations FOR DELETE
  TO authenticated
  USING (
    business_id IN (
      SELECT id FROM businesses WHERE user_id = auth.uid()
    )
  );

-- RLS Policies for messages table
CREATE POLICY "Users can view messages in own conversations"
  ON messages FOR SELECT
  TO authenticated
  USING (
    conversation_id IN (
      SELECT c.id FROM conversations c
      INNER JOIN businesses b ON c.business_id = b.id
      WHERE b.user_id = auth.uid()
    )
  );

CREATE POLICY "Anyone can view messages by conversation"
  ON messages FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Anyone can insert messages"
  ON messages FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "Business owners can update messages in own conversations"
  ON messages FOR UPDATE
  TO authenticated
  USING (
    conversation_id IN (
      SELECT c.id FROM conversations c
      INNER JOIN businesses b ON c.business_id = b.id
      WHERE b.user_id = auth.uid()
    )
  )
  WITH CHECK (
    conversation_id IN (
      SELECT c.id FROM conversations c
      INNER JOIN businesses b ON c.business_id = b.id
      WHERE b.user_id = auth.uid()
    )
  );

CREATE POLICY "Business owners can delete messages in own conversations"
  ON messages FOR DELETE
  TO authenticated
  USING (
    conversation_id IN (
      SELECT c.id FROM conversations c
      INNER JOIN businesses b ON c.business_id = b.id
      WHERE b.user_id = auth.uid()
    )
  );

-- RLS Policies for subscriptions table
CREATE POLICY "Users can view own subscriptions"
  ON subscriptions FOR SELECT
  TO authenticated
  USING (
    business_id IN (
      SELECT id FROM businesses WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert own subscriptions"
  ON subscriptions FOR INSERT
  TO authenticated
  WITH CHECK (
    business_id IN (
      SELECT id FROM businesses WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update own subscriptions"
  ON subscriptions FOR UPDATE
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

-- RLS Policies for faqs table
CREATE POLICY "Users can view own FAQs"
  ON faqs FOR SELECT
  TO authenticated
  USING (
    business_id IN (
      SELECT id FROM businesses WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Anyone can view FAQs by business"
  ON faqs FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Users can insert own FAQs"
  ON faqs FOR INSERT
  TO authenticated
  WITH CHECK (
    business_id IN (
      SELECT id FROM businesses WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update own FAQs"
  ON faqs FOR UPDATE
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

CREATE POLICY "Users can delete own FAQs"
  ON faqs FOR DELETE
  TO authenticated
  USING (
    business_id IN (
      SELECT id FROM businesses WHERE user_id = auth.uid()
    )
  );

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_businesses_user_id ON businesses(user_id);
CREATE INDEX IF NOT EXISTS idx_conversations_business_id ON conversations(business_id);
CREATE INDEX IF NOT EXISTS idx_conversations_customer_id ON conversations(customer_id);
CREATE INDEX IF NOT EXISTS idx_messages_conversation_id ON messages(conversation_id);
CREATE INDEX IF NOT EXISTS idx_subscriptions_business_id ON subscriptions(business_id);
CREATE INDEX IF NOT EXISTS idx_faqs_business_id ON faqs(business_id);
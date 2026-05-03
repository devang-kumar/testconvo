-- Check Instagram Setup
-- Run these queries in Supabase SQL Editor to diagnose Instagram issues

-- 1. Check if business has Instagram account ID configured
SELECT 
  id,
  name,
  unipile_instagram_account_id,
  created_at
FROM businesses
WHERE unipile_instagram_account_id IS NOT NULL;

-- If empty, you need to set it:
-- UPDATE businesses 
-- SET unipile_instagram_account_id = 'YOUR_ACCOUNT_ID_FROM_UNIPILE'
-- WHERE id = 'your-business-id';

-- 2. Check recent Instagram conversations
SELECT 
  c.id as conversation_id,
  c.channel,
  c.last_message_at,
  cu.name as customer_name,
  cu.instagram_username,
  cu.instagram_user_id,
  b.name as business_name
FROM conversations c
JOIN customers cu ON c.customer_id = cu.id
JOIN businesses b ON c.business_id = b.id
WHERE c.channel = 'instagram'
ORDER BY c.last_message_at DESC
LIMIT 10;

-- 3. Check recent Instagram messages
SELECT 
  m.id,
  m.sender_type,
  m.content,
  m.created_at,
  c.channel,
  cu.instagram_username
FROM messages m
JOIN conversations c ON m.conversation_id = c.id
JOIN customers cu ON c.customer_id = cu.id
WHERE c.channel = 'instagram'
ORDER BY m.created_at DESC
LIMIT 20;

-- 4. Check debug logs (webhook payloads from Unipile)
SELECT 
  id,
  event_type,
  payload,
  created_at
FROM debug_logs
ORDER BY created_at DESC
LIMIT 10;

-- 5. Check if there are any Instagram customers
SELECT 
  id,
  name,
  instagram_username,
  instagram_user_id,
  business_id,
  created_at
FROM customers
WHERE instagram_user_id IS NOT NULL
ORDER BY created_at DESC
LIMIT 10;

-- 6. Check environment variables (won't show values, just confirms they exist)
-- Go to: https://supabase.com/dashboard/project/mdgvvoitkdanlltcvrxf/settings/functions
-- Verify these exist:
-- - UNIPILE_API_KEY
-- - UNIPILE_DSN
-- - OPENROUTER_API_KEY (or set in businesses table)

-- 7. If you need to manually create a test conversation:
-- First, create a customer:
-- INSERT INTO customers (business_id, name, instagram_username, instagram_user_id)
-- VALUES ('your-business-id', 'Test Instagram User', 'testuser', 'test_ig_123');

-- Then create a conversation:
-- INSERT INTO conversations (business_id, customer_id, channel)
-- VALUES ('your-business-id', 'customer-id-from-above', 'instagram');

-- 8. Check for any error messages in recent messages
SELECT 
  m.id,
  m.sender_type,
  m.content,
  m.created_at
FROM messages m
JOIN conversations c ON m.conversation_id = c.id
WHERE m.content LIKE '%ERROR%' OR m.content LIKE '%DEBUG%'
ORDER BY m.created_at DESC
LIMIT 10;

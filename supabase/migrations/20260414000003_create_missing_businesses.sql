-- Create business records for users who don't have one
-- This handles cases where users were created but business setup failed

-- First, ensure there's a unique constraint on user_id
ALTER TABLE businesses DROP CONSTRAINT IF EXISTS businesses_user_id_unique;
ALTER TABLE businesses ADD CONSTRAINT businesses_user_id_unique UNIQUE (user_id);

-- Create businesses for users without one
INSERT INTO businesses (user_id, name, contact_email, preferred_language, ai_tone, business_type, country, currency)
SELECT 
  au.id as user_id,
  COALESCE(au.email, 'My Business') as name,
  au.email as contact_email,
  'English' as preferred_language,
  'formal' as ai_tone,
  'Other' as business_type,
  'India' as country,
  'INR' as currency
FROM auth.users au
LEFT JOIN businesses b ON b.user_id = au.id
WHERE b.id IS NULL
ON CONFLICT (user_id) DO NOTHING;

-- Create subscriptions for businesses without one
INSERT INTO subscriptions (business_id, plan_type, status, trial_start_date, trial_end_date)
SELECT 
  b.id as business_id,
  'trial' as plan_type,
  'active' as status,
  NOW() as trial_start_date,
  NOW() + INTERVAL '30 days' as trial_end_date
FROM businesses b
LEFT JOIN subscriptions s ON s.business_id = b.id
WHERE s.id IS NULL;

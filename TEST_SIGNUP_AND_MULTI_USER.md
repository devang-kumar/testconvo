# 🧪 Test Guide: Signup & Multi-User API Keys

## Quick Test: Verify Signup Works

### Test 1: Basic Signup (5 minutes)

1. **Start the app:**
   ```bash
   npm run dev
   ```

2. **Go to signup page:**
   - Open http://localhost:5173
   - Click "Sign up"

3. **Fill in the form:**
   - Email: `test1@example.com`
   - Password: `password123`
   - Business Name: `Test Restaurant`
   - Business Contact Email: `contact@testrestaurant.com`
   - Preferred Language: `English`
   - AI Tone: `Casual`

4. **Click "Create Account & Start Free Trial"**

5. **Expected Result:**
   - ✅ No errors shown
   - ✅ Redirects to dashboard
   - ✅ Shows business setup form OR dashboard
   - ✅ User is logged in

6. **Verify in Database:**
   ```sql
   -- Check user was created
   SELECT email FROM auth.users WHERE email = 'test1@example.com';
   
   -- Check business was created
   SELECT name, contact_email FROM businesses 
   WHERE contact_email = 'contact@testrestaurant.com';
   
   -- Check subscription was created
   SELECT plan_type, status FROM subscriptions 
   WHERE business_id IN (
     SELECT id FROM businesses 
     WHERE contact_email = 'contact@testrestaurant.com'
   );
   ```

---

## Test 2: Multi-User API Keys (15 minutes)

### Setup: Create Two Users

#### User A: Restaurant Owner
1. **Signup:**
   - Email: `restaurant@example.com`
   - Password: `password123`
   - Business: `Pizza Palace`

2. **Configure API Keys:**
   - Go to Settings
   - OpenRouter API Key: `sk-or-v1-AAAA-test-key-1`
   - Save

3. **Note the Business ID:**
   - Open browser console
   - Run: `localStorage.getItem('supabase.auth.token')`
   - Or check database:
     ```sql
     SELECT id FROM businesses WHERE name = 'Pizza Palace';
     ```

#### User B: Salon Owner
1. **Logout User A**
2. **Signup:**
   - Email: `salon@example.com`
   - Password: `password123`
   - Business: `Beauty Salon`

3. **Configure API Keys:**
   - Go to Settings
   - OpenRouter API Key: `sk-or-v1-BBBB-test-key-2`
   - Save

4. **Note the Business ID**

### Verify Isolation

#### Test 1: Data Isolation
```sql
-- Login as User A, run this query
SELECT * FROM businesses;
-- Should ONLY see "Pizza Palace"

-- Login as User B, run this query
SELECT * FROM businesses;
-- Should ONLY see "Beauty Salon"
```

#### Test 2: API Key Isolation
```sql
-- Check both users have different keys
SELECT 
  name,
  LEFT(openrouter_api_key, 20) as api_key_preview
FROM businesses
WHERE name IN ('Pizza Palace', 'Beauty Salon');

-- Should show:
-- Pizza Palace  | sk-or-v1-AAAA-test-
-- Beauty Salon  | sk-or-v1-BBBB-test-
```

#### Test 3: Conversation Isolation
1. **As User A:**
   - Go to Conversations
   - Note the conversations (if any)

2. **Logout and login as User B:**
   - Go to Conversations
   - Should see DIFFERENT conversations
   - Should NOT see User A's conversations

#### Test 4: Settings Isolation
1. **As User A:**
   - Go to Settings
   - Note the OpenRouter key ends with `...AAAA-test-`

2. **Logout and login as User B:**
   - Go to Settings
   - Should see key ending with `...BBBB-test-`
   - Should NOT see User A's key

---

## Test 3: AI Response Uses Correct Key (Advanced)

### Setup
You need actual OpenRouter API keys for this test.

### Steps

1. **User A Setup:**
   - Login as `restaurant@example.com`
   - Go to Settings
   - Add REAL OpenRouter key: `sk-or-v1-YOUR-KEY-A`
   - Configure Twilio (optional)

2. **User B Setup:**
   - Login as `salon@example.com`
   - Go to Settings
   - Add DIFFERENT OpenRouter key: `sk-or-v1-YOUR-KEY-B`
   - Configure Twilio (optional)

3. **Send Test Messages:**
   - Send WhatsApp message to User A's number
   - Check OpenRouter dashboard for User A's key
   - Should see API call logged

   - Send WhatsApp message to User B's number
   - Check OpenRouter dashboard for User B's key
   - Should see API call logged

4. **Verify:**
   - ✅ User A's messages use User A's key
   - ✅ User B's messages use User B's key
   - ✅ Each user's usage is tracked separately

---

## Test 4: Error Handling

### Test Invalid Signup
1. **Try signup with existing email:**
   - Email: `restaurant@example.com` (already exists)
   - Should show error: "User already registered"

2. **Try signup with weak password:**
   - Password: `123` (too short)
   - Should show error about password length

3. **Try signup with missing fields:**
   - Leave business name empty
   - Should show validation error

### Test Invalid API Keys
1. **Login to dashboard**
2. **Go to Settings**
3. **Enter invalid OpenRouter key:**
   - Key: `invalid-key-123`
   - Save
4. **Send test message**
5. **Should:**
   - ✅ Show error in Edge Function logs
   - ✅ Fall back to rule-based responses
   - ✅ Not crash the system

---

## Test 5: Database Integrity

### Check RLS Policies
```sql
-- This should return policies for businesses table
SELECT * FROM pg_policies WHERE tablename = 'businesses';

-- Should see policies like:
-- - Users can view own business
-- - Users can insert own business
-- - Users can update own business
-- - Users can delete own business
```

### Check Foreign Keys
```sql
-- All businesses should have valid user_id
SELECT b.id, b.name, u.email
FROM businesses b
LEFT JOIN auth.users u ON b.user_id = u.id
WHERE u.id IS NULL;

-- Should return 0 rows (no orphaned businesses)
```

### Check Subscriptions
```sql
-- All businesses should have a subscription
SELECT b.name, s.plan_type, s.status
FROM businesses b
LEFT JOIN subscriptions s ON b.id = s.business_id;

-- All should have a subscription
```

---

## 🐛 Common Issues & Solutions

### Issue: "Signup button does nothing"
**Check:**
1. Open browser console (F12)
2. Look for errors
3. Check network tab for failed requests

**Solution:**
- Verify Supabase URL and keys in `.env`
- Check Supabase project is running
- Verify RLS policies are enabled

### Issue: "Business not created after signup"
**Check:**
```sql
-- Check if user exists but no business
SELECT u.email, b.name
FROM auth.users u
LEFT JOIN businesses b ON u.id = b.user_id
WHERE u.email = 'your-test-email@example.com';
```

**Solution:**
- Check RLS policies allow INSERT
- Verify user_id is being passed correctly
- Check Edge Function logs

### Issue: "Can see other user's data"
**This is CRITICAL - RLS is broken!**

**Check:**
```sql
-- Verify RLS is enabled
SELECT tablename, rowsecurity 
FROM pg_tables 
WHERE schemaname = 'public' 
AND tablename = 'businesses';

-- rowsecurity should be TRUE
```

**Solution:**
```sql
-- Re-enable RLS
ALTER TABLE businesses ENABLE ROW LEVEL SECURITY;

-- Verify policies exist
SELECT * FROM pg_policies WHERE tablename = 'businesses';
```

### Issue: "API key not saving"
**Check:**
1. Browser console for errors
2. Network tab for failed requests
3. Supabase logs

**Solution:**
- Verify RLS policy allows UPDATE
- Check user is authenticated
- Verify business_id is correct

---

## ✅ Success Criteria

### Signup Works
- [ ] Can create new account
- [ ] Business record created
- [ ] Subscription created
- [ ] Redirects to dashboard
- [ ] No errors in console

### Multi-User Isolation
- [ ] Each user sees only their data
- [ ] Each user has own API keys
- [ ] Cannot see other user's conversations
- [ ] Cannot see other user's settings

### API Keys Work
- [ ] Can save OpenRouter key
- [ ] Can save Twilio credentials
- [ ] Can save Meta credentials
- [ ] Keys are used correctly
- [ ] Usage tracked per user

### Security
- [ ] RLS policies enabled
- [ ] Cannot bypass RLS
- [ ] API keys not exposed
- [ ] Proper authentication required

---

## 📊 Performance Test

### Load Test: Multiple Users
```bash
# Create 10 test users
for i in {1..10}; do
  curl -X POST http://localhost:5173/api/signup \
    -H "Content-Type: application/json" \
    -d "{
      \"email\": \"user$i@example.com\",
      \"password\": \"password123\",
      \"businessName\": \"Business $i\",
      \"contactEmail\": \"contact$i@example.com\"
    }"
done
```

### Verify All Created
```sql
SELECT COUNT(*) FROM businesses;
-- Should show 10 businesses

SELECT COUNT(*) FROM subscriptions;
-- Should show 10 subscriptions
```

---

## 🎉 Test Complete!

If all tests pass:
- ✅ Signup is working
- ✅ Multi-user isolation is working
- ✅ API keys are per-user
- ✅ Security is robust
- ✅ Ready for production

---

**Test Duration:** 20-30 minutes
**Difficulty:** Easy to Medium
**Required:** Local development environment

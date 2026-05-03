# 🔍 WhatsApp Chatbot Debugging Guide

## Quick Diagnosis Checklist

### 1. Check Twilio Configuration ✅
```sql
-- Run this query in Supabase SQL Editor
SELECT 
  name,
  whatsapp_provider,
  twilio_whatsapp_number,
  LEFT(twilio_account_sid, 10) as sid_preview,
  CASE WHEN twilio_auth_token IS NOT NULL THEN 'SET' ELSE 'NOT SET' END as token_status,
  CASE WHEN openrouter_api_key IS NOT NULL THEN 'SET' ELSE 'NOT SET' END as ai_key_status
FROM businesses
WHERE user_id = auth.uid();
```

**Expected Result:**
- `whatsapp_provider`: `twilio`
- `twilio_whatsapp_number`: Your WhatsApp number (e.g., `+14155238886`)
- `sid_preview`: Should show `AC...`
- `token_status`: `SET`
- `ai_key_status`: `SET`

**If any are missing:**
1. Go to Dashboard → Settings
2. Configure Twilio WhatsApp Integration
3. Save credentials

---

### 2. Check Webhook URL ✅

**Your Webhook URL:**
```
https://YOUR_PROJECT_REF.supabase.co/functions/v1/twilio-whatsapp-webhook
```

**How to find YOUR_PROJECT_REF:**
1. Go to Supabase Dashboard
2. Project Settings → API
3. Project URL: `https://YOUR_PROJECT_REF.supabase.co`

**Configure in Twilio:**
1. Go to Twilio Console
2. Messaging → Settings → WhatsApp Sandbox Settings
3. Set "WHEN A MESSAGE COMES IN" to your webhook URL
4. Method: `POST`
5. Save

---

### 3. Test Edge Function Deployment ✅

```bash
# Check if function is deployed
npx supabase functions list

# Should show:
# - twilio-whatsapp-webhook
# - ai-chat-response
# - translate-message

# If not deployed, deploy them:
npx supabase functions deploy twilio-whatsapp-webhook
npx supabase functions deploy ai-chat-response
npx supabase functions deploy translate-message
```

---

### 4. Check Edge Function Logs 🔍

```bash
# Watch logs in real-time
npx supabase functions logs twilio-whatsapp-webhook --follow

# Or check in Supabase Dashboard:
# Edge Functions → twilio-whatsapp-webhook → Logs
```

**What to look for:**
- `[twilio-webhook] Message from +1234567890 to +14155238886: Hello`
- `[twilio-webhook] Business: Your Business Name`
- `[twilio-webhook] Detected language: English`
- `[twilio-webhook] AI response received: ...`

**Common Errors:**
- `Business not found for +14155238886` → Twilio number not configured
- `Customer insert failed` → Database permission issue
- `AI error` → OpenRouter API key missing or invalid

---

### 5. Test Message Flow 📱

#### Step 1: Send Test Message
1. Open WhatsApp
2. Send message to your Twilio number
3. Example: "Hello"

#### Step 2: Check Logs
```bash
npx supabase functions logs twilio-whatsapp-webhook --follow
```

#### Step 3: Check Database
```sql
-- Check if customer was created
SELECT * FROM customers 
WHERE phone = '+1234567890'  -- Your phone number
ORDER BY created_at DESC 
LIMIT 1;

-- Check if conversation was created
SELECT c.*, cu.phone 
FROM conversations c
JOIN customers cu ON c.customer_id = cu.id
WHERE cu.phone = '+1234567890'
ORDER BY c.created_at DESC 
LIMIT 1;

-- Check if messages were stored
SELECT m.*, c.id as conversation_id
FROM messages m
JOIN conversations c ON m.conversation_id = c.id
JOIN customers cu ON c.customer_id = cu.id
WHERE cu.phone = '+1234567890'
ORDER BY m.created_at DESC 
LIMIT 5;
```

---

## Common Issues & Solutions

### Issue 1: "Business not found"

**Symptoms:**
- Logs show: `Business not found for +14155238886`
- No response received

**Cause:**
- Twilio WhatsApp number not configured in database
- Wrong number format

**Solution:**
```sql
-- Check what's in database
SELECT twilio_whatsapp_number FROM businesses;

-- Should match EXACTLY what Twilio sends
-- Format: +14155238886 (with country code, no spaces)
```

**Fix:**
1. Go to Settings
2. Twilio WhatsApp Integration
3. Enter number with country code: `+14155238886`
4. Save

---

### Issue 2: "AI not responding"

**Symptoms:**
- Message received but no reply
- Logs show: `AI error` or `AI returned empty response`

**Cause:**
- OpenRouter API key missing
- API key invalid
- No credits in OpenRouter account

**Solution:**
```sql
-- Check if API key is set
SELECT 
  name,
  CASE WHEN openrouter_api_key IS NOT NULL THEN 'SET' ELSE 'NOT SET' END as api_key_status
FROM businesses
WHERE user_id = auth.uid();
```

**Fix:**
1. Go to https://openrouter.ai/keys
2. Create/copy API key
3. Go to Dashboard → Settings
4. Paste OpenRouter API Key
5. Click "Save Key"
6. Add credits to OpenRouter account ($5 minimum)

---

### Issue 3: "Webhook not receiving messages"

**Symptoms:**
- Send WhatsApp message
- Nothing happens
- No logs in Edge Function

**Cause:**
- Webhook URL not configured in Twilio
- Webhook URL incorrect
- Edge Function not deployed

**Solution:**

**Step 1: Verify Edge Function is deployed**
```bash
npx supabase functions list
# Should show twilio-whatsapp-webhook
```

**Step 2: Get correct webhook URL**
```
https://YOUR_PROJECT_REF.supabase.co/functions/v1/twilio-whatsapp-webhook
```

**Step 3: Configure in Twilio**
1. Twilio Console → Messaging → Settings
2. WhatsApp Sandbox Settings
3. "WHEN A MESSAGE COMES IN": Paste webhook URL
4. Method: POST
5. Save

**Step 4: Test**
```bash
# Send test message from Twilio Console
# Or send WhatsApp message
# Watch logs:
npx supabase functions logs twilio-whatsapp-webhook --follow
```

---

### Issue 4: "Customer/Conversation not created"

**Symptoms:**
- Logs show message received
- But no data in database
- Error: `Customer insert failed` or `Conversation insert failed`

**Cause:**
- RLS policies blocking insert
- Missing business_id column
- Database permissions

**Solution:**

**Check RLS Policies:**
```sql
-- Check if RLS allows inserts
SELECT * FROM pg_policies 
WHERE tablename IN ('customers', 'conversations');
```

**Check if business_id exists:**
```sql
-- Should return business_id column
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'customers' 
AND column_name = 'business_id';
```

**If business_id missing, run migration:**
```bash
npx supabase db push
```

---

### Issue 5: "Rate limiting / Too many requests"

**Symptoms:**
- First message works
- Subsequent messages fail
- Error: `429 Too Many Requests`

**Cause:**
- Supabase Edge Functions have rate limits
- Too many requests in short time

**Solution:**
- Wait 1-2 minutes between test messages
- For production, rate limits are higher
- Consider implementing message queue for high volume

---

### Issue 6: "Message sent but not visible in dashboard"

**Symptoms:**
- WhatsApp reply received
- But conversation not showing in dashboard

**Cause:**
- Frontend not refreshing
- Real-time subscription not working
- Wrong business_id filter

**Solution:**

**Check if data exists:**
```sql
-- Check conversations for your business
SELECT c.*, cu.phone, cu.name
FROM conversations c
JOIN customers cu ON c.customer_id = cu.id
WHERE c.business_id IN (
  SELECT id FROM businesses WHERE user_id = auth.uid()
)
ORDER BY c.last_message_at DESC;
```

**If data exists but not showing:**
1. Refresh dashboard (F5)
2. Check browser console for errors
3. Verify you're logged in as correct user

---

## Testing Workflow

### Complete Test Procedure

#### 1. Setup (One-time)
```bash
# Deploy Edge Functions
npx supabase functions deploy twilio-whatsapp-webhook
npx supabase functions deploy ai-chat-response
npx supabase functions deploy translate-message

# Set secrets
npx supabase secrets set OPENROUTER_API_KEY=your-key
```

#### 2. Configure (In Dashboard)
1. Login to dashboard
2. Go to Settings
3. Configure Twilio:
   - Account SID: `ACxxxxx`
   - Auth Token: `your-token`
   - WhatsApp Number: `+14155238886`
4. Configure OpenRouter:
   - API Key: `sk-or-v1-xxxxx`
5. Save all

#### 3. Configure Twilio Webhook
1. Twilio Console → Messaging → Settings
2. WhatsApp Sandbox Settings
3. Webhook URL: `https://YOUR_PROJECT.supabase.co/functions/v1/twilio-whatsapp-webhook`
4. Method: POST
5. Save

#### 4. Test Message Flow
```bash
# Terminal 1: Watch logs
npx supabase functions logs twilio-whatsapp-webhook --follow

# Terminal 2: Watch AI logs
npx supabase functions logs ai-chat-response --follow

# Send WhatsApp message: "Hello"
```

#### 5. Verify Results
```sql
-- Check customer created
SELECT * FROM customers ORDER BY created_at DESC LIMIT 1;

-- Check conversation created
SELECT * FROM conversations ORDER BY created_at DESC LIMIT 1;

-- Check messages stored
SELECT * FROM messages ORDER BY created_at DESC LIMIT 5;
```

#### 6. Check Dashboard
1. Go to Dashboard → Conversations
2. Should see new conversation
3. Should see customer message
4. Should see AI reply

---

## Debug Commands

### Check Everything
```sql
-- Complete system check
SELECT 
  'Business Config' as check_type,
  b.name,
  b.whatsapp_provider,
  b.twilio_whatsapp_number,
  CASE WHEN b.twilio_account_sid IS NOT NULL THEN 'SET' ELSE 'MISSING' END as twilio_sid,
  CASE WHEN b.twilio_auth_token IS NOT NULL THEN 'SET' ELSE 'MISSING' END as twilio_token,
  CASE WHEN b.openrouter_api_key IS NOT NULL THEN 'SET' ELSE 'MISSING' END as ai_key
FROM businesses b
WHERE b.user_id = auth.uid()

UNION ALL

SELECT 
  'Customers' as check_type,
  COUNT(*)::text as name,
  NULL, NULL, NULL, NULL, NULL
FROM customers c
WHERE c.business_id IN (SELECT id FROM businesses WHERE user_id = auth.uid())

UNION ALL

SELECT 
  'Conversations' as check_type,
  COUNT(*)::text as name,
  NULL, NULL, NULL, NULL, NULL
FROM conversations c
WHERE c.business_id IN (SELECT id FROM businesses WHERE user_id = auth.uid())

UNION ALL

SELECT 
  'Messages' as check_type,
  COUNT(*)::text as name,
  NULL, NULL, NULL, NULL, NULL
FROM messages m
WHERE m.conversation_id IN (
  SELECT id FROM conversations 
  WHERE business_id IN (SELECT id FROM businesses WHERE user_id = auth.uid())
);
```

### Test Webhook Manually
```bash
# Send test POST request
curl -X POST https://YOUR_PROJECT.supabase.co/functions/v1/twilio-whatsapp-webhook \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "MessageSid=SM123&From=whatsapp:+1234567890&To=whatsapp:+14155238886&Body=Hello"
```

---

## Success Criteria

✅ **Everything Working:**
- [ ] Twilio credentials configured
- [ ] OpenRouter API key configured
- [ ] Webhook URL set in Twilio
- [ ] Edge Functions deployed
- [ ] Send WhatsApp message
- [ ] Receive AI reply within 5 seconds
- [ ] Conversation visible in dashboard
- [ ] Messages stored in database
- [ ] No errors in logs

---

## Still Not Working?

### Collect Debug Info
```bash
# 1. Check Edge Function logs
npx supabase functions logs twilio-whatsapp-webhook --limit 50

# 2. Check database
npx supabase db query "
  SELECT * FROM businesses WHERE user_id = auth.uid();
  SELECT * FROM customers ORDER BY created_at DESC LIMIT 5;
  SELECT * FROM conversations ORDER BY created_at DESC LIMIT 5;
  SELECT * FROM messages ORDER BY created_at DESC LIMIT 10;
"

# 3. Test webhook directly
curl -X POST https://YOUR_PROJECT.supabase.co/functions/v1/twilio-whatsapp-webhook \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "MessageSid=TEST&From=whatsapp:+1234567890&To=whatsapp:YOUR_TWILIO_NUMBER&Body=Test"
```

### Share This Info:
1. Edge Function logs (last 20 lines)
2. Database query results
3. Twilio webhook configuration screenshot
4. Error messages from browser console

---

**Last Updated:** April 22, 2026
**Status:** Comprehensive Debugging Guide

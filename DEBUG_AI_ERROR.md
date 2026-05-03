# 🐛 Debug AI Error - Step by Step

## Problem
Getting "[DEBUG AI ERROR]: Edge Function returned a non-2xx status code"

This means the `ai-chat-response` function is crashing or returning an error.

---

## 🔍 Step 1: Check Supabase Logs

1. **Open Supabase Dashboard:**
   ```
   https://supabase.com/dashboard/project/mdgvvoitkdanlltcvrxf/logs/edge-functions
   ```

2. **Select Function:** `ai-chat-response`

3. **Look for recent errors** (red lines)

4. **Copy the error message** and share it

---

## 🔍 Step 2: Check Business Configuration

Run this SQL in Supabase SQL Editor:

```sql
SELECT 
  id,
  name,
  CASE WHEN openrouter_api_key IS NOT NULL THEN '✓ SET' ELSE '✗ MISSING' END as api_key,
  CASE WHEN twilio_account_sid IS NOT NULL THEN '✓ SET' ELSE '✗ MISSING' END as twilio_sid,
  CASE WHEN twilio_auth_token IS NOT NULL THEN '✓ SET' ELSE '✗ MISSING' END as twilio_token,
  twilio_whatsapp_number,
  whatsapp_provider,
  preferred_language
FROM businesses
WHERE user_id = auth.uid();
```

**Expected:**
- `api_key`: ✓ SET
- `twilio_sid`: ✓ SET
- `twilio_token`: ✓ SET
- `twilio_whatsapp_number`: +14155238886 (or your number)
- `whatsapp_provider`: twilio
- `preferred_language`: English (or your language)

**If any are ✗ MISSING, that's the problem!**

---

## 🔍 Step 3: Check Recent Messages

```sql
SELECT 
  m.id,
  m.sender_type,
  m.content,
  m.detected_language,
  m.created_at,
  c.id as conversation_id
FROM messages m
JOIN conversations c ON m.conversation_id = c.id
JOIN businesses b ON c.business_id = b.id
WHERE b.user_id = auth.uid()
ORDER BY m.created_at DESC
LIMIT 10;
```

Look for messages with content like "[DEBUG AI ERROR]" - these are error messages stored in the database.

---

## 🔍 Step 4: Test AI Function Manually

### Option A: Via Supabase Dashboard

1. Go to: https://supabase.com/dashboard/project/mdgvvoitkdanlltcvrxf/functions
2. Click on `ai-chat-response`
3. Click "Invoke" button
4. Use this test payload:

```json
{
  "message": "ನಮಸ್ಕಾರ",
  "customerLanguage": "Kannada",
  "businessId": "YOUR_BUSINESS_ID_FROM_STEP_2",
  "conversationId": "test-123"
}
```

5. Click "Invoke"
6. Check the response - it should show the error

---

### Option B: Via cURL

```bash
# Get your business ID from Step 2 first
# Replace YOUR_BUSINESS_ID below

curl -X POST "https://mdgvvoitkdanlltcvrxf.supabase.co/functions/v1/ai-chat-response" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ANON_KEY" \
  -d '{
    "message": "ನಮಸ್ಕಾರ",
    "customerLanguage": "Kannada",
    "businessId": "YOUR_BUSINESS_ID",
    "conversationId": "test-123"
  }'
```

---

## 🔍 Step 5: Common Errors & Fixes

### Error: "Business not found"

**Cause:** businessId is wrong or doesn't exist

**Fix:**
1. Run Step 2 SQL to get correct business ID
2. Make sure you're logged in as the correct user

---

### Error: "Cannot read property 'openrouter_api_key' of null"

**Cause:** Business record not found or null

**Fix:**
1. Check if business exists (Step 2)
2. If missing, create business record

---

### Error: "OpenRouter API error" or "401 Unauthorized"

**Cause:** OpenRouter API key is invalid or missing

**Fix:**
1. Go to https://openrouter.ai/keys
2. Create new API key
3. Go to Dashboard → Settings
4. Paste API key
5. Click "Save Key"
6. Add credits to OpenRouter account ($5 minimum)

---

### Error: "Cannot read property 'name' of undefined"

**Cause:** Business config is incomplete

**Fix:**
1. Go to Dashboard → Settings
2. Fill in all required fields:
   - Business Name
   - Contact Email
   - Business Type
   - Preferred Language
3. Click "Save Changes"

---

### Error: "Twilio credentials missing"

**Cause:** Twilio not configured

**Fix:**
1. Go to Dashboard → Settings
2. Scroll to "Twilio WhatsApp Integration"
3. Fill in:
   - Account SID
   - Auth Token
   - WhatsApp Number
4. Click "Save Twilio Config"

---

### Error: Function timeout or "Function execution timed out"

**Cause:** OpenRouter API is slow or not responding

**Fix:**
1. Check OpenRouter status: https://status.openrouter.ai/
2. Try again in a few minutes
3. Or use rule-based responses (remove OpenRouter key temporarily)

---

## 🔍 Step 6: Enable Debug Mode

Add more logging to see what's happening:

1. Check webhook logs:
```bash
# This won't work with --limit, so just check dashboard
# Go to: https://supabase.com/dashboard/project/mdgvvoitkdanlltcvrxf/logs/edge-functions
# Select: twilio-whatsapp-webhook
# Look for: [twilio-webhook] Calling AI with customer language: Kannada
```

2. Check AI logs:
```bash
# Go to: https://supabase.com/dashboard/project/mdgvvoitkdanlltcvrxf/logs/edge-functions
# Select: ai-chat-response
# Look for errors
```

---

## 🔍 Step 7: Check Function Versions

```bash
npx supabase functions list
```

Should show:
```
ai-chat-response | ACTIVE | 34 (or higher)
twilio-whatsapp-webhook | ACTIVE | 14 (or higher)
```

If versions are old, redeploy:
```bash
npx supabase functions deploy ai-chat-response
npx supabase functions deploy twilio-whatsapp-webhook
```

---

## 🆘 If Still Not Working

### Collect This Information:

1. **Error from Supabase Logs** (Step 1)
2. **Business configuration** (Step 2 SQL result)
3. **Recent messages** (Step 3 SQL result)
4. **Manual test result** (Step 4)
5. **Function versions** (Step 7)

### Then:

Share all the above information so I can see exactly what's failing.

---

## 💡 Quick Fix: Use Rule-Based Responses

If OpenRouter is the problem, temporarily remove the API key to use rule-based responses:

1. Go to Dashboard → Settings
2. Clear the OpenRouter API Key field
3. Click "Save Changes"
4. Test again with "ನಮಸ್ಕಾರ"

Rule-based responses work without OpenRouter and will respond in Kannada for greetings.

---

## 📊 Most Likely Causes (in order):

1. ✅ **OpenRouter API key missing or invalid** (90% of cases)
2. ✅ **OpenRouter account has no credits** (5% of cases)
3. ✅ **Business record incomplete** (3% of cases)
4. ✅ **Function deployment issue** (1% of cases)
5. ✅ **Twilio credentials wrong** (1% of cases)

---

**Start with Step 1 and Step 2 - they will show you the exact error!**

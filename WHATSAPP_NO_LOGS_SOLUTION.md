# 🔧 WhatsApp "No Logs" Issue - Complete Solution

## Problem Summary
You're experiencing **no logs appearing** when sending WhatsApp messages. This means the webhook is not being triggered by Twilio at all.

---

## Root Cause Analysis

When no logs appear, it means:
1. ❌ Twilio is NOT calling your webhook URL
2. ❌ The webhook URL is either missing or incorrect in Twilio Console
3. ❌ OR the Edge Function is not deployed

---

## ✅ SOLUTION: 5-Step Fix

### Step 1: Verify Edge Function is Deployed

```bash
npx supabase functions list
```

**Expected Output:**
```
twilio-whatsapp-webhook
ai-chat-response
translate-message
```

**If NOT listed, deploy it:**
```bash
npx supabase functions deploy twilio-whatsapp-webhook
npx supabase functions deploy ai-chat-response
npx supabase functions deploy translate-message
```

---

### Step 2: Get Your Correct Webhook URL

Your webhook URL format:
```
https://YOUR_PROJECT_REF.supabase.co/functions/v1/twilio-whatsapp-webhook
```

**How to find YOUR_PROJECT_REF:**

**Option A: From Supabase Dashboard**
1. Go to https://supabase.com/dashboard
2. Select your project
3. Go to **Project Settings** → **API**
4. Look for **Project URL**: `https://YOUR_PROJECT_REF.supabase.co`
5. Copy the `YOUR_PROJECT_REF` part

**Option B: From Local Config**
```bash
# Windows PowerShell
Get-Content ConvoiQ-main\supabase\.temp\project-ref

# Or check linked project
Get-Content ConvoiQ-main\supabase\.temp\linked-project.json
```

**Example:**
If your project ref is `mdgvvoitkdanlltcvrxf`, your webhook URL is:
```
https://mdgvvoitkdanlltcvrxf.supabase.co/functions/v1/twilio-whatsapp-webhook
```

---

### Step 3: Configure Webhook in Twilio Console

1. **Go to Twilio WhatsApp Sandbox:**
   https://console.twilio.com/us1/develop/sms/settings/whatsapp-sandbox

2. **Find "WHEN A MESSAGE COMES IN" section**

3. **Paste your webhook URL:**
   ```
   https://YOUR_PROJECT_REF.supabase.co/functions/v1/twilio-whatsapp-webhook
   ```

4. **Set Method:** `POST` (from dropdown)

5. **Click "Save"** button at bottom

**Screenshot Reference:**
```
┌─────────────────────────────────────────────────┐
│ WHEN A MESSAGE COMES IN                         │
│ ┌─────────────────────────────────────────────┐ │
│ │ https://YOUR_PROJECT.supabase.co/functions/ │ │
│ │ v1/twilio-whatsapp-webhook                  │ │
│ └─────────────────────────────────────────────┘ │
│ Method: [POST ▼]                                │
└─────────────────────────────────────────────────┘
```

---

### Step 4: Verify Your Twilio Number is Configured

**Run this SQL in Supabase SQL Editor:**

```sql
SELECT 
  name,
  twilio_whatsapp_number,
  CASE WHEN twilio_account_sid IS NOT NULL THEN '✓ SET' ELSE '✗ MISSING' END as sid,
  CASE WHEN twilio_auth_token IS NOT NULL THEN '✓ SET' ELSE '✗ MISSING' END as token,
  CASE WHEN openrouter_api_key IS NOT NULL THEN '✓ SET' ELSE '✗ MISSING' END as ai_key
FROM businesses
WHERE user_id = auth.uid();
```

**Expected Result:**
- `twilio_whatsapp_number`: `+14155238886` (your Twilio number)
- `sid`: `✓ SET`
- `token`: `✓ SET`
- `ai_key`: `✓ SET`

**If twilio_whatsapp_number is wrong or missing:**
1. Go to your Dashboard → Settings
2. Scroll to "Twilio WhatsApp Integration"
3. Enter: `+14155238886` (with + and country code, no spaces)
4. Click "Save Twilio Config"

---

### Step 5: Test the Webhook

**Option A: Send Real WhatsApp Message**

1. Open WhatsApp on your phone
2. Send "Hello" to your Twilio number
3. Watch logs in terminal:

```bash
npx supabase functions logs twilio-whatsapp-webhook --follow
```

**Expected Logs:**
```
[twilio-webhook] Message from +1234567890 to +14155238886: Hello
[twilio-webhook] Business: Your Business Name
[twilio-webhook] Detected language: English
[twilio-webhook] AI response received: ...
```

**Option B: Test with cURL (Manual Webhook Call)**

```bash
# Replace YOUR_PROJECT_REF with your actual project ref
# Replace +1234567890 with your phone number

curl -X POST "https://YOUR_PROJECT_REF.supabase.co/functions/v1/twilio-whatsapp-webhook" \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "MessageSid=TEST123&From=whatsapp:+1234567890&To=whatsapp:+14155238886&Body=Hello"
```

**Expected Response:**
```xml
<?xml version="1.0" encoding="UTF-8"?><Response></Response>
```

**Check logs:**
```bash
npx supabase functions logs twilio-whatsapp-webhook --limit 20
```

---

## 🐛 Troubleshooting

### Issue: "Function not found" when testing

**Cause:** Edge Function not deployed

**Fix:**
```bash
npx supabase functions deploy twilio-whatsapp-webhook
```

---

### Issue: Still no logs after configuring webhook

**Possible Causes:**
1. Webhook URL has typo
2. Method is not set to POST
3. You haven't joined the WhatsApp Sandbox

**Fix:**

**A. Double-check webhook URL:**
- Must be: `https://YOUR_PROJECT_REF.supabase.co/functions/v1/twilio-whatsapp-webhook`
- No trailing slash
- Exact spelling: `twilio-whatsapp-webhook`

**B. Verify Method is POST:**
- In Twilio Console, dropdown should show "POST"

**C. Join WhatsApp Sandbox:**
1. Go to Twilio Console → WhatsApp Sandbox
2. You'll see a join code like: `join <word>-<word>`
3. Send this EXACT message to your Twilio number from WhatsApp
4. Wait for confirmation message
5. Then try sending "Hello"

---

### Issue: Logs show "Business not found"

**Cause:** Twilio number format mismatch

**Fix:**
```sql
-- Check what's in database
SELECT twilio_whatsapp_number FROM businesses WHERE user_id = auth.uid();

-- Should be: +14155238886 (with +, no spaces)
-- If wrong, update in Dashboard → Settings
```

---

### Issue: Logs show "AI error"

**Cause:** OpenRouter API key missing or invalid

**Fix:**
1. Go to https://openrouter.ai/keys
2. Create/copy API key
3. Go to Dashboard → Settings
4. Paste OpenRouter API Key: `sk-or-v1-xxxxx`
5. Click "Save Key"
6. Add credits to OpenRouter account ($5 minimum)

---

## ✅ Success Checklist

- [ ] Edge Functions deployed (`npx supabase functions list`)
- [ ] Webhook URL configured in Twilio Console
- [ ] Method set to POST
- [ ] Twilio number configured in database (`+14155238886`)
- [ ] Twilio credentials saved in Settings
- [ ] OpenRouter API key saved in Settings
- [ ] Joined WhatsApp Sandbox (sent join code)
- [ ] Test message sent
- [ ] Logs appearing in terminal
- [ ] AI reply received

---

## 📊 Complete Diagnostic Command

Run this to check everything:

```sql
-- Run in Supabase SQL Editor
SELECT 
  '1. Business Config' as check_step,
  b.name as business_name,
  b.twilio_whatsapp_number,
  CASE WHEN b.twilio_account_sid IS NOT NULL THEN '✓' ELSE '✗' END as twilio_sid,
  CASE WHEN b.twilio_auth_token IS NOT NULL THEN '✓' ELSE '✗' END as twilio_token,
  CASE WHEN b.openrouter_api_key IS NOT NULL THEN '✓' ELSE '✗' END as ai_key,
  NULL as count
FROM businesses b
WHERE b.user_id = auth.uid()

UNION ALL

SELECT 
  '2. Customers' as check_step,
  NULL, NULL, NULL, NULL, NULL,
  COUNT(*)::text as count
FROM customers c
WHERE c.business_id IN (SELECT id FROM businesses WHERE user_id = auth.uid())

UNION ALL

SELECT 
  '3. Conversations' as check_step,
  NULL, NULL, NULL, NULL, NULL,
  COUNT(*)::text as count
FROM conversations c
WHERE c.business_id IN (SELECT id FROM businesses WHERE user_id = auth.uid())

UNION ALL

SELECT 
  '4. Messages' as check_step,
  NULL, NULL, NULL, NULL, NULL,
  COUNT(*)::text as count
FROM messages m
WHERE m.conversation_id IN (
  SELECT id FROM conversations 
  WHERE business_id IN (SELECT id FROM businesses WHERE user_id = auth.uid())
);
```

**Expected Output:**
```
1. Business Config | Your Business | +14155238886 | ✓ | ✓ | ✓ | NULL
2. Customers       | NULL          | NULL         | NULL | NULL | NULL | 0 (or more)
3. Conversations   | NULL          | NULL         | NULL | NULL | NULL | 0 (or more)
4. Messages        | NULL          | NULL         | NULL | NULL | NULL | 0 (or more)
```

All should show ✓ for credentials.

---

## 🆘 Still Not Working?

### Collect This Information:

1. **Project Reference:**
```bash
Get-Content ConvoiQ-main\supabase\.temp\project-ref
```

2. **Edge Functions Status:**
```bash
npx supabase functions list
```

3. **Recent Logs:**
```bash
npx supabase functions logs twilio-whatsapp-webhook --limit 50
```

4. **Database Config:**
```sql
SELECT 
  twilio_whatsapp_number,
  LEFT(twilio_account_sid, 10) as sid_preview
FROM businesses 
WHERE user_id = auth.uid();
```

5. **Twilio Webhook Screenshot:**
- Take screenshot of "WHEN A MESSAGE COMES IN" section in Twilio Console

---

## 📝 Quick Reference

**Webhook URL Format:**
```
https://YOUR_PROJECT_REF.supabase.co/functions/v1/twilio-whatsapp-webhook
```

**Twilio Number Format:**
```
+14155238886
```
(with +, no spaces, no "whatsapp:" prefix)

**Watch Logs:**
```bash
npx supabase functions logs twilio-whatsapp-webhook --follow
```

**Deploy Functions:**
```bash
npx supabase functions deploy twilio-whatsapp-webhook
npx supabase functions deploy ai-chat-response
npx supabase functions deploy translate-message
```

---

**Last Updated:** April 25, 2026
**Status:** Complete Solution for "No Logs" Issue

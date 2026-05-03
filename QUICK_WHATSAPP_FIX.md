# ⚡ Quick WhatsApp Fix - 5 Minutes

## Step 1: Deploy Edge Functions (2 minutes)

```bash
# Deploy all required functions
npx supabase functions deploy twilio-whatsapp-webhook
npx supabase functions deploy ai-chat-response
npx supabase functions deploy translate-message
```

**Expected output:**
```
✓ Deployed function twilio-whatsapp-webhook
✓ Deployed function ai-chat-response
✓ Deployed function translate-message
```

---

## Step 2: Configure in Dashboard (2 minutes)

### A. Configure Twilio
1. Login to your dashboard
2. Go to **Settings**
3. Scroll to **Twilio WhatsApp Integration**
4. Fill in:
   - **Account SID**: `ACxxxxx` (from Twilio Console)
   - **Auth Token**: Your Twilio auth token
   - **WhatsApp Number**: `+14155238886` (your Twilio number)
5. Click **Save Twilio Config**

### B. Configure OpenRouter (AI)
1. Still in Settings
2. Scroll to **OpenRouter API Key**
3. Get key from: https://openrouter.ai/keys
4. Paste key: `sk-or-v1-xxxxx`
5. Click **Save Key**

---

## Step 3: Configure Twilio Webhook (1 minute)

1. Go to: https://console.twilio.com/us1/develop/sms/settings/whatsapp-sandbox
2. Find "WHEN A MESSAGE COMES IN"
3. Paste this URL:
   ```
   https://YOUR_PROJECT_REF.supabase.co/functions/v1/twilio-whatsapp-webhook
   ```
   
   **To find YOUR_PROJECT_REF:**
   - Go to Supabase Dashboard
   - Project Settings → API
   - Copy from Project URL

4. Set Method: **POST**
5. Click **Save**

---

## Step 4: Test (30 seconds)

### Send Test Message
1. Open WhatsApp
2. Send "Hello" to your Twilio number
3. Wait 3-5 seconds
4. Should receive AI reply

### Check Logs
```bash
npx supabase functions logs twilio-whatsapp-webhook --follow
```

**Expected logs:**
```
[twilio-webhook] Message from +1234567890 to +14155238886: Hello
[twilio-webhook] Business: Your Business Name
[twilio-webhook] Detected language: English
[twilio-webhook] AI response received: ...
```

---

## ✅ Success Checklist

- [ ] Edge Functions deployed (Step 1)
- [ ] Twilio credentials saved in dashboard (Step 2A)
- [ ] OpenRouter API key saved in dashboard (Step 2B)
- [ ] Webhook URL configured in Twilio (Step 3)
- [ ] Test message sent (Step 4)
- [ ] AI reply received (Step 4)

---

## 🐛 If Not Working

### Check 1: Verify Configuration
```sql
-- Run in Supabase SQL Editor
SELECT 
  name,
  twilio_whatsapp_number,
  CASE WHEN twilio_account_sid IS NOT NULL THEN '✓ SET' ELSE '✗ MISSING' END as twilio_sid,
  CASE WHEN twilio_auth_token IS NOT NULL THEN '✓ SET' ELSE '✗ MISSING' END as twilio_token,
  CASE WHEN openrouter_api_key IS NOT NULL THEN '✓ SET' ELSE '✗ MISSING' END as ai_key
FROM businesses
WHERE user_id = auth.uid();
```

**All should show ✓ SET**

### Check 2: Watch Logs
```bash
# Watch for errors
npx supabase functions logs twilio-whatsapp-webhook --follow

# Send WhatsApp message
# Look for errors in logs
```

### Check 3: Common Errors

**Error: "Business not found"**
- Fix: Check Twilio number format in Settings
- Should be: `+14155238886` (with +, no spaces)

**Error: "AI error"**
- Fix: Check OpenRouter API key is valid
- Fix: Add credits to OpenRouter account

**Error: No logs appearing**
- Fix: Verify webhook URL in Twilio Console
- Fix: Redeploy Edge Function

---

## 🆘 Still Not Working?

Run diagnostic:
```bash
# Windows
.\test-whatsapp.ps1

# Linux/Mac
./test-whatsapp.sh
```

Or check: **WHATSAPP_DEBUGGING_GUIDE.md**

---

**Time Required:** 5 minutes
**Difficulty:** Easy
**Prerequisites:** Twilio account, OpenRouter account

# 📱 WhatsApp Setup - Visual Step-by-Step Guide

## 🎯 Goal
Get your WhatsApp chatbot working in 10 minutes.

---

## 📋 Prerequisites

✅ Twilio account with WhatsApp Sandbox  
✅ OpenRouter account with API key  
✅ Supabase project linked  
✅ ConvoiQ dashboard accessible  

---

## 🚀 Setup Steps

### STEP 1: Deploy Edge Functions (2 minutes)

Open terminal in project folder:

```bash
cd ConvoiQ-main
```

Deploy the functions:

```bash
npx supabase functions deploy twilio-whatsapp-webhook
npx supabase functions deploy ai-chat-response
npx supabase functions deploy translate-message
```

**Expected Output:**
```
✓ Deployed function twilio-whatsapp-webhook
✓ Deployed function ai-chat-response
✓ Deployed function translate-message
```

✅ **Checkpoint:** All 3 functions deployed successfully

---

### STEP 2: Get Your Webhook URL (1 minute)

**Option A: From File**
```bash
# Windows PowerShell
Get-Content supabase\.temp\project-ref
```

**Option B: From Supabase Dashboard**
1. Go to https://supabase.com/dashboard
2. Select your project
3. **Project Settings** → **API**
4. Copy from **Project URL**: `https://YOUR_PROJECT_REF.supabase.co`

**Your Webhook URL:**
```
https://YOUR_PROJECT_REF.supabase.co/functions/v1/twilio-whatsapp-webhook
```

**Example:**
```
https://mdgvvoitkdanlltcvrxf.supabase.co/functions/v1/twilio-whatsapp-webhook
```

✅ **Checkpoint:** You have your webhook URL copied

---

### STEP 3: Configure Twilio Webhook (2 minutes)

#### 3.1 Open Twilio Console
Go to: https://console.twilio.com/us1/develop/sms/settings/whatsapp-sandbox

#### 3.2 Find "WHEN A MESSAGE COMES IN"

```
┌─────────────────────────────────────────────────────────┐
│ Sandbox Configuration                                   │
├─────────────────────────────────────────────────────────┤
│                                                         │
│ WHEN A MESSAGE COMES IN                                 │
│ ┌─────────────────────────────────────────────────────┐ │
│ │ [Paste your webhook URL here]                       │ │
│ └─────────────────────────────────────────────────────┘ │
│                                                         │
│ Method: [POST ▼]                                        │
│                                                         │
│ [Save] button                                           │
└─────────────────────────────────────────────────────────┘
```

#### 3.3 Paste Your Webhook URL
```
https://YOUR_PROJECT_REF.supabase.co/functions/v1/twilio-whatsapp-webhook
```

#### 3.4 Set Method to POST

#### 3.5 Click "Save"

✅ **Checkpoint:** Webhook configured in Twilio

---

### STEP 4: Configure Dashboard Settings (3 minutes)

#### 4.1 Login to Dashboard
```
http://localhost:5173
```

#### 4.2 Go to Settings

Click **Settings** in sidebar

#### 4.3 Configure Twilio WhatsApp Integration

Scroll to **"Twilio WhatsApp Integration"** section:

```
┌─────────────────────────────────────────────────────────┐
│ Twilio WhatsApp Integration                             │
├─────────────────────────────────────────────────────────┤
│                                                         │
│ Account SID                                             │
│ ┌─────────────────────────────────────────────────────┐ │
│ │ ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxx                     │ │
│ └─────────────────────────────────────────────────────┘ │
│                                                         │
│ Auth Token                                              │
│ ┌─────────────────────────────────────────────────────┐ │
│ │ ••••••••••••••••••••••••••••••                      │ │
│ └─────────────────────────────────────────────────────┘ │
│                                                         │
│ WhatsApp Number                                         │
│ ┌─────────────────────────────────────────────────────┐ │
│ │ +14155238886                                        │ │
│ └─────────────────────────────────────────────────────┘ │
│                                                         │
│ [Save Twilio Config]                                    │
└─────────────────────────────────────────────────────────┘
```

**Where to find these values:**
- **Account SID**: Twilio Console → Account Info
- **Auth Token**: Twilio Console → Account Info (click "Show")
- **WhatsApp Number**: Your Twilio WhatsApp number (e.g., `+14155238886`)

**⚠️ Important:** WhatsApp number format:
- ✅ Correct: `+14155238886`
- ❌ Wrong: `14155238886` (missing +)
- ❌ Wrong: `+1 415 523 8886` (has spaces)
- ❌ Wrong: `whatsapp:+14155238886` (has prefix)

Click **"Save Twilio Config"**

#### 4.4 Configure OpenRouter API Key

Scroll to **"OpenRouter API Key"** section:

```
┌─────────────────────────────────────────────────────────┐
│ OpenRouter API Key                                      │
├─────────────────────────────────────────────────────────┤
│                                                         │
│ API Key                                                 │
│ ┌─────────────────────────────────────────────────────┐ │
│ │ sk-or-v1-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx           │ │
│ └─────────────────────────────────────────────────────┘ │
│                                                         │
│ [Save Key]                                              │
└─────────────────────────────────────────────────────────┘
```

**Where to get API key:**
1. Go to: https://openrouter.ai/keys
2. Create new key or copy existing
3. Paste in dashboard
4. Click **"Save Key"**

**⚠️ Important:** Make sure you have credits in OpenRouter account ($5 minimum)

✅ **Checkpoint:** All credentials saved in dashboard

---

### STEP 5: Join WhatsApp Sandbox (1 minute)

#### 5.1 Get Join Code
In Twilio Console → WhatsApp Sandbox, you'll see:

```
┌─────────────────────────────────────────────────────────┐
│ To connect your sandbox, send this message:             │
│                                                         │
│   join <word>-<word>                                    │
│                                                         │
│ to WhatsApp number: +1 415 523 8886                     │
└─────────────────────────────────────────────────────────┘
```

#### 5.2 Send Join Message
1. Open WhatsApp on your phone
2. Add contact: `+1 415 523 8886` (or your Twilio number)
3. Send the exact join code: `join word-word`
4. Wait for confirmation message

**Expected Response:**
```
Twilio Sandbox: You are all set! 
The sandbox can now send/receive messages.
```

✅ **Checkpoint:** Joined WhatsApp Sandbox

---

### STEP 6: Test the Chatbot (1 minute)

#### 6.1 Open Terminal for Logs

```bash
npx supabase functions logs twilio-whatsapp-webhook --follow
```

Keep this terminal open.

#### 6.2 Send Test Message

Open WhatsApp and send:
```
Hello
```

#### 6.3 Check Logs

You should see:
```
[twilio-webhook] Message from +1234567890 to +14155238886: Hello
[twilio-webhook] Business: Your Business Name
[twilio-webhook] Detected language: English
[twilio-webhook] AI response received: Welcome to...
```

#### 6.4 Check WhatsApp

You should receive AI reply within 3-5 seconds.

✅ **Checkpoint:** Chatbot working!

---

## ✅ Success Checklist

- [ ] Edge Functions deployed
- [ ] Webhook URL obtained
- [ ] Webhook configured in Twilio Console
- [ ] Method set to POST
- [ ] Twilio credentials saved in dashboard
- [ ] OpenRouter API key saved in dashboard
- [ ] WhatsApp number configured correctly (`+14155238886`)
- [ ] Joined WhatsApp Sandbox
- [ ] Test message sent
- [ ] Logs appearing in terminal
- [ ] AI reply received in WhatsApp

---

## 🐛 Troubleshooting

### ❌ No logs appearing

**Problem:** Webhook not configured or wrong URL

**Fix:**
1. Verify webhook URL in Twilio Console
2. Check method is POST
3. Redeploy Edge Function:
   ```bash
   npx supabase functions deploy twilio-whatsapp-webhook
   ```

---

### ❌ Logs show "Business not found"

**Problem:** WhatsApp number format wrong

**Fix:**
1. Go to Dashboard → Settings
2. Check Twilio WhatsApp Number
3. Should be: `+14155238886` (with +, no spaces)
4. Save again

---

### ❌ Logs show "AI error"

**Problem:** OpenRouter API key missing or no credits

**Fix:**
1. Go to https://openrouter.ai/keys
2. Verify API key is valid
3. Check account has credits ($5 minimum)
4. Update key in Dashboard → Settings

---

### ❌ Message received but no reply

**Problem:** AI function not deployed or credentials wrong

**Fix:**
1. Deploy AI function:
   ```bash
   npx supabase functions deploy ai-chat-response
   ```
2. Check OpenRouter API key in Settings
3. Watch AI logs:
   ```bash
   npx supabase functions logs ai-chat-response --follow
   ```

---

## 🔧 Diagnostic Tools

### Run Diagnostic Script

```bash
.\diagnose-whatsapp.ps1
```

This will check:
- ✓ Supabase CLI installed
- ✓ Project linked
- ✓ Edge Functions deployed
- ✓ Webhook URL
- ✓ Configuration checklist

### Manual Webhook Test

```bash
curl -X POST "https://YOUR_PROJECT_REF.supabase.co/functions/v1/twilio-whatsapp-webhook" \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "MessageSid=TEST&From=whatsapp:+1234567890&To=whatsapp:+14155238886&Body=Hello"
```

### Check Database Config

Run in Supabase SQL Editor:

```sql
SELECT 
  name,
  twilio_whatsapp_number,
  CASE WHEN twilio_account_sid IS NOT NULL THEN '✓' ELSE '✗' END as sid,
  CASE WHEN twilio_auth_token IS NOT NULL THEN '✓' ELSE '✗' END as token,
  CASE WHEN openrouter_api_key IS NOT NULL THEN '✓' ELSE '✗' END as ai_key
FROM businesses
WHERE user_id = auth.uid();
```

All should show ✓

---

## 📚 Additional Resources

- **Quick Fix Guide:** `QUICK_WHATSAPP_FIX.md`
- **Complete Debugging:** `WHATSAPP_DEBUGGING_GUIDE.md`
- **No Logs Solution:** `WHATSAPP_NO_LOGS_SOLUTION.md`
- **Diagnostic Script:** `diagnose-whatsapp.ps1`

---

## 🎉 You're Done!

Your WhatsApp chatbot is now live and ready to handle customer conversations!

**Next Steps:**
1. Add products in Dashboard → Products
2. Add FAQs in Dashboard → FAQs
3. Add offers in Dashboard → Offers
4. Customize AI tone in Settings

---

**Last Updated:** April 25, 2026  
**Estimated Time:** 10 minutes  
**Difficulty:** Easy

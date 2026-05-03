# 📱 WhatsApp Quick Reference Card

## 🚨 MOST COMMON ISSUE: No Logs Appearing

**Problem:** Send WhatsApp message → Nothing happens → No logs

**Root Cause:** Webhook URL not configured in Twilio Console

**Fix (3 steps):**

1. **Get webhook URL:**
   ```bash
   Get-Content ConvoiQ-main\supabase\.temp\project-ref
   # Result: mdgvvoitkdanlltcvrxf (example)
   
   # Your webhook URL:
   # https://mdgvvoitkdanlltcvrxf.supabase.co/functions/v1/twilio-whatsapp-webhook
   ```

2. **Configure in Twilio:**
   - Go to: https://console.twilio.com/us1/develop/sms/settings/whatsapp-sandbox
   - Find "WHEN A MESSAGE COMES IN"
   - Paste: `https://YOUR_PROJECT_REF.supabase.co/functions/v1/twilio-whatsapp-webhook`
   - Method: **POST**
   - Click **Save**

3. **Test:**
   ```bash
   npx supabase functions logs twilio-whatsapp-webhook --follow
   # Send "Hello" to WhatsApp
   # Logs should appear
   ```

---

## ⚡ Quick Commands

### Deploy Functions
```bash
npx supabase functions deploy twilio-whatsapp-webhook
npx supabase functions deploy ai-chat-response
npx supabase functions deploy translate-message
```

### Watch Logs
```bash
npx supabase functions logs twilio-whatsapp-webhook --follow
```

### Check Deployment
```bash
npx supabase functions list
```

### Run Diagnostics
```bash
.\diagnose-whatsapp.ps1
```

### Get Project Ref
```bash
Get-Content ConvoiQ-main\supabase\.temp\project-ref
```

---

## 🔧 Configuration Checklist

### Twilio Console
- [ ] Webhook URL: `https://PROJECT_REF.supabase.co/functions/v1/twilio-whatsapp-webhook`
- [ ] Method: POST
- [ ] Saved

### Dashboard Settings
- [ ] Twilio Account SID: `ACxxxxx`
- [ ] Twilio Auth Token: Set
- [ ] WhatsApp Number: `+14155238886` (with +, no spaces)
- [ ] OpenRouter API Key: `sk-or-v1-xxxxx`

### Edge Functions
- [ ] twilio-whatsapp-webhook deployed
- [ ] ai-chat-response deployed
- [ ] translate-message deployed

### WhatsApp Sandbox
- [ ] Joined sandbox (sent join code)
- [ ] Received confirmation

---

## 🐛 Error Quick Fixes

| Error | Fix |
|-------|-----|
| No logs | Configure webhook in Twilio Console |
| "Business not found" | Check WhatsApp number format: `+14155238886` |
| "AI error" | Check OpenRouter API key + credits |
| "Function not found" | Deploy: `npx supabase functions deploy twilio-whatsapp-webhook` |
| Webhook URL unknown | Run: `Get-Content ConvoiQ-main\supabase\.temp\project-ref` |

---

## 📊 Verify Database Config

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

**Expected:** All show ✓

---

## 🎯 Test Workflow

1. **Start watching logs:**
   ```bash
   npx supabase functions logs twilio-whatsapp-webhook --follow
   ```

2. **Send WhatsApp message:** "Hello"

3. **Expected logs:**
   ```
   [twilio-webhook] Message from +1234567890 to +14155238886: Hello
   [twilio-webhook] Business: Your Business Name
   [twilio-webhook] Detected language: English
   [twilio-webhook] AI response received: ...
   ```

4. **Expected result:** AI reply in WhatsApp within 5 seconds

---

## 📚 Documentation

| Guide | Use Case | Time |
|-------|----------|------|
| WHATSAPP_NO_LOGS_SOLUTION.md | No logs appearing | 5 min |
| WHATSAPP_SETUP_VISUAL_GUIDE.md | Setup from scratch | 10 min |
| QUICK_WHATSAPP_FIX.md | Fastest fix | 5 min |
| WHATSAPP_DEBUGGING_GUIDE.md | Deep troubleshooting | 15 min |
| diagnose-whatsapp.ps1 | Health check | 1 min |

---

## 🔗 Important URLs

**Twilio WhatsApp Sandbox:**
https://console.twilio.com/us1/develop/sms/settings/whatsapp-sandbox

**OpenRouter API Keys:**
https://openrouter.ai/keys

**Supabase Dashboard:**
https://supabase.com/dashboard

**Your Dashboard:**
http://localhost:5173

---

## 📱 WhatsApp Number Format

✅ **Correct:**
```
+14155238886
```

❌ **Wrong:**
```
14155238886          (missing +)
+1 415 523 8886      (has spaces)
whatsapp:+14155238886 (has prefix)
```

---

## 🎯 Success Indicators

✅ Working when:
- Logs appear within 1 second of sending message
- Logs show business name
- Logs show "AI response received"
- AI reply received in WhatsApp within 5 seconds
- Conversation visible in Dashboard

---

## 🆘 Emergency Troubleshooting

**Nothing works?**

1. Run diagnostic:
   ```bash
   .\diagnose-whatsapp.ps1
   ```

2. Check all 3 functions deployed:
   ```bash
   npx supabase functions list
   ```

3. Verify webhook in Twilio Console

4. Check database config (SQL above)

5. Watch logs while testing:
   ```bash
   npx supabase functions logs twilio-whatsapp-webhook --follow
   ```

---

**Print this page for quick reference!**

Last Updated: April 25, 2026

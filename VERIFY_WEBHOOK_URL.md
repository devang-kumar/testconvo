# ✅ Verify Webhook URL - Critical Step

## Problem
No logs appearing = Webhook not being called by Twilio

---

## ✅ Step 1: Verify Webhook URL in Twilio

1. **Go to Twilio Console:**
   ```
   https://console.twilio.com/us1/develop/sms/settings/whatsapp-sandbox
   ```

2. **Check "WHEN A MESSAGE COMES IN" field**

3. **It MUST be EXACTLY:**
   ```
   https://mdgvvoitkdanlltcvrxf.supabase.co/functions/v1/twilio-whatsapp-webhook
   ```

4. **Method MUST be:** `POST`

5. **Click "Save"**

---

## ⚠️ Common Mistakes

### ❌ Wrong URL:
```
https://mdgvvoitkdanlltcvrxf.supabase.co/functions/v1/twilio-webhook
```
**Missing:** `-whatsapp-` in the middle

### ❌ Wrong URL:
```
https://mdgvvoitkdanlltcvrxf.supabase.co/functions/v1/whatsapp-webhook
```
**Missing:** `twilio-` at the beginning

### ✅ Correct URL:
```
https://mdgvvoitkdanlltcvrxf.supabase.co/functions/v1/twilio-whatsapp-webhook
```

---

## ✅ Step 2: Test Webhook Manually

Run this in PowerShell:

```powershell
curl -X POST "https://mdgvvoitkdanlltcvrxf.supabase.co/functions/v1/twilio-whatsapp-webhook" `
  -H "Content-Type: application/x-www-form-urlencoded" `
  -d "MessageSid=TEST123&From=whatsapp:+1234567890&To=whatsapp:+14155238886&Body=Hello"
```

**Expected Response:**
```xml
<?xml version="1.0" encoding="UTF-8"?><Response></Response>
```

**If you get 404:** The function name is wrong
**If you get 401:** Authentication issue (but this is OK for manual test)
**If you get XML response:** Webhook is working!

---

## ✅ Step 3: Check Function is Deployed

```bash
npx supabase functions list
```

**Look for:**
```
twilio-whatsapp-webhook | ACTIVE | 15 (or higher)
```

**If not listed or version is old:**
```bash
npx supabase functions deploy twilio-whatsapp-webhook
```

---

## ✅ Step 4: Check Twilio Number Format

In Twilio Console, check your WhatsApp number format.

**In Twilio Sandbox, it's usually:**
```
+14155238886
```

**In your Dashboard Settings, it should be:**
```
+14155238886
```
(Same format, with +, no "whatsapp:" prefix)

---

## ✅ Step 5: Verify You Joined Sandbox

1. In Twilio Console → WhatsApp Sandbox
2. You should see a join code like: `join word-word`
3. **Did you send this to the WhatsApp number?**
4. **Did you receive confirmation?**

If not:
1. Send the join code to +14155238886 (or your Twilio number)
2. Wait for confirmation message
3. Then try "Hello"

---

## ✅ Step 6: Check Database Config

Run this SQL:

```sql
SELECT 
  id,
  name,
  twilio_whatsapp_number,
  whatsapp_provider,
  CASE WHEN twilio_account_sid IS NOT NULL THEN '✓' ELSE '✗' END as sid,
  CASE WHEN twilio_auth_token IS NOT NULL THEN '✓' ELSE '✗' END as token,
  CASE WHEN openrouter_api_key IS NOT NULL THEN '✓' ELSE '✗' END as api_key
FROM businesses
WHERE user_id = auth.uid();
```

**Expected:**
- `twilio_whatsapp_number`: `+14155238886`
- `whatsapp_provider`: `twilio`
- `sid`: ✓
- `token`: ✓
- `api_key`: ✓

**If twilio_whatsapp_number is different from Twilio's number, that's the problem!**

---

## 🔍 Debug: Check if Webhook is Being Called

### Option A: Check Twilio Logs

1. Go to: https://console.twilio.com/us1/monitor/logs/sms
2. Send a WhatsApp message
3. Look for the message in logs
4. Check if webhook was called
5. Check for any errors

### Option B: Add Test Endpoint

Let me create a simple test to see if Twilio can reach your webhook:

1. Send "test" to WhatsApp
2. Check Twilio logs (Option A above)
3. See if there's a webhook call attempt
4. Check for errors like:
   - "Connection timeout"
   - "Connection refused"
   - "404 Not Found"
   - "500 Internal Server Error"

---

## 🆘 Most Likely Issues

### Issue 1: Wrong Webhook URL (90%)

**Fix:** Copy-paste the EXACT URL:
```
https://mdgvvoitkdanlltcvrxf.supabase.co/functions/v1/twilio-whatsapp-webhook
```

### Issue 2: Didn't Join Sandbox (5%)

**Fix:** Send join code to WhatsApp number

### Issue 3: Wrong Twilio Number in Database (3%)

**Fix:** Update in Dashboard → Settings to match Twilio's number exactly

### Issue 4: Function Not Deployed (2%)

**Fix:**
```bash
npx supabase functions deploy twilio-whatsapp-webhook
```

---

## ✅ Quick Test Checklist

- [ ] Webhook URL is EXACTLY: `https://mdgvvoitkdanlltcvrxf.supabase.co/functions/v1/twilio-whatsapp-webhook`
- [ ] Method is POST
- [ ] Clicked "Save" in Twilio Console
- [ ] Joined WhatsApp Sandbox (sent join code)
- [ ] Received confirmation from Twilio
- [ ] Function is deployed (version 15+)
- [ ] Twilio number in database matches Twilio Console
- [ ] All credentials are ✓ in database

---

## 📸 Screenshot Checklist

Take screenshots of:
1. Twilio Console → WhatsApp Sandbox → "WHEN A MESSAGE COMES IN" field
2. Dashboard → Settings → Twilio WhatsApp Number field
3. Result of SQL query from Step 6

This will help identify the exact issue.

---

**Most likely: The webhook URL in Twilio Console is wrong or not saved!**

**Double-check Step 1 above!**

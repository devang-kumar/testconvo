# Instagram Fix Guide

## Changes Made

### 1. ✅ Webhook Function Fixed
- **File**: `supabase/functions/unipile-webhook/index.ts`
- **Changes**: Removed all translation logic
- **Deployed**: Version 31 with `--no-verify-jwt` flag
- **Config**: Added `config.json` with `verify_jwt: false`

### 2. ✅ Dashboard UI Cleaned
- **File**: `src/components/Dashboard/ConversationDetail.tsx`
- **Changes**: 
  - Removed bilingual mode banner
  - Removed language badges
  - Removed translation preview in messages
  - Simplified message display to show only `content`
  
- **File**: `src/components/Dashboard/ConversationsView.tsx`
- **Changes**: Removed language column from CSV export

## Troubleshooting Instagram Not Working

### Step 1: Verify Unipile Webhook Configuration

1. **Log in to Unipile Dashboard**: https://app.unipile.com
2. **Go to Settings → Webhooks**
3. **Verify webhook URL is set to**:
   ```
   https://mdgvvoitkdanlltcvrxf.supabase.co/functions/v1/unipile-webhook
   ```
4. **Make sure it's enabled** for Instagram events

### Step 2: Check Instagram Account Connection

1. **In Unipile Dashboard**, go to **Accounts**
2. **Find your Instagram account**
3. **Copy the Account ID** (looks like: `acc_xxxxxxxxxxxxx`)
4. **Check your database**:
   - Go to Supabase Dashboard → Table Editor → `businesses`
   - Find your business row
   - Check if `unipile_instagram_account_id` matches the Account ID from Unipile
   - If it doesn't match, update it:
     ```sql
     UPDATE businesses 
     SET unipile_instagram_account_id = 'acc_xxxxxxxxxxxxx'
     WHERE id = 'your-business-id';
     ```

### Step 3: Check Environment Variables

Make sure these are set in Supabase:

1. **Go to**: https://supabase.com/dashboard/project/mdgvvoitkdanlltcvrxf/settings/functions
2. **Check these variables exist**:
   - `UNIPILE_API_KEY` - Your Unipile API key
   - `UNIPILE_DSN` - Your Unipile DSN (e.g., `https://api1.unipile.com:13443`)
   - `SUPABASE_SERVICE_ROLE_KEY` - Should already be set
   - `SUPABASE_URL` - Should already be set

### Step 4: Test the Webhook

Send a test message to your Instagram account and check:

1. **Supabase Logs**:
   - Go to: https://supabase.com/dashboard/project/mdgvvoitkdanlltcvrxf/functions
   - Click on `unipile-webhook`
   - Check "Recent Invocations"
   - Look for POST requests with status 200

2. **Debug Logs Table**:
   ```sql
   SELECT * FROM debug_logs 
   ORDER BY created_at DESC 
   LIMIT 10;
   ```
   This will show you the raw payloads Unipile is sending

3. **Messages Table**:
   ```sql
   SELECT * FROM messages 
   WHERE conversation_id IN (
     SELECT id FROM conversations WHERE channel = 'instagram'
   )
   ORDER BY created_at DESC 
   LIMIT 10;
   ```
   Check if messages are being stored

### Step 5: Common Issues & Solutions

#### Issue: Webhook not being called
**Solution**: 
- Verify webhook URL in Unipile is correct
- Make sure webhook is enabled for Instagram events
- Check if Instagram account is properly connected in Unipile

#### Issue: 401 Unauthorized errors
**Solution**: 
- Already fixed! We deployed with `--no-verify-jwt`
- If still happening, redeploy: `supabase functions deploy unipile-webhook --no-verify-jwt`

#### Issue: Business not found error
**Solution**:
- Check `unipile_instagram_account_id` in businesses table
- Make sure it matches the Account ID from Unipile
- Update if needed:
  ```sql
  UPDATE businesses 
  SET unipile_instagram_account_id = 'YOUR_ACCOUNT_ID_FROM_UNIPILE'
  WHERE id = 'your-business-id';
  ```

#### Issue: Messages stored but not showing in dashboard
**Solution**:
- Check browser console for errors
- Refresh the page
- Check if conversation exists:
  ```sql
  SELECT c.*, cu.name, cu.instagram_username 
  FROM conversations c
  JOIN customers cu ON c.customer_id = cu.id
  WHERE c.channel = 'instagram'
  ORDER BY c.last_message_at DESC;
  ```

#### Issue: AI not responding
**Solution**:
- Check `ai-chat-response` function logs
- Verify OpenRouter API key is set in businesses table
- Check if `OPENROUTER_API_KEY` environment variable is set

### Step 6: Manual Test

You can manually test the webhook with curl:

```bash
curl -X POST "https://mdgvvoitkdanlltcvrxf.supabase.co/functions/v1/unipile-webhook" \
  -H "Content-Type: application/json" \
  -d '{
    "event": "MESSAGE.RECEIVED",
    "account_type": "INSTAGRAM",
    "account_id": "YOUR_ACCOUNT_ID",
    "chat_id": "test_chat_123",
    "message": {
      "text": "Hello test"
    },
    "sender": {
      "attendee_provider_id": "test_user_123",
      "attendee_name": "Test User"
    },
    "is_sender": false,
    "message_id": "test_msg_123"
  }'
```

Expected response: `{"success":true}`

## Quick Checklist

- [ ] Unipile webhook URL is configured correctly
- [ ] Instagram account is connected in Unipile
- [ ] `unipile_instagram_account_id` matches in database
- [ ] Environment variables are set (UNIPILE_API_KEY, UNIPILE_DSN)
- [ ] Webhook function deployed with `--no-verify-jwt`
- [ ] AI function deployed with `--no-verify-jwt`
- [ ] Test message sent to Instagram
- [ ] Check Supabase function logs
- [ ] Check debug_logs table
- [ ] Check messages table
- [ ] Dashboard refreshed

## Need More Help?

1. **Check Supabase Logs**: Look for error messages in function logs
2. **Check Debug Logs**: Query the `debug_logs` table to see raw payloads
3. **Check Unipile Logs**: Unipile dashboard may show webhook delivery status
4. **Test Manually**: Use the curl command above to test the webhook directly

---

**Status**: Instagram webhook deployed and ready
**Next**: Follow troubleshooting steps above to diagnose the issue

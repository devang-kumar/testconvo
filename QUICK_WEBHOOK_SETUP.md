# Quick Webhook Setup Guide

## 🚀 Quick Start (3 Steps)

### Step 1: Add Your Supabase URL to `.env`

```env
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

**That's it!** Webhook URLs are now automatically generated.

### Step 2: Copy Your Webhook URLs

Your webhook URLs follow this pattern:
```
https://your-project-ref.supabase.co/functions/v1/{function-name}
```

**Common Webhooks:**
- **Twilio WhatsApp:** `https://your-project-ref.supabase.co/functions/v1/twilio-whatsapp-webhook`
- **Instagram:** `https://your-project-ref.supabase.co/functions/v1/unipile-webhook`

### Step 3: Configure Third-Party Services

Paste the webhook URL into your service provider's webhook settings:

#### Twilio
1. Go to Twilio Console → Messaging → WhatsApp Sandbox
2. Paste webhook URL in "When a message comes in"
3. Set method to POST

#### Unipile (Instagram)
1. Go to Unipile Dashboard → Webhooks
2. Add your webhook URL
3. Select events: message.received, message.sent

## 📋 All Available Webhooks

Replace `{YOUR_SUPABASE_URL}` with your actual Supabase URL:

```
{YOUR_SUPABASE_URL}/functions/v1/twilio-whatsapp-webhook
{YOUR_SUPABASE_URL}/functions/v1/unipile-webhook
{YOUR_SUPABASE_URL}/functions/v1/ai-chat-response
{YOUR_SUPABASE_URL}/functions/v1/green-api-webhook
{YOUR_SUPABASE_URL}/functions/v1/unipile-whatsapp-callback
{YOUR_SUPABASE_URL}/functions/v1/unipile-whatsapp-connect
{YOUR_SUPABASE_URL}/functions/v1/unipile-whatsapp-hosted-auth
{YOUR_SUPABASE_URL}/functions/v1/unipile-instagram-connect
{YOUR_SUPABASE_URL}/functions/v1/unipile-list-accounts
{YOUR_SUPABASE_URL}/functions/v1/green-api-setup
{YOUR_SUPABASE_URL}/functions/v1/translate-message
```

## 🔄 Changing Supabase Projects

When you change your Supabase URL in `.env`, all webhook URLs automatically update. No manual changes needed!

**Before:**
```env
VITE_SUPABASE_URL=https://old-project.supabase.co
```
Webhooks: `https://old-project.supabase.co/functions/v1/...`

**After:**
```env
VITE_SUPABASE_URL=https://new-project.supabase.co
```
Webhooks: `https://new-project.supabase.co/functions/v1/...` ✅

## 💡 Pro Tips

1. **Copy from Dashboard:** Go to Settings → Integration sections to copy webhook URLs with one click
2. **Test Connection:** Use the "Test" button in Settings → Supabase Configuration
3. **Deploy Functions:** Run the deployment script from Settings to deploy all edge functions at once

## ❓ Need Help?

See [WEBHOOK_CONFIGURATION.md](./WEBHOOK_CONFIGURATION.md) for detailed documentation.

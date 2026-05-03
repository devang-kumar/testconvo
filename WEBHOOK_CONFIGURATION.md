# Webhook Configuration Guide

## Overview

ConvoiQ automatically generates webhook URLs based on your Supabase project configuration. You only need to provide your Supabase URL once, and all webhook URLs will be dynamically constructed.

## How It Works

### 1. Configure Supabase Credentials

Add your Supabase credentials to the `.env` file:

```env
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### 2. Webhook URLs Are Auto-Generated

Once you set `VITE_SUPABASE_URL`, all webhook URLs follow this pattern:

```
{VITE_SUPABASE_URL}/functions/v1/{function-name}
```

**Example:**
- Supabase URL: `https://mdgvvoitkdanlltcvrxf.supabase.co`
- Twilio WhatsApp Webhook: `https://mdgvvoitkdanlltcvrxf.supabase.co/functions/v1/twilio-whatsapp-webhook`
- Instagram Webhook: `https://mdgvvoitkdanlltcvrxf.supabase.co/functions/v1/unipile-webhook`

## Available Webhook Endpoints

| Service | Function Name | Webhook URL Pattern |
|---------|---------------|---------------------|
| Twilio WhatsApp | `twilio-whatsapp-webhook` | `{SUPABASE_URL}/functions/v1/twilio-whatsapp-webhook` |
| Instagram (Unipile) | `unipile-webhook` | `{SUPABASE_URL}/functions/v1/unipile-webhook` |
| AI Chat Response | `ai-chat-response` | `{SUPABASE_URL}/functions/v1/ai-chat-response` |
| Green API | `green-api-webhook` | `{SUPABASE_URL}/functions/v1/green-api-webhook` |
| WhatsApp Callback | `unipile-whatsapp-callback` | `{SUPABASE_URL}/functions/v1/unipile-whatsapp-callback` |
| WhatsApp Connect | `unipile-whatsapp-connect` | `{SUPABASE_URL}/functions/v1/unipile-whatsapp-connect` |
| WhatsApp Hosted Auth | `unipile-whatsapp-hosted-auth` | `{SUPABASE_URL}/functions/v1/unipile-whatsapp-hosted-auth` |
| Instagram Connect | `unipile-instagram-connect` | `{SUPABASE_URL}/functions/v1/unipile-instagram-connect` |
| List Accounts | `unipile-list-accounts` | `{SUPABASE_URL}/functions/v1/unipile-list-accounts` |
| Green API Setup | `green-api-setup` | `{SUPABASE_URL}/functions/v1/green-api-setup` |
| Translate Message | `translate-message` | `{SUPABASE_URL}/functions/v1/translate-message` |

## Configuration in Dashboard

### Method 1: Using Environment Variables (Recommended for Development)

1. Copy `.env.example` to `.env`
2. Fill in your Supabase credentials:
   ```env
   VITE_SUPABASE_URL=https://your-project-ref.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key-here
   ```
3. Restart your development server
4. Webhook URLs will automatically use your configured Supabase URL

### Method 2: Using Dashboard Settings (Recommended for Clients)

1. Navigate to **Settings** in the dashboard
2. Find the **Supabase Configuration** section
3. Enter your Supabase Project URL
4. Enter your Anon/Public Key
5. Click **Test** to verify connection
6. Click **Save & Apply**
7. All webhook URLs will automatically update

## Configuring Third-Party Services

### Twilio WhatsApp

1. Go to [Twilio Console](https://console.twilio.com/)
2. Navigate to **Messaging** → **Settings** → **WhatsApp Sandbox Settings**
3. In the **When a message comes in** field, paste:
   ```
   https://your-project-ref.supabase.co/functions/v1/twilio-whatsapp-webhook
   ```
4. Set method to **POST**
5. Save configuration

### Instagram (Unipile)

1. Go to [Unipile Dashboard](https://app.unipile.com/)
2. Navigate to **Webhooks** settings
3. Add webhook URL:
   ```
   https://your-project-ref.supabase.co/functions/v1/unipile-webhook
   ```
4. Select events: `message.received`, `message.sent`
5. Save configuration

### Green API (WhatsApp)

1. Go to [Green API Console](https://console.green-api.com/)
2. Navigate to your instance settings
3. Set webhook URL:
   ```
   https://your-project-ref.supabase.co/functions/v1/green-api-webhook
   ```
4. Enable webhook notifications
5. Save configuration

## Dynamic URL Updates

The system automatically updates webhook URLs when you:

1. Change Supabase URL in `.env` file
2. Update Supabase configuration in dashboard settings
3. Switch between different Supabase projects

**No manual webhook URL updates needed!** The application reads the current Supabase configuration and constructs URLs dynamically.

## Programmatic Access

### Using the Webhook Utility

```typescript
import { getWebhookUrl, getAllWebhookUrls } from './lib/webhooks';

// Get a specific webhook URL
const twilioUrl = getWebhookUrl('twilio-whatsapp-webhook');
console.log(twilioUrl); // https://your-project.supabase.co/functions/v1/twilio-whatsapp-webhook

// Get all webhook URLs
const allUrls = getAllWebhookUrls();
console.log(allUrls.twilioWhatsApp);
console.log(allUrls.unipile);
```

### Direct Configuration Access

```typescript
import { getSupabaseConfig } from './lib/supabase';

const config = getSupabaseConfig();
console.log(config.url); // Current Supabase URL
console.log(config.anonKey); // Current Anon Key

// Construct custom webhook URL
const customWebhook = `${config.url}/functions/v1/my-custom-function`;
```

## Troubleshooting

### Webhook URLs Not Working

1. **Verify Supabase URL is set:**
   ```bash
   # Check .env file
   cat .env | grep VITE_SUPABASE_URL
   ```

2. **Check Dashboard Configuration:**
   - Go to Settings → Supabase Configuration
   - Verify the "Active URL" shows your correct Supabase project

3. **Test Connection:**
   - In Settings, click **Test** button
   - Should show "✅ Connection successful!"

4. **Verify Edge Functions are Deployed:**
   ```bash
   # Deploy all functions
   supabase functions deploy twilio-whatsapp-webhook
   supabase functions deploy unipile-webhook
   # ... deploy other functions
   ```

### Webhook Returns 404

- Edge function not deployed to Supabase
- Function name mismatch
- Supabase URL incorrect

**Solution:** Run the deployment script from Settings → Supabase Configuration → Step 2

### Webhook Returns 401/403

- Incorrect authentication
- Missing environment variables in edge function
- CORS issues

**Solution:** Check edge function logs in Supabase Dashboard

## Security Best Practices

1. **Never commit `.env` file** - It contains sensitive credentials
2. **Use different credentials** for development and production
3. **Rotate API keys regularly** - Update in dashboard settings
4. **Verify webhook signatures** - Validate incoming webhook requests
5. **Use HTTPS only** - Supabase functions use HTTPS by default

## Environment Variables Reference

```env
# Required - Base Supabase configuration
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key

# Optional - Third-party service credentials
TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_AUTH_TOKEN=your-auth-token
TWILIO_WHATSAPP_NUMBER=whatsapp:+14155238886

UNIPILE_DSN=https://your-dsn.unipile.com
UNIPILE_API_KEY=your-api-key

GREEN_API_URL=https://api.green-api.com

OPENROUTER_API_KEY=sk-or-v1-your-key
```

## Support

For issues or questions:
1. Check Supabase function logs
2. Verify webhook URL in third-party service
3. Test connection in dashboard settings
4. Review edge function environment variables

---

**Last Updated:** 2026-04-26

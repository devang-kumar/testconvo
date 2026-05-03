# Webhook Configuration Changes Summary

## 🎯 What Changed

The webhook configuration system has been updated to **automatically generate webhook URLs** based on your Supabase credentials in the `.env` file. You no longer need to manually update webhook URLs throughout the application.

## ✅ Benefits

1. **Single Source of Truth** - Set your Supabase URL once in `.env`
2. **Automatic URL Generation** - All webhook URLs are dynamically constructed
3. **Easy Project Switching** - Change Supabase projects by updating one variable
4. **No Manual Updates** - Webhook URLs update automatically when credentials change
5. **Centralized Management** - All webhook logic in one utility file

## 📝 Changes Made

### 1. Created Webhook Utility (`src/lib/webhooks.ts`)

A new utility file that centralizes webhook URL generation:

```typescript
import { getWebhookUrl } from './lib/webhooks';

// Get any webhook URL dynamically
const twilioUrl = getWebhookUrl('twilio-whatsapp-webhook');
const instagramUrl = getWebhookUrl('unipile-webhook');
```

**Features:**
- Type-safe function names
- Automatic URL construction
- Centralized webhook management
- Easy to extend for new webhooks

### 2. Updated BusinessSettings Component

Changed from hardcoded URLs to dynamic generation:

**Before:**
```typescript
const twilioWebhookUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/twilio-whatsapp-webhook`;
```

**After:**
```typescript
const twilioWebhookUrl = getWebhookUrl('twilio-whatsapp-webhook');
```

### 3. Enhanced `.env.example`

Added documentation explaining webhook URL generation:

```env
# NOTE: Webhook URLs are automatically constructed as:
#   {VITE_SUPABASE_URL}/functions/v1/{function-name}
# Example: https://your-project-ref.supabase.co/functions/v1/twilio-whatsapp-webhook
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
```

### 4. Created Documentation

- **QUICK_WEBHOOK_SETUP.md** - Simple 3-step setup guide
- **WEBHOOK_CONFIGURATION.md** - Comprehensive documentation
- **WEBHOOK_SETUP_CHANGES.md** - This file

## 🔧 How to Use

### For New Projects

1. Copy `.env.example` to `.env`
2. Set your Supabase URL:
   ```env
   VITE_SUPABASE_URL=https://your-project-ref.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key
   ```
3. All webhook URLs are automatically available!

### For Existing Projects

No changes needed! The system automatically reads from your existing `.env` file.

### Switching Supabase Projects

Just update the URL in `.env`:

```env
# Old project
VITE_SUPABASE_URL=https://old-project.supabase.co

# New project
VITE_SUPABASE_URL=https://new-project.supabase.co
```

All webhook URLs automatically update! 🎉

## 📊 Technical Details

### Architecture

```
.env file
  ↓
getSupabaseConfig() (from src/lib/supabase.ts)
  ↓
getWebhookUrl() (from src/lib/webhooks.ts)
  ↓
Component (BusinessSettings.tsx)
  ↓
Display webhook URL to user
```

### Supported Webhooks

All edge functions have corresponding webhook URLs:

| Function | Webhook URL |
|----------|-------------|
| twilio-whatsapp-webhook | `{URL}/functions/v1/twilio-whatsapp-webhook` |
| unipile-webhook | `{URL}/functions/v1/unipile-webhook` |
| ai-chat-response | `{URL}/functions/v1/ai-chat-response` |
| green-api-webhook | `{URL}/functions/v1/green-api-webhook` |
| unipile-whatsapp-callback | `{URL}/functions/v1/unipile-whatsapp-callback` |
| unipile-whatsapp-connect | `{URL}/functions/v1/unipile-whatsapp-connect` |
| unipile-whatsapp-hosted-auth | `{URL}/functions/v1/unipile-whatsapp-hosted-auth` |
| unipile-instagram-connect | `{URL}/functions/v1/unipile-instagram-connect` |
| unipile-list-accounts | `{URL}/functions/v1/unipile-list-accounts` |
| green-api-setup | `{URL}/functions/v1/green-api-setup` |
| translate-message | `{URL}/functions/v1/translate-message` |

### Configuration Priority

The system reads Supabase configuration in this order:

1. **localStorage** (set via Dashboard Settings)
2. **Environment variables** (`.env` file)
3. **Fallback** (placeholder values)

This allows users to override `.env` settings through the dashboard UI.

## 🔍 Code Examples

### Get a Single Webhook URL

```typescript
import { getWebhookUrl } from './lib/webhooks';

const url = getWebhookUrl('twilio-whatsapp-webhook');
console.log(url);
// Output: https://your-project.supabase.co/functions/v1/twilio-whatsapp-webhook
```

### Get All Webhook URLs

```typescript
import { getAllWebhookUrls } from './lib/webhooks';

const urls = getAllWebhookUrls();
console.log(urls.twilioWhatsApp);
console.log(urls.unipile);
console.log(urls.aiChat);
```

### Get Base Webhook URL

```typescript
import { getWebhookBaseUrl } from './lib/webhooks';

const baseUrl = getWebhookBaseUrl();
console.log(baseUrl);
// Output: https://your-project.supabase.co/functions/v1
```

## 🧪 Testing

### Verify Configuration

1. Check your `.env` file:
   ```bash
   cat .env | grep VITE_SUPABASE_URL
   ```

2. Start the development server:
   ```bash
   npm run dev
   ```

3. Go to Settings → Supabase Configuration
4. Verify "Active URL" shows your Supabase project
5. Check webhook URLs in integration sections

### Test Webhook URLs

1. Copy a webhook URL from the dashboard
2. Test with curl:
   ```bash
   curl -X POST https://your-project.supabase.co/functions/v1/twilio-whatsapp-webhook \
     -H "Content-Type: application/json" \
     -d '{"test": true}'
   ```

## 🐛 Troubleshooting

### Webhook URL is Empty

**Cause:** Supabase URL not configured

**Solution:**
1. Check `.env` file has `VITE_SUPABASE_URL`
2. Restart development server
3. Clear browser cache/localStorage

### Webhook Returns 404

**Cause:** Edge function not deployed

**Solution:**
1. Go to Settings → Supabase Configuration
2. Copy deployment script (Step 2)
3. Run in terminal from project root

### URLs Not Updating

**Cause:** Browser cache or localStorage override

**Solution:**
1. Clear browser localStorage
2. Or use "Reset to Default" in Settings
3. Restart development server

## 📚 Additional Resources

- [Supabase Edge Functions Docs](https://supabase.com/docs/guides/functions)
- [Twilio Webhook Configuration](https://www.twilio.com/docs/usage/webhooks)
- [Unipile Webhook Setup](https://docs.unipile.com/webhooks)

## 🎓 Migration Guide

### If You Have Hardcoded Webhook URLs

**Find and replace:**

```typescript
// Old way ❌
const webhookUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/my-function`;

// New way ✅
import { getWebhookUrl } from './lib/webhooks';
const webhookUrl = getWebhookUrl('my-function');
```

### Adding New Webhooks

1. Add function name to `WebhookFunction` type in `src/lib/webhooks.ts`:
   ```typescript
   export type WebhookFunction = 
     | 'existing-function'
     | 'my-new-function'; // Add here
   ```

2. Use it anywhere:
   ```typescript
   const url = getWebhookUrl('my-new-function');
   ```

## ✨ Summary

This update makes webhook configuration **simpler, more maintainable, and less error-prone**. You now have:

- ✅ Single configuration point (`.env` file)
- ✅ Automatic URL generation
- ✅ Type-safe webhook names
- ✅ Easy project switching
- ✅ Centralized management
- ✅ Comprehensive documentation

---

**Questions?** Check [WEBHOOK_CONFIGURATION.md](./WEBHOOK_CONFIGURATION.md) for detailed documentation.

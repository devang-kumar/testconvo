# 📝 ConvoiQ Quick Reference Card

Keep this handy during deployment!

---

## 🚀 Quick Start (Copy & Paste)

```powershell
# 1. Check prerequisites
.\check-prerequisites.ps1

# 2. Install dependencies
npm install

# 3. Create .env file
cp .env.example .env
# Edit .env with your Supabase credentials

# 4. Login and link Supabase
npx supabase login
npx supabase link --project-ref YOUR_PROJECT_REF

# 5. Setup secrets
.\setup-secrets.ps1

# 6. Deploy backend
.\deploy-supabase.ps1

# 7. Test locally
npm run dev

# 8. Push to GitHub
git init
git add .
git commit -m "Initial deployment"
git remote add origin YOUR_GITHUB_URL
git push -u origin main

# 9. Deploy to Vercel (via web interface)
# https://vercel.com/new
```

---

## 🔑 Required Credentials

### Supabase (Get from: Settings → API)
```
VITE_SUPABASE_URL=https://xxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### OpenRouter (Get from: https://openrouter.ai/keys)
```
OPENROUTER_API_KEY=sk-or-v1-xxxxx
```

### Twilio (Optional - Get from: https://www.twilio.com/console)
```
TWILIO_ACCOUNT_SID=ACxxxxx
TWILIO_AUTH_TOKEN=xxxxx
TWILIO_WHATSAPP_NUMBER=whatsapp:+14155238886
```

---

## 📋 Deployment Checklist

```
□ Node.js 18+ installed
□ Git installed
□ Supabase CLI installed
□ Supabase project created
□ OpenRouter account with credits
□ .env file configured
□ Supabase project linked
□ Secrets configured
□ Database migrations pushed
□ Edge Functions deployed
□ Code pushed to GitHub
□ Deployed to Vercel
□ Environment variables set in Vercel
□ Admin account created
□ Web chat tested
□ WhatsApp configured (optional)
```

---

## 🔗 Important URLs

| Service | URL | Purpose |
|---------|-----|---------|
| Supabase Dashboard | https://supabase.com/dashboard | Backend management |
| Vercel Dashboard | https://vercel.com/dashboard | Frontend hosting |
| OpenRouter | https://openrouter.ai/ | AI API |
| Twilio Console | https://www.twilio.com/console | WhatsApp integration |
| GitHub | https://github.com | Code repository |

---

## 🛠️ Useful Commands

### Supabase
```powershell
# Login
npx supabase login

# Link project
npx supabase link --project-ref YOUR_REF

# Push migrations
npx supabase db push

# Deploy function
npx supabase functions deploy FUNCTION_NAME

# Set secret
npx supabase secrets set KEY=value

# List secrets
npx supabase secrets list

# View logs
npx supabase functions logs FUNCTION_NAME
```

### NPM
```powershell
# Install dependencies
npm install

# Run dev server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Type check
npm run typecheck

# Lint code
npm run lint
```

### Git
```powershell
# Initialize repo
git init

# Add files
git add .

# Commit
git commit -m "message"

# Add remote
git remote add origin URL

# Push
git push -u origin main

# Check status
git status
```

---

## 🔧 Edge Functions List

Deploy these functions:
```
✓ ai-chat-response
✓ translate-message
✓ twilio-whatsapp-webhook
✓ unipile-webhook
✓ green-api-webhook
✓ unipile-whatsapp-connect
✓ unipile-whatsapp-callback
✓ unipile-whatsapp-hosted-auth
✓ unipile-instagram-connect
✓ unipile-list-accounts
✓ green-api-setup
```

---

## 🌐 Webhook URLs

Format: `https://YOUR_PROJECT_REF.supabase.co/functions/v1/FUNCTION_NAME`

### Twilio WhatsApp
```
https://YOUR_PROJECT_REF.supabase.co/functions/v1/twilio-whatsapp-webhook
```

### Unipile
```
https://YOUR_PROJECT_REF.supabase.co/functions/v1/unipile-webhook
```

### Green-API
```
https://YOUR_PROJECT_REF.supabase.co/functions/v1/green-api-webhook
```

---

## 🆘 Troubleshooting Quick Fixes

### "Failed to fetch"
```powershell
# Check environment variables
# Verify in Vercel: Settings → Environment Variables
# Should have: VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY
```

### AI not responding
```powershell
# Check OpenRouter key
npx supabase secrets list

# Verify credits
# Go to: https://openrouter.ai/

# Check logs
npx supabase functions logs ai-chat-response
```

### Build fails
```powershell
# Test locally
npm run build

# Check Node version
node --version  # Should be 18+

# Reinstall dependencies
rm -rf node_modules
npm install
```

### WhatsApp not working
```powershell
# Verify webhook URL in Twilio/Unipile
# Check Edge Function logs
npx supabase functions logs twilio-whatsapp-webhook

# Test webhook manually
curl -X POST https://YOUR_PROJECT.supabase.co/functions/v1/twilio-whatsapp-webhook
```

### Database errors
```powershell
# Verify project is linked
npx supabase link --project-ref YOUR_REF

# Re-push migrations
npx supabase db push

# Check Supabase dashboard for errors
```

---

## 📊 Cost Calculator

### Free Tier
- Supabase: $0 (500MB, 2GB bandwidth)
- Vercel: $0 (100GB bandwidth)
- OpenRouter: ~$0.001-0.01 per message
- **Total**: $0-5/month

### Light Usage (100 messages/day)
- Supabase: $0 (within free tier)
- Vercel: $0 (within free tier)
- OpenRouter: ~$3-10/month
- Twilio: ~$1.50/month
- **Total**: ~$5-15/month

### Medium Usage (500 messages/day)
- Supabase Pro: $25/month
- Vercel: $0 (or $20 for Pro)
- OpenRouter: ~$15-45/month
- Twilio: ~$7.50/month
- **Total**: ~$50-100/month

---

## 🎯 Post-Deployment Tasks

### Immediate (Day 1)
- [ ] Create admin account
- [ ] Complete business profile
- [ ] Add 5-10 FAQs
- [ ] Test web chat
- [ ] Test WhatsApp (if configured)
- [ ] Verify AI responses

### First Week
- [ ] Add products/services
- [ ] Configure business hours
- [ ] Set up auto-responses
- [ ] Test all features
- [ ] Monitor usage and costs
- [ ] Review conversation logs

### Ongoing
- [ ] Update FAQs weekly
- [ ] Review AI responses
- [ ] Monitor API costs
- [ ] Check for updates
- [ ] Backup database monthly
- [ ] Review analytics

---

## 📱 Testing Checklist

### Web Chat
- [ ] Can send messages
- [ ] AI responds correctly
- [ ] Messages save to database
- [ ] Conversation history works
- [ ] Translation works (if multilingual)

### WhatsApp
- [ ] Can receive messages
- [ ] AI responds via WhatsApp
- [ ] Messages appear in dashboard
- [ ] Can reply from dashboard
- [ ] Media messages work

### Dashboard
- [ ] Can login
- [ ] Analytics display
- [ ] Can view conversations
- [ ] Can manage FAQs
- [ ] Can manage products
- [ ] Settings save correctly

---

## 🔐 Security Checklist

- [ ] `.env` not committed to Git
- [ ] Secrets set in Supabase (not in code)
- [ ] RLS policies enabled
- [ ] HTTPS enforced
- [ ] API keys rotated regularly
- [ ] Database backups enabled
- [ ] Access logs monitored

---

## 📞 Support Resources

| Issue | Resource |
|-------|----------|
| Deployment | `DEPLOYMENT_GUIDE.md` |
| Quick Start | `DEPLOY_NOW.md` |
| Webhooks | `QUICK_WEBHOOK_SETUP.md` |
| Supabase | https://supabase.com/docs |
| Vercel | https://vercel.com/docs |
| OpenRouter | https://openrouter.ai/docs |
| Twilio | https://www.twilio.com/docs |

---

## 💡 Pro Tips

1. **Test locally first** - Run `npm run dev` before deploying
2. **Use free tiers** - Start free, upgrade when needed
3. **Monitor costs daily** - Check OpenRouter usage
4. **Keep secrets safe** - Never commit `.env`
5. **Backup regularly** - Export database monthly
6. **Check logs often** - Supabase Dashboard → Logs
7. **Update FAQs** - Based on common questions
8. **Use staging** - Create separate project for testing

---

## 🎓 Learning Resources

### Beginner
- Start with: `START_HERE.md`
- Follow: `DEPLOY_NOW.md`
- Use: All provided scripts

### Intermediate
- Read: `DEPLOYMENT_GUIDE.md`
- Understand: Database schema
- Customize: AI prompts and settings

### Advanced
- Review: Edge Function code
- Modify: Database migrations
- Add: Custom features

---

## 📈 Monitoring Dashboard URLs

After deployment, bookmark these:

```
Your App:
https://your-app.vercel.app

Supabase Dashboard:
https://supabase.com/dashboard/project/YOUR_REF

Vercel Dashboard:
https://vercel.com/your-username/your-project

OpenRouter Usage:
https://openrouter.ai/activity

Twilio Console:
https://www.twilio.com/console
```

---

## ⚡ Emergency Commands

### Rollback deployment
```powershell
# In Vercel dashboard: Deployments → Previous → Promote to Production
```

### Reset database
```powershell
# WARNING: This deletes all data!
npx supabase db reset
```

### Redeploy function
```powershell
npx supabase functions deploy FUNCTION_NAME --no-verify-jwt
```

### View real-time logs
```powershell
npx supabase functions logs FUNCTION_NAME --follow
```

---

**Print this page and keep it handy during deployment!**

**Version**: 1.0.0  
**Last Updated**: May 3, 2026

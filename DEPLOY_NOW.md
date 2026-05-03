# 🚀 Deploy ConvoiQ NOW - Quick Start

This is your **fastest path** to deploying ConvoiQ. Follow these steps in order.

---

## ⚡ 5-Minute Quick Start

### Step 1: Check Prerequisites (2 minutes)

```powershell
# Run the prerequisites checker
.\check-prerequisites.ps1
```

If anything is missing, install it:
- **Node.js 18+**: https://nodejs.org/
- **Git**: https://git-scm.com/
- **Supabase CLI**: `npm install -g supabase`

Then run:
```powershell
npm install
```

### Step 2: Create Supabase Project (2 minutes)

1. Go to https://supabase.com/dashboard
2. Click **"New Project"**
3. Fill in:
   - Name: `ConvoiQ`
   - Database Password: (save this!)
   - Region: (closest to you)
4. Wait ~2 minutes for project creation

### Step 3: Get Your Credentials (1 minute)

1. In Supabase, go to **Settings** → **API**
2. Copy:
   - **Project URL** (e.g., `https://xxxxx.supabase.co`)
   - **anon public** key (long JWT token)

3. Create `.env` file:
```powershell
cp .env.example .env
```

4. Edit `.env` and paste your credentials:
```env
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

---

## 🔧 Backend Deployment (10 minutes)

### Step 1: Link to Supabase

```powershell
# Login to Supabase
npx supabase login

# Link your project (get project-ref from your Supabase URL)
npx supabase link --project-ref your-project-ref
```

### Step 2: Get OpenRouter API Key

1. Go to https://openrouter.ai/keys
2. Sign up and create a key
3. Add $5-10 credits to your account
4. Copy the key (starts with `sk-or-v1-`)

### Step 3: Configure Secrets

```powershell
# Run the interactive secrets setup
.\setup-secrets.ps1
```

Or manually:
```powershell
npx supabase secrets set OPENROUTER_API_KEY=sk-or-v1-your-key
```

### Step 4: Deploy Everything

```powershell
# Run the automated deployment script
.\deploy-supabase.ps1
```

This will:
- ✅ Push all database migrations
- ✅ Deploy all Edge Functions
- ✅ Verify everything is working

---

## 🌐 Frontend Deployment (5 minutes)

### Option A: Deploy to Vercel (Recommended)

1. **Push to GitHub**:
```powershell
git init
git add .
git commit -m "Initial deployment"
git remote add origin https://github.com/your-username/convoiq.git
git push -u origin main
```

2. **Deploy to Vercel**:
   - Go to https://vercel.com/new
   - Import your GitHub repository
   - Add environment variables:
     - `VITE_SUPABASE_URL`
     - `VITE_SUPABASE_ANON_KEY`
   - Click **Deploy**

3. **Done!** You'll get a URL like: `https://convoiq-xxxxx.vercel.app`

### Option B: Deploy to Netlify

1. Push to GitHub (same as above)
2. Go to https://app.netlify.com/start
3. Import repository
4. Build settings:
   - Build command: `npm run build`
   - Publish directory: `dist`
5. Add environment variables
6. Deploy

---

## ✅ Test Your Deployment (5 minutes)

### 1. Create Admin Account
1. Go to your deployed URL
2. Click **"Sign Up"**
3. Create your account
4. Complete business setup

### 2. Test Web Chat
1. Go to **Dashboard** → **Customer Demo**
2. Send a message: "Hello"
3. Verify AI responds

### 3. Configure Settings
1. Go to **Settings** → **AI Configuration**
2. Verify OpenRouter key is working
3. Add some FAQs in **FAQ Manager**

---

## 📱 Add WhatsApp (Optional - 10 minutes)

### Easiest: Twilio Sandbox

1. **Create Twilio Account**: https://www.twilio.com/try-twilio
2. **Get Sandbox Number**:
   - Go to **Messaging** → **Try it out** → **Send a WhatsApp message**
   - Follow instructions to join sandbox
3. **Get Credentials**:
   - Account SID (on dashboard)
   - Auth Token (click "Show")
4. **Set Webhook**:
   - In Twilio Console: **Messaging** → **Settings** → **WhatsApp sandbox settings**
   - Set "When a message comes in" to:
     ```
     https://your-project-ref.supabase.co/functions/v1/twilio-whatsapp-webhook
     ```
5. **Configure in Supabase**:
```powershell
npx supabase secrets set TWILIO_ACCOUNT_SID=ACxxxxx
npx supabase secrets set TWILIO_AUTH_TOKEN=your-token
npx supabase secrets set TWILIO_WHATSAPP_NUMBER=whatsapp:+14155238886
```

6. **Test**: Send a WhatsApp message to your Twilio number!

---

## 🎉 You're Live!

Your ConvoiQ platform is now deployed and ready to use!

### What You Have:
- ✅ AI-powered chatbot
- ✅ Web chat interface
- ✅ Admin dashboard
- ✅ Analytics and reporting
- ✅ Multi-language support
- ✅ WhatsApp integration (if configured)

### Next Steps:
1. **Add Content**:
   - Add FAQs in **FAQ Manager**
   - Add products in **Products Manager**
   - Configure business hours

2. **Customize**:
   - Set AI tone and personality
   - Configure auto-responses
   - Set up offers and promotions

3. **Monitor**:
   - Check conversations daily
   - Review AI responses
   - Monitor API usage

---

## 📊 Cost Breakdown

### Free Tier (Perfect for Testing)
- Supabase: Free (500MB, 2GB bandwidth)
- Vercel: Free (100GB bandwidth)
- OpenRouter: ~$0.001-0.01 per message
- **Total**: $0-5/month

### Production (1000 messages/month)
- Supabase Pro: $25/month
- Vercel Pro: $20/month (optional)
- OpenRouter: ~$10-30/month
- Twilio: ~$5/month
- **Total**: ~$40-80/month

---

## 🆘 Troubleshooting

### "Failed to fetch" errors
- Check environment variables in Vercel
- Verify Supabase URL and key are correct

### AI not responding
- Check OpenRouter API key: `npx supabase secrets list`
- Verify you have credits in OpenRouter
- Check Edge Function logs in Supabase Dashboard

### WhatsApp not working
- Verify webhook URL in Twilio/Unipile
- Check Edge Function logs
- Test webhook with curl

### Build fails
- Run `npm run build` locally to test
- Check Node.js version (18+)
- Verify all dependencies installed

---

## 📚 Additional Resources

- **Full Guide**: `DEPLOYMENT_GUIDE.md` - Complete step-by-step instructions
- **Checklist**: `DEPLOYMENT_CHECKLIST.md` - Track your progress
- **Setup Guide**: `SETUP_GUIDE.md` - Alternative setup instructions
- **Webhook Setup**: `QUICK_WEBHOOK_SETUP.md` - Webhook configuration

---

## 🔗 Important Links

- **Supabase Dashboard**: https://supabase.com/dashboard
- **Vercel Dashboard**: https://vercel.com/dashboard
- **OpenRouter Dashboard**: https://openrouter.ai/
- **Twilio Console**: https://www.twilio.com/console

---

## 💡 Pro Tips

1. **Start with free tiers** - Test everything before upgrading
2. **Monitor costs** - Check OpenRouter usage daily at first
3. **Backup your data** - Export database regularly
4. **Use staging** - Create a separate Supabase project for testing
5. **Keep secrets safe** - Never commit `.env` to Git

---

## 🎯 Deployment Timeline

- **Prerequisites**: 5 minutes
- **Backend Setup**: 10 minutes
- **Frontend Deploy**: 5 minutes
- **Testing**: 5 minutes
- **WhatsApp (optional)**: 10 minutes

**Total**: 25-35 minutes from start to finish!

---

**Ready to deploy?** Start with `.\check-prerequisites.ps1` and follow the steps above!

**Need help?** Check the troubleshooting section or review the full `DEPLOYMENT_GUIDE.md`.

**Version**: 1.0.0  
**Last Updated**: May 3, 2026

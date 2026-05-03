# 🗺️ ConvoiQ Deployment Flowchart

Visual guide to deploying ConvoiQ step-by-step.

---

## 📊 Deployment Flow

```
┌─────────────────────────────────────────────────────────────┐
│                     START DEPLOYMENT                         │
└─────────────────────┬───────────────────────────────────────┘
                      │
                      ▼
┌─────────────────────────────────────────────────────────────┐
│  STEP 1: CHECK PREREQUISITES                                 │
│  ────────────────────────────────────────────────────────   │
│  Run: .\check-prerequisites.ps1                             │
│                                                              │
│  ✓ Node.js 18+                                              │
│  ✓ Git                                                       │
│  ✓ Supabase CLI                                             │
│  ✓ npm install                                              │
└─────────────────────┬───────────────────────────────────────┘
                      │
                      ▼
┌─────────────────────────────────────────────────────────────┐
│  STEP 2: CREATE ACCOUNTS                                     │
│  ────────────────────────────────────────────────────────   │
│  Required:                                                   │
│  • Supabase (https://supabase.com)                          │
│  • Vercel (https://vercel.com)                              │
│  • OpenRouter (https://openrouter.ai)                       │
│  • GitHub (https://github.com)                              │
│                                                              │
│  Optional (for WhatsApp):                                    │
│  • Twilio (https://twilio.com)                              │
└─────────────────────┬───────────────────────────────────────┘
                      │
                      ▼
┌─────────────────────────────────────────────────────────────┐
│  STEP 3: CREATE SUPABASE PROJECT                            │
│  ────────────────────────────────────────────────────────   │
│  1. Go to Supabase Dashboard                                │
│  2. Click "New Project"                                     │
│  3. Name: ConvoiQ                                           │
│  4. Set database password (SAVE IT!)                        │
│  5. Choose region                                           │
│  6. Wait ~2 minutes                                         │
└─────────────────────┬───────────────────────────────────────┘
                      │
                      ▼
┌─────────────────────────────────────────────────────────────┐
│  STEP 4: GET CREDENTIALS                                     │
│  ────────────────────────────────────────────────────────   │
│  From Supabase → Settings → API:                            │
│  • Project URL                                              │
│  • anon public key                                          │
│                                                              │
│  From OpenRouter → Keys:                                     │
│  • API Key (sk-or-v1-...)                                   │
│  • Add $5-10 credits                                        │
└─────────────────────┬───────────────────────────────────────┘
                      │
                      ▼
┌─────────────────────────────────────────────────────────────┐
│  STEP 5: CONFIGURE ENVIRONMENT                              │
│  ────────────────────────────────────────────────────────   │
│  1. cp .env.example .env                                    │
│  2. Edit .env with your credentials:                        │
│     VITE_SUPABASE_URL=...                                   │
│     VITE_SUPABASE_ANON_KEY=...                              │
└─────────────────────┬───────────────────────────────────────┘
                      │
                      ▼
┌─────────────────────────────────────────────────────────────┐
│  STEP 6: LINK TO SUPABASE                                   │
│  ────────────────────────────────────────────────────────   │
│  npx supabase login                                         │
│  npx supabase link --project-ref your-project-ref           │
└─────────────────────┬───────────────────────────────────────┘
                      │
                      ▼
┌─────────────────────────────────────────────────────────────┐
│  STEP 7: CONFIGURE SECRETS                                  │
│  ────────────────────────────────────────────────────────   │
│  Run: .\setup-secrets.ps1                                   │
│                                                              │
│  Or manually:                                                │
│  npx supabase secrets set OPENROUTER_API_KEY=...            │
│  npx supabase secrets set TWILIO_ACCOUNT_SID=... (optional) │
└─────────────────────┬───────────────────────────────────────┘
                      │
                      ▼
┌─────────────────────────────────────────────────────────────┐
│  STEP 8: DEPLOY BACKEND                                     │
│  ────────────────────────────────────────────────────────   │
│  Run: .\deploy-supabase.ps1                                 │
│                                                              │
│  This will:                                                  │
│  ✓ Push database migrations                                 │
│  ✓ Deploy all Edge Functions                               │
│  ✓ Verify deployment                                        │
└─────────────────────┬───────────────────────────────────────┘
                      │
                      ▼
┌─────────────────────────────────────────────────────────────┐
│  STEP 9: TEST LOCALLY (Optional but Recommended)            │
│  ────────────────────────────────────────────────────────   │
│  npm run dev                                                │
│  Open: http://localhost:5173                                │
│  Test: Sign up and send a message                           │
└─────────────────────┬───────────────────────────────────────┘
                      │
                      ▼
┌─────────────────────────────────────────────────────────────┐
│  STEP 10: PUSH TO GITHUB                                    │
│  ────────────────────────────────────────────────────────   │
│  git init                                                    │
│  git add .                                                   │
│  git commit -m "Initial deployment"                         │
│  git remote add origin https://github.com/user/repo.git     │
│  git push -u origin main                                    │
└─────────────────────┬───────────────────────────────────────┘
                      │
                      ▼
┌─────────────────────────────────────────────────────────────┐
│  STEP 11: DEPLOY TO VERCEL                                  │
│  ────────────────────────────────────────────────────────   │
│  1. Go to https://vercel.com/new                            │
│  2. Import your GitHub repository                           │
│  3. Framework: Vite                                         │
│  4. Add environment variables:                              │
│     • VITE_SUPABASE_URL                                     │
│     • VITE_SUPABASE_ANON_KEY                                │
│  5. Click "Deploy"                                          │
│  6. Wait ~3 minutes                                         │
└─────────────────────┬───────────────────────────────────────┘
                      │
                      ▼
┌─────────────────────────────────────────────────────────────┐
│  STEP 12: VERIFY DEPLOYMENT                                 │
│  ────────────────────────────────────────────────────────   │
│  1. Open your Vercel URL                                    │
│  2. Sign up for admin account                               │
│  3. Complete business setup                                 │
│  4. Test web chat                                           │
│  5. Verify AI responds                                      │
└─────────────────────┬───────────────────────────────────────┘
                      │
                      ▼
        ┌─────────────┴─────────────┐
        │                           │
        ▼                           ▼
┌──────────────────┐      ┌──────────────────┐
│  SKIP WHATSAPP   │      │  ADD WHATSAPP    │
│  (Optional)      │      │  (Recommended)   │
└────────┬─────────┘      └────────┬─────────┘
         │                         │
         │                         ▼
         │         ┌─────────────────────────────────────────┐
         │         │  CONFIGURE TWILIO                       │
         │         │  ─────────────────────────────────────  │
         │         │  1. Create Twilio account               │
         │         │  2. Get WhatsApp sandbox                │
         │         │  3. Set webhook URL:                    │
         │         │     https://[project].supabase.co/      │
         │         │     functions/v1/twilio-whatsapp-webhook│
         │         │  4. Configure secrets                   │
         │         │  5. Test with WhatsApp message          │
         │         └────────┬────────────────────────────────┘
         │                  │
         └──────────────────┘
                      │
                      ▼
┌─────────────────────────────────────────────────────────────┐
│  STEP 13: FINAL CONFIGURATION                               │
│  ────────────────────────────────────────────────────────   │
│  In your dashboard:                                          │
│  ✓ Add FAQs                                                 │
│  ✓ Add products/services                                    │
│  ✓ Configure AI settings                                    │
│  ✓ Set business hours                                       │
│  ✓ Test all features                                        │
└─────────────────────┬───────────────────────────────────────┘
                      │
                      ▼
┌─────────────────────────────────────────────────────────────┐
│                    🎉 DEPLOYMENT COMPLETE! 🎉                │
│                                                              │
│  Your ConvoiQ platform is now live and ready to use!        │
│                                                              │
│  ✅ AI chatbot working                                       │
│  ✅ Web chat interface                                       │
│  ✅ Admin dashboard                                          │
│  ✅ Analytics                                                │
│  ✅ WhatsApp (if configured)                                 │
└─────────────────────────────────────────────────────────────┘
```

---

## 🔀 Decision Points

### Do you have all prerequisites?
- **YES** → Continue to Step 2
- **NO** → Install missing items, run `.\check-prerequisites.ps1`

### Did backend deployment succeed?
- **YES** → Continue to frontend deployment
- **NO** → Check logs, verify credentials, retry

### Do you want WhatsApp integration?
- **YES** → Follow Twilio/Unipile setup
- **NO** → Skip to final configuration

### Is everything working?
- **YES** → 🎉 You're done!
- **NO** → Check troubleshooting guide

---

## ⏱️ Time Estimates

| Step | Time | Difficulty |
|------|------|------------|
| Prerequisites | 5 min | Easy |
| Create Accounts | 5 min | Easy |
| Supabase Setup | 10 min | Medium |
| Backend Deploy | 5 min | Easy |
| Frontend Deploy | 5 min | Easy |
| Testing | 5 min | Easy |
| WhatsApp (optional) | 10 min | Medium |
| **Total** | **25-35 min** | **Easy** |

---

## 🎯 Success Criteria

After completing all steps, you should have:

✅ **Backend**
- Supabase project created
- Database tables created
- Edge Functions deployed
- Secrets configured

✅ **Frontend**
- Code on GitHub
- Deployed to Vercel
- Environment variables set
- Site accessible

✅ **Functionality**
- Admin account created
- AI responding to messages
- Dashboard working
- No errors in logs

✅ **Optional**
- WhatsApp connected
- Messages flowing
- Webhooks working

---

## 🆘 Troubleshooting Decision Tree

```
Problem: Deployment failed
│
├─ Backend issues?
│  ├─ Database migration failed
│  │  └─ Check: Supabase project linked?
│  │     └─ Run: npx supabase link
│  │
│  ├─ Edge Function failed
│  │  └─ Check: Secrets set correctly?
│  │     └─ Run: npx supabase secrets list
│  │
│  └─ Connection error
│     └─ Check: Internet connection
│        └─ Verify: Supabase project is active
│
├─ Frontend issues?
│  ├─ Build failed
│  │  └─ Check: Node.js version 18+?
│  │     └─ Run: npm run build locally
│  │
│  ├─ Environment variables
│  │  └─ Check: Variables set in Vercel?
│  │     └─ Verify: Correct values from Supabase
│  │
│  └─ "Failed to fetch"
│     └─ Check: CORS settings
│        └─ Verify: Supabase URL correct
│
└─ WhatsApp issues?
   ├─ Messages not received
   │  └─ Check: Webhook URL correct?
   │     └─ Verify: In Twilio/Unipile dashboard
   │
   └─ AI not responding
      └─ Check: OpenRouter API key?
         └─ Verify: Credits available
```

---

## 📚 Quick Reference

### Important Commands
```powershell
# Check prerequisites
.\check-prerequisites.ps1

# Setup secrets
.\setup-secrets.ps1

# Deploy backend
.\deploy-supabase.ps1

# Test locally
npm run dev

# Build for production
npm run build
```

### Important URLs
- Supabase: https://supabase.com/dashboard
- Vercel: https://vercel.com/dashboard
- OpenRouter: https://openrouter.ai/
- Twilio: https://www.twilio.com/console

### Important Files
- `.env` - Local environment variables
- `vercel.json` - Vercel configuration
- `package.json` - Dependencies
- `vite.config.ts` - Build configuration

---

## 🎓 Learning Path

### Beginner
1. Follow `DEPLOY_NOW.md` exactly
2. Use all provided scripts
3. Don't modify code yet
4. Test thoroughly

### Intermediate
1. Read `DEPLOYMENT_GUIDE.md`
2. Understand each step
3. Customize settings
4. Add your own FAQs

### Advanced
1. Review code structure
2. Customize Edge Functions
3. Add new features
4. Optimize performance

---

**Ready to start?** Go to `START_HERE.md` or `DEPLOY_NOW.md`!

**Version**: 1.0.0  
**Last Updated**: May 3, 2026

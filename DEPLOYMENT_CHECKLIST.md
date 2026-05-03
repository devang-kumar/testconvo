# ✅ ConvoiQ Deployment Checklist

Use this checklist to ensure you complete all deployment steps correctly.

---

## 📋 Pre-Deployment

- [ ] Node.js 18+ installed
- [ ] Git installed
- [ ] Supabase CLI installed (`npm install -g supabase`)
- [ ] GitHub account created
- [ ] Supabase account created
- [ ] Vercel account created
- [ ] OpenRouter account created

---

## 🔧 Local Setup

- [ ] Project cloned/downloaded
- [ ] Dependencies installed (`npm install`)
- [ ] `.env` file created from `.env.example`
- [ ] Local dev server runs (`npm run dev`)

---

## ☁️ Supabase Configuration

- [ ] Supabase project created
- [ ] Project URL copied to `.env`
- [ ] Anon key copied to `.env`
- [ ] Project linked (`npx supabase link`)
- [ ] Database migrations pushed (`npx supabase db push`)
- [ ] OpenRouter API key obtained
- [ ] OpenRouter account funded ($5-10)
- [ ] OpenRouter secret set (`npx supabase secrets set OPENROUTER_API_KEY=...`)
- [ ] All Edge Functions deployed:
  - [ ] `ai-chat-response`
  - [ ] `translate-message`
  - [ ] `twilio-whatsapp-webhook`
  - [ ] `unipile-webhook`
  - [ ] `green-api-webhook`
  - [ ] `unipile-whatsapp-connect`
  - [ ] `unipile-whatsapp-callback`
  - [ ] `unipile-whatsapp-hosted-auth`
  - [ ] `unipile-instagram-connect`
  - [ ] `unipile-list-accounts`
  - [ ] `green-api-setup`

---

## 🚀 Vercel Deployment

- [ ] Code pushed to GitHub
- [ ] Repository imported to Vercel
- [ ] Framework preset set to "Vite"
- [ ] Environment variables added:
  - [ ] `VITE_SUPABASE_URL`
  - [ ] `VITE_SUPABASE_ANON_KEY`
- [ ] First deployment successful
- [ ] Production URL accessible
- [ ] Custom domain configured (optional)

---

## 📱 WhatsApp Integration (Choose One)

### Option A: Twilio
- [ ] Twilio account created
- [ ] WhatsApp sandbox activated
- [ ] Account SID obtained
- [ ] Auth Token obtained
- [ ] Webhook URL configured in Twilio
- [ ] Secrets set in Supabase:
  - [ ] `TWILIO_ACCOUNT_SID`
  - [ ] `TWILIO_AUTH_TOKEN`
  - [ ] `TWILIO_WHATSAPP_NUMBER`

### Option B: Unipile
- [ ] Unipile account created
- [ ] API Key obtained
- [ ] DSN obtained
- [ ] Webhook URL configured in Unipile
- [ ] Secrets set in Supabase:
  - [ ] `UNIPILE_API_KEY`
  - [ ] `UNIPILE_DSN`

### Option C: Green-API
- [ ] Green-API account created
- [ ] Instance ID obtained
- [ ] API Token obtained
- [ ] Configured in dashboard

---

## ✅ Testing & Verification

- [ ] Admin account created
- [ ] Business profile completed
- [ ] Web chat tested and working
- [ ] AI responds to test messages
- [ ] WhatsApp integration tested (if configured)
- [ ] Messages appear in dashboard
- [ ] AI responses are appropriate
- [ ] Translation working (if multilingual)

---

## 📊 Configuration

- [ ] AI model selected in settings
- [ ] Response tone configured
- [ ] Business hours set
- [ ] At least 5 FAQs added
- [ ] Products/services added (if applicable)
- [ ] Offers configured (if applicable)
- [ ] Subscription plan selected

---

## 🔒 Security & Monitoring

- [ ] Database RLS policies verified
- [ ] API keys secured (not in code)
- [ ] Supabase dashboard bookmarked
- [ ] Vercel dashboard bookmarked
- [ ] OpenRouter dashboard bookmarked
- [ ] Usage monitoring set up
- [ ] Billing alerts configured

---

## 📚 Documentation

- [ ] Deployment guide reviewed
- [ ] Webhook URLs documented
- [ ] API keys stored securely (password manager)
- [ ] Team members granted access
- [ ] Support contacts saved

---

## 🎉 Go Live

- [ ] All tests passing
- [ ] No errors in logs
- [ ] Performance acceptable
- [ ] Backup plan in place
- [ ] Monitoring active
- [ ] Ready to handle real customers!

---

## 📞 Emergency Contacts

**Supabase Support**: https://supabase.com/support  
**Vercel Support**: https://vercel.com/support  
**OpenRouter Support**: https://openrouter.ai/docs  
**Twilio Support**: https://www.twilio.com/help

---

## 🔄 Regular Maintenance

### Daily
- [ ] Check conversation logs
- [ ] Monitor AI response quality
- [ ] Review customer feedback

### Weekly
- [ ] Check API usage and costs
- [ ] Update FAQs based on common questions
- [ ] Review and respond to escalated conversations

### Monthly
- [ ] Review and optimize AI prompts
- [ ] Update products/offers
- [ ] Check for dependency updates
- [ ] Review security logs

---

**Deployment Date**: _______________  
**Deployed By**: _______________  
**Production URL**: _______________  
**Supabase Project**: _______________

---

**Status**: 
- [ ] In Progress
- [ ] Testing
- [ ] Production Ready
- [ ] Live

**Notes**:
_______________________________________
_______________________________________
_______________________________________

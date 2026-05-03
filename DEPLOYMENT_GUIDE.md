# 🚀 ConvoiQ Complete Deployment Guide

This guide will walk you through deploying ConvoiQ from scratch to production. Follow each step carefully.

---

## 📋 Table of Contents

1. [Prerequisites](#prerequisites)
2. [Local Development Setup](#local-development-setup)
3. [Supabase Backend Setup](#supabase-backend-setup)
4. [Frontend Deployment (Vercel)](#frontend-deployment-vercel)
5. [WhatsApp Integration](#whatsapp-integration)
6. [Testing & Verification](#testing--verification)
7. [Troubleshooting](#troubleshooting)

---

## 🎯 Prerequisites

### Required Accounts
Create accounts on these platforms (all have free tiers):

1. **[Supabase](https://supabase.com)** - Backend & Database
2. **[Vercel](https://vercel.com)** - Frontend Hosting
3. **[OpenRouter](https://openrouter.ai)** - AI API
4. **[GitHub](https://github.com)** - Code Repository

### Optional Accounts (for WhatsApp)
5. **[Twilio](https://www.twilio.com)** - WhatsApp Integration (Easiest)
6. **[Unipile](https://unipile.com)** - Alternative WhatsApp/Instagram
7. **[Green-API](https://green-api.com)** - Another WhatsApp option

### Required Software
- **Node.js 18+** - [Download](https://nodejs.org/)
- **Git** - [Download](https://git-scm.com/)
- **Supabase CLI** - Install with: `npm install -g supabase`

---

## 💻 Local Development Setup

### Step 1: Clone and Install

```bash
# Navigate to your project directory
cd ConvoiQ-handover-update

# Install dependencies
npm install
```

### Step 2: Create Environment File

```bash
# Copy the example environment file
cp .env.example .env
```

**Don't fill in the values yet** - we'll get them from Supabase in the next section.

---

## ☁️ Supabase Backend Setup

### Step 1: Create Supabase Project

1. Go to [Supabase Dashboard](https://supabase.com/dashboard)
2. Click **"New Project"**
3. Fill in:
   - **Name**: ConvoiQ
   - **Database Password**: (Save this securely!)
   - **Region**: Choose closest to your users
4. Click **"Create new project"** (takes ~2 minutes)

### Step 2: Get Your Credentials

1. In your Supabase project, go to **Settings** → **API**
2. Copy these values:
   - **Project URL** (looks like: `https://xxxxx.supabase.co`)
   - **anon public** key (long JWT token)

3. Update your `.env` file:
```env
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### Step 3: Link Your Local Project to Supabase

```bash
# Login to Supabase CLI
npx supabase login

# Link to your project (get project-ref from your Supabase URL)
npx supabase link --project-ref your-project-ref
```

When prompted, enter your **database password** from Step 1.

### Step 4: Push Database Migrations

```bash
# This creates all tables, functions, and security policies
npx supabase db push
```

You should see output like:
```
Applying migration 20260403164227_create_convoiq_schema.sql...
Applying migration 20260407074739_add_sales_features.sql...
...
Finished supabase db push.
```

### Step 5: Get OpenRouter API Key

1. Go to [OpenRouter Keys](https://openrouter.ai/keys)
2. Sign up/Login
3. Click **"Create Key"**
4. Copy the key (starts with `sk-or-v1-`)
5. Add $5-10 credits to your account

### Step 6: Set Supabase Secrets

These are server-side secrets that Edge Functions will use:

```bash
# Set OpenRouter API key
npx supabase secrets set OPENROUTER_API_KEY=sk-or-v1-your-key-here

# Optional: Set Unipile credentials (if using)
npx supabase secrets set UNIPILE_API_KEY=your-unipile-key
npx supabase secrets set UNIPILE_DSN=https://your-dsn.unipile.com

# Optional: Set Twilio credentials (if using)
npx supabase secrets set TWILIO_ACCOUNT_SID=ACxxxxx
npx supabase secrets set TWILIO_AUTH_TOKEN=your-token
npx supabase secrets set TWILIO_WHATSAPP_NUMBER=whatsapp:+14155238886
```

### Step 7: Deploy Edge Functions

Deploy all the serverless functions:

```bash
# Deploy AI chat response function
npx supabase functions deploy ai-chat-response

# Deploy translation function
npx supabase functions deploy translate-message

# Deploy WhatsApp webhooks
npx supabase functions deploy twilio-whatsapp-webhook
npx supabase functions deploy unipile-webhook
npx supabase functions deploy green-api-webhook

# Deploy Unipile setup functions
npx supabase functions deploy unipile-whatsapp-connect
npx supabase functions deploy unipile-whatsapp-callback
npx supabase functions deploy unipile-whatsapp-hosted-auth
npx supabase functions deploy unipile-instagram-connect
npx supabase functions deploy unipile-list-accounts
npx supabase functions deploy green-api-setup
```

### Step 8: Test Locally

```bash
# Start the development server
npm run dev
```

Open http://localhost:5173 in your browser. You should see the ConvoiQ login page!

---

## 🌐 Frontend Deployment (Vercel)

### Step 1: Push to GitHub

```bash
# Initialize git (if not already done)
git init

# Add all files
git add .

# Commit
git commit -m "Initial ConvoiQ deployment"

# Create a new repository on GitHub, then:
git remote add origin https://github.com/your-username/convoiq.git
git branch -M main
git push -u origin main
```

### Step 2: Deploy to Vercel

1. Go to [Vercel Dashboard](https://vercel.com/dashboard)
2. Click **"Add New..."** → **"Project"**
3. Import your GitHub repository
4. Configure:
   - **Framework Preset**: Vite
   - **Root Directory**: `./` (leave as is)
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`

### Step 3: Add Environment Variables in Vercel

In the **Environment Variables** section, add:

```
VITE_SUPABASE_URL = https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY = eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### Step 4: Deploy

1. Click **"Deploy"**
2. Wait 2-3 minutes for the build to complete
3. You'll get a URL like: `https://convoiq-xxxxx.vercel.app`

### Step 5: Set Custom Domain (Optional)

1. In Vercel project settings, go to **Domains**
2. Add your custom domain
3. Follow DNS configuration instructions

---

## 📱 WhatsApp Integration

Choose ONE of these options:

### Option A: Twilio (Recommended - Easiest)

#### 1. Create Twilio Account
- Go to [Twilio Console](https://www.twilio.com/console)
- Sign up and verify your account

#### 2. Get WhatsApp Sandbox
- Go to **Messaging** → **Try it out** → **Send a WhatsApp message**
- Follow instructions to join the sandbox
- Note your sandbox number (e.g., `whatsapp:+14155238886`)

#### 3. Get Credentials
- **Account SID**: Found on Twilio Console dashboard
- **Auth Token**: Click "Show" on dashboard

#### 4. Configure Webhook in Twilio
- In Twilio Console, go to **Messaging** → **Settings** → **WhatsApp sandbox settings**
- Set **"When a message comes in"** to:
  ```
  https://your-project-ref.supabase.co/functions/v1/twilio-whatsapp-webhook
  ```
- Method: **POST**
- Click **Save**

#### 5. Update Supabase Secrets
```bash
npx supabase secrets set TWILIO_ACCOUNT_SID=ACxxxxx
npx supabase secrets set TWILIO_AUTH_TOKEN=your-token
npx supabase secrets set TWILIO_WHATSAPP_NUMBER=whatsapp:+14155238886
```

#### 6. Configure in Dashboard
- Login to your deployed ConvoiQ app
- Go to **Settings** → **Integrations**
- Enable **Twilio WhatsApp**
- Enter your credentials
- Click **Save**

### Option B: Unipile (More Features)

#### 1. Create Unipile Account
- Go to [Unipile Dashboard](https://app.unipile.com)
- Sign up for an account

#### 2. Get API Credentials
- Go to **Settings** → **API Keys**
- Copy your **API Key** and **DSN**

#### 3. Configure Webhook
- In Unipile dashboard, set webhook URL to:
  ```
  https://your-project-ref.supabase.co/functions/v1/unipile-webhook
  ```

#### 4. Update Supabase Secrets
```bash
npx supabase secrets set UNIPILE_API_KEY=your-key
npx supabase secrets set UNIPILE_DSN=https://your-dsn.unipile.com
```

#### 5. Connect WhatsApp
- In ConvoiQ dashboard, go to **Settings** → **Integrations**
- Click **Connect WhatsApp via Unipile**
- Follow the QR code scanning process

### Option C: Green-API (Alternative)

#### 1. Create Green-API Account
- Go to [Green-API](https://green-api.com)
- Create account and get instance

#### 2. Configure in Dashboard
- Get your **Instance ID** and **API Token**
- In ConvoiQ, go to **Settings** → **Integrations**
- Enable **Green-API**
- Enter credentials

---

## ✅ Testing & Verification

### 1. Create Admin Account
1. Go to your deployed URL
2. Click **"Sign Up"**
3. Create your admin account
4. Complete the business setup form

### 2. Test Web Chat
1. Go to **Dashboard** → **Customer Demo**
2. Send a test message
3. Verify AI responds correctly

### 3. Test WhatsApp (if configured)
1. Send a WhatsApp message to your configured number
2. Check **Dashboard** → **Conversations**
3. Verify message appears and AI responds

### 4. Configure AI Settings
1. Go to **Settings** → **AI Configuration**
2. Set your preferred:
   - AI Model (default: `meta-llama/llama-3.2-3b-instruct:free`)
   - Response tone
   - Language preferences

### 5. Add FAQs and Products
1. Go to **FAQ Manager** and add common questions
2. Go to **Products** and add your catalog
3. Test that AI uses this information in responses

---

## 🔧 Troubleshooting

### Issue: "Failed to fetch" errors

**Solution**: Check that your Supabase URL and anon key are correct in Vercel environment variables.

### Issue: AI not responding

**Solutions**:
1. Verify OpenRouter API key is set: `npx supabase secrets list`
2. Check you have credits in OpenRouter account
3. Check Edge Function logs in Supabase Dashboard → Edge Functions → Logs

### Issue: WhatsApp messages not received

**Solutions**:
1. Verify webhook URL is correct in Twilio/Unipile
2. Check Edge Function logs for errors
3. Ensure secrets are set correctly
4. Test webhook with a simple curl:
   ```bash
   curl -X POST https://your-project-ref.supabase.co/functions/v1/twilio-whatsapp-webhook \
     -H "Content-Type: application/json" \
     -d '{"test": "message"}'
   ```

### Issue: Database connection errors

**Solution**: 
1. Verify you ran `npx supabase db push`
2. Check RLS policies are enabled
3. Verify anon key has correct permissions

### Issue: Build fails on Vercel

**Solutions**:
1. Check Node.js version (should be 18+)
2. Verify all dependencies installed: `npm install`
3. Test build locally: `npm run build`
4. Check Vercel build logs for specific errors

---

## 📊 Post-Deployment Checklist

- [ ] Supabase project created and linked
- [ ] Database migrations pushed successfully
- [ ] All Edge Functions deployed
- [ ] OpenRouter API key configured and funded
- [ ] Frontend deployed to Vercel
- [ ] Environment variables set in Vercel
- [ ] Admin account created
- [ ] Business profile configured
- [ ] WhatsApp integration tested (if applicable)
- [ ] Web chat tested and working
- [ ] AI responses working correctly
- [ ] FAQs and products added
- [ ] Custom domain configured (optional)

---

## 💰 Cost Breakdown

### Free Tier (Testing)
- **Supabase**: Free (500MB database, 2GB bandwidth)
- **Vercel**: Free (100GB bandwidth)
- **OpenRouter**: Pay-as-you-go (~$0.001-0.01 per message)
- **Total**: ~$0-5/month for testing

### Production (1000 messages/month)
- **Supabase Pro**: $25/month
- **Vercel Pro**: $20/month (optional)
- **OpenRouter**: ~$10-30/month
- **Twilio**: ~$0.005/message = $5/month
- **Total**: ~$40-80/month

---

## 🎉 You're Live!

Congratulations! Your ConvoiQ platform is now deployed and ready to handle customer conversations.

### Next Steps:
1. Monitor usage in Supabase Dashboard
2. Check AI costs in OpenRouter Dashboard
3. Review conversations and improve FAQs
4. Set up billing for customers (if applicable)
5. Configure custom domain
6. Set up monitoring and alerts

### Support Resources:
- **Supabase Docs**: https://supabase.com/docs
- **Vercel Docs**: https://vercel.com/docs
- **OpenRouter Docs**: https://openrouter.ai/docs
- **Project Documentation**: See other .md files in this repository

---

**Need Help?** Check the other documentation files:
- `QUICK_WEBHOOK_SETUP.md` - Webhook configuration
- `SETUP_GUIDE.md` - Alternative setup guide
- `README.md` - Project overview
- `FINAL_STATUS.md` - Current project status

**Version**: 1.0.0  
**Last Updated**: May 3, 2026

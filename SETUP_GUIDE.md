# 🚀 ConvoiQ - Definitive Setup Guide

Welcome to the **ConvoiQ** setup guide. This document will walk you through the process of deploying your AI-powered multi-channel chatbot platform from scratch.

---

## 🛠 Prerequisites

Ensure you have created accounts on the following platforms:
- **[Supabase](https://supabase.com)** (Database & AI Edge Functions)
- **[Vercel](https://vercel.com)** (Frontend Hosting)
- **[OpenRouter](https://openrouter.ai)** (AI Model Provider)
- **[Unipile](https://unipile.com)** (WhatsApp/Instagram Connectivity)

---

## 📦 Phase 1: Code & Environment Setup

1. **Clone/Download** the source code to your local machine.
2. **Install Dependencies**:
   ```bash
   npm install
   ```
3. **Configure Environment Variables**:
   Copy the template file to create your local environment file:
   ```bash
   cp .env.example .env
   ```
   Open `.env` and fill in your `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` from your Supabase project settings.

---

## ☁️ Phase 2: Supabase Backend Configuration

1. **Initialize Database**:
   - Go to your **Supabase Dashboard**.
   - Open the **SQL Editor**.
   - Run the scripts found in `supabase/migrations/` in order (or use `supabase db push` via the CLI).
2. **Deploy Edge Functions**:
   Using the Supabase CLI, deploy the AI and integration logic:
   ```bash
   supabase functions deploy ai-chat-response
   supabase functions deploy translate-message
   supabase functions deploy unipile-webhook
   ```
3. **Set Backend Secrets**:
   Run these commands to securely store your API keys in Supabase:
   ```bash
   supabase secrets set OPENROUTER_API_KEY=your_key
   supabase secrets set UNIPILE_API_KEY=your_key
   supabase secrets set UNIPILE_DSN=your_dsn
   ```

---

## 🚀 Phase 3: Deployment (Vercel)

1. **Connect to Vercel**:
   - Push your code to a private GitHub repository.
   - Import the repository into Vercel.
2. **Environment Variables**:
   - In Vercel Project Settings, add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
3. **Deploy**: Click **Deploy** and wait for the build to finish.

---

## 🔗 Phase 4: Platform Integrations

### 1. WhatsApp (via Unipile)
- In the Unipile dashboard, set your **Webhook URL** to:
  `https://[YOUR_PROJECT_ID].supabase.co/functions/v1/unipile-webhook`
- Connect your WhatsApp account via the Unipile dashboard.

### 2. AI Responses
- Ensure your **OpenRouter** account has credits.
- The system is pre-configured to use `Llama 3.2` for fast and accurate responses.

---

## ✅ Final Launch Checklist

- [ ] All environment variables are set in Vercel.
- [ ] Database migrations are pushed to Supabase.
- [ ] Edge Functions are deployed and secrets are set.
- [ ] Webhook URL is configured in Unipile.
- [ ] You have signed up as the **First Admin** in your new app.

---

### 📞 Support & Maintenance
Regularly monitor your API usage on OpenRouter and Supabase to ensure uninterrupted service. For technical updates, refer to the `package.json` for dependency versions.

**Congratulations! Your ConvoiQ platform is now live.**

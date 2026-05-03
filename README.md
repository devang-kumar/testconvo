# 🚀 ConvoiQ - AI-Powered Multi-Channel Chatbot Platform

ConvoiQ is a production-ready AI chatbot platform that automates customer service across multiple channels. Built with React, TypeScript, and Supabase, it provides intelligent responses, multi-language support, and comprehensive analytics.

## ✨ Features

- 🤖 **AI-Powered Responses** - Intelligent chatbot using OpenRouter API
- 💬 **Multi-Channel Support** - WhatsApp (Twilio & Meta), Web Chat
- 🌍 **Multi-Language** - Automatic translation for global customers
- 📊 **Analytics Dashboard** - Track conversations, response times, and satisfaction
- 📚 **FAQ Management** - Easy-to-manage knowledge base
- 🛍️ **Product Catalog** - Showcase products and offers
- 💳 **Subscription System** - Built-in billing and plans
- 🔒 **Secure** - Row-level security with Supabase Auth

## 📋 Quick Links

- **🚀 [Quick Start Guide](QUICK_START.md)** - Get started in 30 minutes
- **🔗 [Webhook Configuration](QUICK_WEBHOOK_SETUP.md)** - Simple webhook setup guide
- **📖 [Complete Handover Guide](CLIENT_HANDOVER_GUIDE.md)** - Detailed deployment instructions
- **✅ [Deployment Checklist](DEPLOYMENT_CHECKLIST.md)** - Step-by-step checklist
- **📦 [Handover Summary](HANDOVER_SUMMARY.md)** - Project overview and handover details
- **🔧 [Webhook Documentation](WEBHOOK_CONFIGURATION.md)** - Detailed webhook configuration

## 🛠️ Technology Stack

- **Frontend:** React 18 + TypeScript + Vite + Tailwind CSS
- **Backend:** Supabase (PostgreSQL + Edge Functions)
- **AI:** OpenRouter API
- **Hosting:** Vercel (recommended)
- **WhatsApp:** Twilio or Meta Business API

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- Supabase account
- OpenRouter API key
- (Optional) Twilio or Meta WhatsApp account

### Quick Setup

1. **Clone and Install**
   ```bash
   git clone <repository-url>
   cd ConvoiQ-main
   npm install
   ```

2. **Configure Environment**
   ```bash
   cp .env.example .env
   # Edit .env with your credentials
   ```

3. **Setup Database**
   ```bash
   npx supabase link --project-ref your-project-ref
   npx supabase db push
   ```

4. **Run Locally**
   ```bash
   npm run dev
   ```

5. **Deploy Edge Functions**
   ```bash
   npx supabase functions deploy ai-chat-response
   npx supabase functions deploy translate-message
   npx supabase functions deploy twilio-whatsapp-webhook
   ```

For detailed instructions, see [QUICK_START.md](QUICK_START.md)

## 📦 Deployment

### Recommended: Vercel + Supabase

1. **Push to GitHub**
   ```bash
   git add .
   git commit -m "Initial deployment"
   git push origin main
   ```

2. **Deploy to Vercel**
   - Go to https://vercel.com
   - Import your GitHub repository
   - Add environment variables
   - Deploy

3. **Use Deployment Script**
   ```bash
   # Linux/Mac
   chmod +x deploy.sh
   ./deploy.sh

   # Windows
   .\deploy.ps1
   ```

For complete deployment guide, see [CLIENT_HANDOVER_GUIDE.md](CLIENT_HANDOVER_GUIDE.md)

## 🔑 Environment Variables

Required variables (see `.env.example` for complete list):

```env
# Supabase
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key

# OpenRouter (Required for AI)
OPENROUTER_API_KEY=sk-or-v1-xxxxx

# Twilio WhatsApp (Optional)
TWILIO_ACCOUNT_SID=ACxxxxx
TWILIO_AUTH_TOKEN=xxxxx
TWILIO_WHATSAPP_NUMBER=whatsapp:+14155238886
```

## 📱 WhatsApp Integration

### Option 1: Twilio (Easier)
1. Create account at https://www.twilio.com
2. Get Account SID and Auth Token
3. Configure in Dashboard Settings
4. Set webhook URL in Twilio Console

### Option 2: Meta Business API (More Features)
1. Create app at https://developers.facebook.com
2. Get Phone Number ID and Access Token
3. Configure in Dashboard Settings
4. Verify webhook URL

See [CLIENT_HANDOVER_GUIDE.md](CLIENT_HANDOVER_GUIDE.md) for detailed setup instructions.

## 🤖 AI Configuration

1. Get API key from https://openrouter.ai/keys
2. Add to `.env` file or Dashboard Settings
3. Choose AI model and tone in Settings
4. Test with a message

## 📊 Project Structure

```
ConvoiQ-main/
├── src/
│   ├── components/       # React components
│   │   ├── Auth/        # Login/Signup
│   │   ├── Dashboard/   # Main dashboard
│   │   ├── Customer/    # Customer-facing
│   │   └── Pricing/     # Pricing page
│   ├── contexts/        # React contexts
│   ├── lib/            # Utilities
│   └── services/       # External services
├── supabase/
│   ├── functions/      # Edge Functions
│   └── migrations/     # Database migrations
├── docs/               # Documentation
└── deploy scripts      # Deployment automation
```

## 🧪 Testing

```bash
# Run development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## 📚 Documentation

- **[QUICK_START.md](QUICK_START.md)** - 30-minute setup guide
- **[CLIENT_HANDOVER_GUIDE.md](CLIENT_HANDOVER_GUIDE.md)** - Complete deployment guide
- **[DEPLOYMENT_CHECKLIST.md](DEPLOYMENT_CHECKLIST.md)** - Deployment checklist
- **[HANDOVER_SUMMARY.md](HANDOVER_SUMMARY.md)** - Project handover summary
- **[INSTAGRAM_REMOVAL_SUMMARY.md](INSTAGRAM_REMOVAL_SUMMARY.md)** - Recent changes

## 💰 Cost Estimate

### Free Tier (Testing)
- Supabase: Free up to 500MB
- Vercel: Free for personal projects
- OpenRouter: Pay-as-you-go (~$0.001/message)

### Production (1000 conversations/month)
- Supabase Pro: $25/month
- Vercel Pro: $20/month (optional)
- OpenRouter: ~$10-30/month
- Twilio: ~$0.005/message
- **Total: ~$55-75/month**

## 🔒 Security

- ✅ Row Level Security (RLS) enabled
- ✅ Secure authentication with Supabase Auth
- ✅ Environment variables for sensitive data
- ✅ HTTPS enforced
- ✅ Input validation and sanitization

## 🤝 Contributing

This is a client project. For modifications:
1. Create a feature branch
2. Make your changes
3. Test thoroughly
4. Submit for review

## 📄 License

Proprietary - All rights reserved

## 📞 Support

For deployment assistance or questions:
- See documentation in `/docs`
- Check [CLIENT_HANDOVER_GUIDE.md](CLIENT_HANDOVER_GUIDE.md)
- Contact: [Your contact information]

## 🎉 Ready to Deploy?

1. Read [QUICK_START.md](QUICK_START.md) for a 30-minute setup
2. Follow [DEPLOYMENT_CHECKLIST.md](DEPLOYMENT_CHECKLIST.md)
3. Use deployment scripts: `./deploy.sh` or `.\deploy.ps1`
4. Go live! 🚀

---

**Version:** 1.0.0  
**Status:** Production Ready ✅  
**Last Updated:** April 22, 2026

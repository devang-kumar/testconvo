# ConvoiQ - AI-Powered Multi-Channel Chatbot

A production-ready AI chatbot platform that automates customer service across multiple channels.

## Features

- 🤖 AI-powered responses using OpenRouter
- 💬 Multi-channel support (Web Chat, WhatsApp)
- 🌍 Multi-language translation
- 📊 Analytics dashboard
- 📚 FAQ management
- 🛍️ Product catalog
- 💳 Subscription billing

## Tech Stack

- **Frontend**: React + TypeScript + Vite + Tailwind CSS
- **Backend**: Supabase (PostgreSQL + Edge Functions)
- **AI**: OpenRouter API
- **Hosting**: Vercel
- **WhatsApp**: Twilio

## Quick Start

### Prerequisites

- Node.js 18+
- Supabase account
- Vercel account
- OpenRouter API key
- Twilio account (for WhatsApp)

### Installation

1. **Clone and install**
```bash
npm install
```

2. **Configure environment**
```bash
cp .env.example .env
# Edit .env with your credentials
```

3. **Link to Supabase**
```bash
npx supabase link --project-ref your-project-ref
npx supabase db push
```

4. **Deploy Edge Functions**
```bash
npx supabase functions deploy ai-chat-response
npx supabase functions deploy translate-message
npx supabase functions deploy twilio-whatsapp-webhook
```

5. **Run locally**
```bash
npm run dev
```

6. **Deploy to Vercel**
```bash
git push origin main
# Then import to Vercel
```

## Environment Variables

Required variables in `.env`:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

Configure in Supabase secrets:
```bash
npx supabase secrets set OPENROUTER_API_KEY=your-key
npx supabase secrets set TWILIO_ACCOUNT_SID=your-sid
npx supabase secrets set TWILIO_AUTH_TOKEN=your-token
npx supabase secrets set TWILIO_WHATSAPP_NUMBER=whatsapp:+14155238886
```

## WhatsApp Setup

1. Create Twilio account
2. Get WhatsApp sandbox number
3. Configure webhook URL in Twilio:
   ```
   https://your-project.supabase.co/functions/v1/twilio-whatsapp-webhook
   ```
4. Add credentials in dashboard Settings → Integrations

## Project Structure

```
├── src/
│   ├── components/     # React components
│   ├── contexts/       # React contexts
│   └── lib/           # Utilities
├── supabase/
│   ├── functions/     # Edge Functions
│   └── migrations/    # Database migrations
└── package.json
```

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Lint code

## Configuration

After deployment:

1. Sign up for admin account
2. Complete business setup
3. Go to Settings → Integrations
4. Add OpenRouter API key
5. Configure Twilio WhatsApp
6. Add FAQs and products

## Support

For issues or questions, check the Supabase logs:
- Dashboard → Edge Functions → Logs

## License

Proprietary - All rights reserved

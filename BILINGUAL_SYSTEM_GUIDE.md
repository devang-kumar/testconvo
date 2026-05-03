# 🌐 Bilingual System Guide

## Overview

ConvoiQ's bilingual system automatically detects customer language and translates conversations so you can manage customers in multiple languages while viewing everything in your preferred language.

---

## How It Works

### 1. Customer Sends Message

```
Customer (Hindi): "नमस्ते, मुझे आपके उत्पादों के बारे में जानना है"
                    ↓
              [Language Detection]
                    ↓
              Detected: Hindi
                    ↓
         [Translate to Business Language]
                    ↓
Business sees (English): "Hello, I want to know about your products"
```

**Database Storage:**
- `content`: "Hello, I want to know about your products" (Business language)
- `translated_content`: "नमस्ते, मुझे आपके उत्पादों के बारे में जानना है" (Original)
- `detected_language`: "Hindi"
- `original_language`: "Hindi"

---

### 2. AI Generates Response

```
AI generates response in customer's language (Hindi)
                    ↓
AI Response (Hindi): "नमस्ते! हमारे पास कई उत्पाद हैं..."
                    ↓
         [Translate to Business Language]
                    ↓
Business sees (English): "Hello! We have many products..."
```

**Database Storage:**
- `content`: "Hello! We have many products..." (Business language)
- `translated_content`: "नमस्ते! हमारे पास कई उत्पाद हैं..." (Customer language)
- `detected_language`: "Hindi"
- `original_language`: "English" (AI generated in business language first)

---

### 3. Dashboard Display

**What Business Owner Sees:**

```
┌─────────────────────────────────────────────────────────┐
│ Customer: राज कुमार                    🌐 Hindi         │
│ ┌─────────────────────────────────────────────────────┐ │
│ │ 🌐 Bilingual Mode: Customer speaks Hindi, you see  │ │
│ │ messages in English. Original messages shown below. │ │
│ └─────────────────────────────────────────────────────┘ │
├─────────────────────────────────────────────────────────┤
│                                                         │
│ 👤 Customer:                                            │
│ ┌─────────────────────────────────────────────────────┐ │
│ │ Hello, I want to know about your products           │ │
│ │ ─────────────────────────────────────────────────── │ │
│ │ 📝 Original (Hindi):                                │ │
│ │ नमस्ते, मुझे आपके उत्पादों के बारे में जानना है    │ │
│ └─────────────────────────────────────────────────────┘ │
│                                                         │
│                                            🤖 AI Reply: │
│ ┌─────────────────────────────────────────────────────┐ │
│ │ Hello! We have many products available...           │ │
│ │ ─────────────────────────────────────────────────── │ │
│ │ 📝 Original (Hindi):                                │ │
│ │ नमस्ते! हमारे पास कई उत्पाद हैं...                  │ │
│ └─────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────┘
```

---

## Supported Languages

- English
- Hindi (हिंदी)
- Tamil (தமிழ்)
- Telugu (తెలుగు)
- Kannada (ಕನ್ನಡ)
- Malayalam (മലയാളം)
- Marathi (मराठी)
- Gujarati (ગુજરાતી)
- Punjabi (ਪੰਜਾਬੀ)
- Arabic (العربية)
- Thai (ไทย)
- Chinese (中文)

---

## Configuration

### Set Your Preferred Language

1. Go to **Dashboard** → **Settings**
2. Find **"Preferred Language"** dropdown
3. Select your language (e.g., English)
4. Click **"Save Changes"**

**This is the language you'll see all conversations in!**

---

## Message Flow Architecture

### Customer Message Flow

```
1. Customer sends WhatsApp message in Hindi
   ↓
2. Webhook receives message
   ↓
3. Detect language: Hindi
   ↓
4. Translate to business language (English)
   ↓
5. Store in database:
   - content: English (for business)
   - translated_content: Hindi (original)
   - detected_language: Hindi
   ↓
6. Generate AI response in Hindi
   ↓
7. Translate AI response to English
   ↓
8. Store AI message:
   - content: English (for business)
   - translated_content: Hindi (sent to customer)
   - detected_language: Hindi
   ↓
9. Send Hindi response to customer via WhatsApp
```

---

## Database Schema

### Messages Table

```sql
CREATE TABLE messages (
  id uuid PRIMARY KEY,
  conversation_id uuid REFERENCES conversations(id),
  sender_type text NOT NULL, -- 'customer', 'ai', 'business'
  content text NOT NULL, -- Business language (what owner sees)
  translated_content text, -- Original language (what was actually sent/received)
  detected_language text, -- Language detected/used
  original_language text, -- Original language before translation
  created_at timestamptz DEFAULT now()
);
```

### Customers Table

```sql
CREATE TABLE customers (
  id uuid PRIMARY KEY,
  business_id uuid REFERENCES businesses(id),
  phone text,
  name text,
  preferred_language text, -- Detected from first message
  created_at timestamptz DEFAULT now()
);
```

### Businesses Table

```sql
CREATE TABLE businesses (
  id uuid PRIMARY KEY,
  name text NOT NULL,
  preferred_language text DEFAULT 'English', -- Owner's language
  openrouter_api_key text, -- For AI responses
  created_at timestamptz DEFAULT now()
);
```

---

## Edge Functions

### 1. twilio-whatsapp-webhook

**Handles incoming messages:**

```typescript
// Detect customer language
const detectedLanguage = detectLanguage(messageBody);

// Translate to business language
const translatedForBusiness = await translateMessage(
  messageBody,
  detectedLanguage,
  businessLanguage
);

// Store message
await supabase.from('messages').insert({
  conversation_id: conversationId,
  sender_type: 'customer',
  content: translatedForBusiness, // Business sees this
  translated_content: messageBody, // Original customer message
  detected_language: detectedLanguage,
  original_language: detectedLanguage
});
```

---

### 2. ai-chat-response

**Generates AI responses:**

```typescript
// Generate AI response in customer's language
const aiResponse = await generateOpenRouterResponse(
  message,
  businessConfig,
  customerLanguage // AI responds in customer's language
);

// Translate to business language for dashboard
const translatedForBusiness = await translateMessage(
  aiResponse,
  customerLanguage,
  businessLanguage
);

// Store AI message
await supabase.from('messages').insert({
  conversation_id: conversationId,
  sender_type: 'ai',
  content: translatedForBusiness, // Business sees this
  translated_content: aiResponse, // Customer receives this
  detected_language: customerLanguage,
  original_language: businessLanguage
});

// Send to customer in their language
await sendWhatsAppMessage(customerPhone, aiResponse);
```

---

### 3. translate-message

**Translates text between languages:**

```typescript
export async function translateMessage(
  text: string,
  sourceLanguage: string,
  targetLanguage: string
): Promise<string> {
  // Uses OpenRouter AI for translation
  const prompt = `Translate this ${sourceLanguage} text to ${targetLanguage}: ${text}`;
  
  const response = await openRouterAPI.translate(prompt);
  
  return response.translatedText;
}
```

---

## Frontend Display Logic

### ConversationDetail.tsx

```typescript
// Display logic
const displayContent = message.content; // Business language
const originalContent = message.translated_content; // Original language
const hasTranslation = originalContent && originalContent !== displayContent;
const isDifferentLanguage = message.detected_language !== business.preferred_language;

// Show main message in business language
<p>{displayContent}</p>

// Show original message preview if translated
{hasTranslation && isDifferentLanguage && (
  <div>
    <p>📝 Original ({message.detected_language}):</p>
    <p>{originalContent}</p>
  </div>
)}
```

---

## Testing the Bilingual System

### Test Scenario 1: Hindi Customer

1. **Set your preferred language to English** (Settings)
2. **Send WhatsApp message in Hindi:**
   ```
   नमस्ते, मुझे आपके उत्पादों के बारे में जानना है
   ```
3. **Expected Dashboard Display:**
   ```
   Customer Message (English):
   "Hello, I want to know about your products"
   
   📝 Original (Hindi):
   "नमस्ते, मुझे आपके उत्पादों के बारे में जानना है"
   ```
4. **Expected WhatsApp Reply (Hindi):**
   ```
   नमस्ते! हमारे पास कई उत्पाद उपलब्ध हैं...
   ```
5. **Expected Dashboard Display of AI Reply:**
   ```
   AI Reply (English):
   "Hello! We have many products available..."
   
   📝 Original (Hindi):
   "नमस्ते! हमारे पास कई उत्पाद उपलब्ध हैं..."
   ```

---

### Test Scenario 2: Tamil Customer

1. **Set your preferred language to English**
2. **Send WhatsApp message in Tamil:**
   ```
   வணக்கம், உங்கள் விலைகள் என்ன?
   ```
3. **Expected Dashboard Display:**
   ```
   Customer Message (English):
   "Hello, what are your prices?"
   
   📝 Original (Tamil):
   "வணக்கம், உங்கள் விலைகள் என்ன?"
   ```
4. **Expected WhatsApp Reply (Tamil):**
   ```
   வணக்கம்! எங்கள் விலைகள்: [product list]
   ```

---

## Language Detection Logic

### Character-Based Detection

```typescript
function detectLanguage(text: string): string {
  // Hindi
  if (/[\u0900-\u097F]/.test(text)) return 'Hindi';
  
  // Tamil
  if (/[\u0B80-\u0BFF]/.test(text)) return 'Tamil';
  
  // Telugu
  if (/[\u0C00-\u0C7F]/.test(text)) return 'Telugu';
  
  // Kannada
  if (/[\u0C80-\u0CFF]/.test(text)) return 'Kannada';
  
  // Malayalam
  if (/[\u0D00-\u0D7F]/.test(text)) return 'Malayalam';
  
  // Gujarati
  if (/[\u0A80-\u0AFF]/.test(text)) return 'Gujarati';
  
  // Punjabi
  if (/[\u0A00-\u0A7F]/.test(text)) return 'Punjabi';
  
  // Arabic
  if (/[\u0600-\u06FF]/.test(text)) return 'Arabic';
  
  // Thai
  if (/[\u0E00-\u0E7F]/.test(text)) return 'Thai';
  
  // Chinese
  if (/[\u4E00-\u9FFF]/.test(text)) return 'Chinese';
  
  // Default
  return 'English';
}
```

---

## Troubleshooting

### Issue: Messages not translating

**Check:**
1. OpenRouter API key is set (Settings)
2. OpenRouter account has credits
3. `translate-message` Edge Function is deployed:
   ```bash
   npx supabase functions deploy translate-message
   ```

---

### Issue: Wrong language detected

**Cause:** Mixed language text or short messages

**Solution:**
- Language detection works best with 3+ words
- Avoid mixing languages in single message
- First message sets customer's preferred language

---

### Issue: Dashboard shows original language instead of business language

**Check:**
1. Business preferred language is set (Settings)
2. Translation function is working
3. Check Edge Function logs:
   ```bash
   npx supabase functions logs twilio-whatsapp-webhook --follow
   ```

---

### Issue: Customer receives wrong language

**Check:**
1. Customer's `preferred_language` in database
2. AI is generating response in correct language
3. Check AI logs:
   ```bash
   npx supabase functions logs ai-chat-response --follow
   ```

---

## Best Practices

### 1. Set Preferred Language First

Before receiving any messages, set your preferred language in Settings. This ensures all conversations are translated to your language from the start.

### 2. Monitor First Message

The first message from a customer determines their preferred language. Make sure language detection is working correctly.

### 3. Check Translations

Periodically check the original messages to ensure translations are accurate. Click on the "Original" preview in the dashboard.

### 4. Use Clear Language

Encourage customers to use clear, complete sentences for better language detection and translation.

### 5. Test Multiple Languages

Test your chatbot with different languages to ensure the bilingual system works correctly for all supported languages.

---

## API Costs

### Translation Costs

- **OpenRouter API:** ~$0.001 per translation
- **Average conversation:** 10 messages = $0.01
- **1000 conversations:** ~$10

### Optimization

- Translations are cached per conversation
- FAQ answers are pre-translated
- Only customer-AI messages are translated
- Business-to-customer messages use customer's language directly

---

## Future Enhancements

### Planned Features

1. **Manual Language Override:** Allow business to manually set customer language
2. **Translation History:** View all translations for a message
3. **Multi-Language FAQs:** Store FAQs in multiple languages
4. **Language Analytics:** Track which languages customers use most
5. **Custom Translations:** Edit AI translations before sending
6. **Voice Message Translation:** Transcribe and translate voice messages

---

## Summary

✅ **Automatic language detection**  
✅ **Real-time translation**  
✅ **Dashboard in your language**  
✅ **Customers receive messages in their language**  
✅ **Original message preview**  
✅ **12+ languages supported**  
✅ **Seamless bilingual conversations**  

---

**Last Updated:** April 25, 2026  
**Version:** 1.0  
**Status:** Production Ready

import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, apikey, x-client-info",
};

interface ChatRequest {
  message: string;
  businessId: string;
  conversationId: string;
  detectedLanguage?: string;
}

interface BusinessConfig {
  name: string;
  business_type: string;
  country: string;
  currency: string;
  contact_phone: string | null;
  contact_email: string;
  address: string | null;
  ai_tone: string;
  preferred_language: string;
  openrouter_api_key?: string | null;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    let body: any;
    try {
      body = await req.json();
    } catch (e) {
      console.error('[ai-chat] Failed to parse request JSON:', e);
      return new Response(JSON.stringify({ success: false, error: "Invalid JSON body" }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { message, businessId, conversationId, detectedLanguage }: ChatRequest = body;

    if (!message || !businessId) {
      console.error('[ai-chat] Missing required fields:', { message: !!message, businessId: !!businessId });
      return new Response(JSON.stringify({ success: false, error: "Missing message or businessId" }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    console.log(`[ai-chat] Processing message for business ${businessId}... Language: ${detectedLanguage}`);

    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    const { data: business } = await supabaseClient
      .from("businesses")
      .select("*")
      .eq("id", businessId)
      .single();

    if (!business) {
      throw new Error("Business not found");
    }

    const config: BusinessConfig = business;

    // Fetch business context
    const { data: products } = await supabaseClient
      .from("products_services")
      .select("*")
      .eq("business_id", businessId)
      .eq("is_active", true);

    const { data: offers } = await supabaseClient
      .from("offers")
      .select("*")
      .eq("business_id", businessId)
      .eq("is_active", true);

    const { data: faqs } = await supabaseClient
      .from("faqs")
      .select("*")
      .eq("business_id", businessId);

    // Get conversation history
    const { data: conversationHistory } = await supabaseClient
      .from("messages")
      .select("sender_type, content, original_content")
      .eq("conversation_id", conversationId)
      .order("created_at", { ascending: false })
      .limit(10);

    let response: string = '';

    console.log('[ai-chat] Processing message:', message);

    // STEP 1: Check FAQs first (highest priority)
    const faqMatch = findFAQMatch(message, faqs || []);
    
    if (faqMatch) {
      console.log('[ai-chat] FAQ match found:', faqMatch.question);
      response = faqMatch.answer;
    } else {
      // STEP 2: Use AI for generic questions
      const openrouterApiKey = config.openrouter_api_key || Deno.env.get("OPENROUTER_API_KEY");
      
      console.log('[ai-chat] No FAQ match, using AI');
      
      if (openrouterApiKey) {
        console.log('[ai-chat] Using OpenRouter AI');
        response = await generateOpenRouterResponse(
          message,
          config,
          products || [],
          offers || [],
          faqs || [],
          conversationHistory || [],
          openrouterApiKey,
          detectedLanguage || 'English'
        );
      } else {
        console.log('[ai-chat] Using rule-based AI');
        response = generateRuleBasedResponse(
          message,
          config,
          products || [],
          offers || [],
          faqs || []
        );
      }
    }

    // Ensure we have a response
    if (!response || response.trim() === '') {
      console.error('[ai-chat] Empty response generated, using fallback');
      response = getGreeting(config.name, config.ai_tone);
    }

    // ── Bilingual Support: Ensure response is in user's language ─────────────
    if (detectedLanguage && detectedLanguage !== 'English' && response) {
      try {
        console.log(`[ai-chat] Translating response to user language: ${detectedLanguage}`);
        const { data: transData, error: transErr } = await supabaseClient.functions.invoke('translate-message', {
          body: {
            text: response,
            targetLanguage: detectedLanguage,
            sourceLanguage: 'English'
          }
        });

        if (!transErr && transData?.success) {
          response = transData.translatedText;
          console.log(`[ai-chat] Translated response to ${detectedLanguage}: ${response}`);
        }
      } catch (transErr) {
        console.error('[ai-chat] Response translation failed', transErr);
      }
    }

    // ── Send Message to Platform ───────────────────────────────────────────
    const provider = body.provider || business.whatsapp_provider;
    
    if (provider === 'green-api') {
      const idInstance = business.green_api_id_instance;
      const apiToken = business.green_api_token;
      const apiUrl = (business.green_api_url || 'https://api.green-api.com').replace(/\/$/, '');
      
      const { data: conversation } = await supabaseClient
        .from('conversations')
        .select('customer_id')
        .eq('id', conversationId)
        .single();
      
      const chatId = conversation?.customer_id;

      if (idInstance && apiToken && chatId) {
        console.log(`[ai-chat] Sending via Green-API at ${apiUrl} to ${chatId}...`);
        try {
          const sendRes = await fetch(`${apiUrl}/waInstance${idInstance}/sendMessage/${apiToken}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ chatId, message: response })
          });
          if (!sendRes.ok) {
            const errorText = await sendRes.text();
            console.error('[ai-chat] Green-API send failed:', errorText);
          } else {
            console.log('[ai-chat] ✅ Green-API message sent');
          }
        } catch (err) {
          console.error('[ai-chat] Green-API error:', err);
        }
      }
    } else if (provider === 'twilio') {
      const accountSid = business.twilio_account_sid;
      const authToken = business.twilio_auth_token;
      const from = business.twilio_whatsapp_number;
      
      const { data: customer } = await supabaseClient
        .from('conversations')
        .select('customers(phone)')
        .eq('id', conversationId)
        .single();
      
      const to = customer?.customers?.phone;

      if (accountSid && authToken && from && to) {
        console.log(`[ai-chat] Sending via Twilio from ${from} to ${to}...`);
        try {
          const url = `https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`;
          const auth = btoa(`${accountSid}:${authToken}`);
          const formData = new URLSearchParams({
            From: from.startsWith('whatsapp:') ? from : `whatsapp:${from}`,
            To: to.startsWith('whatsapp:') ? to : `whatsapp:${to}`,
            Body: response
          });

          const sendRes = await fetch(url, {
            method: 'POST',
            headers: {
              'Authorization': `Basic ${auth}`,
              'Content-Type': 'application/x-www-form-urlencoded'
            },
            body: formData.toString()
          });

          if (!sendRes.ok) {
            const errorText = await sendRes.text();
            console.error('[ai-chat] Twilio send failed:', errorText);
          } else {
            console.log('[ai-chat] ✅ Twilio message sent');
          }
        } catch (err) {
          console.error('[ai-chat] Twilio error:', err);
        }
      }
    }

    return new Response(JSON.stringify({
      success: true,
      response: response,
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error: any) {
    console.error("[ai-chat] Error:", error);
    return new Response(JSON.stringify({
      success: false,
      error: error.message || "An error occurred",
    }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

// ── FAQ Matching ─────────────────────────────────────────────────────────────

function findFAQMatch(message: string, faqs: any[]): any | null {
  if (!faqs || faqs.length === 0) return null;

  const lowerMessage = message.toLowerCase().trim();
  
  // Remove common words for better matching
  const stopWords = ['what', 'is', 'are', 'the', 'a', 'an', 'how', 'can', 'do', 'does', 'tell', 'me', 'about', 'your'];
  const messageWords = lowerMessage.split(' ').filter(word => !stopWords.includes(word));
  
  let bestMatch = null;
  let highestScore = 0;

  for (const faq of faqs) {
    const lowerQuestion = faq.question.toLowerCase();
    const questionWords = lowerQuestion.split(' ').filter(word => !stopWords.includes(word));
    
    // Calculate similarity score
    let score = 0;
    
    // Exact match
    if (lowerMessage === lowerQuestion) {
      return faq;
    }
    
    // Contains full question
    if (lowerMessage.includes(lowerQuestion) || lowerQuestion.includes(lowerMessage)) {
      score += 10;
    }
    
    // Word matching
    for (const word of messageWords) {
      if (word.length > 3 && lowerQuestion.includes(word)) {
        score += 2;
      }
    }
    
    // Keyword matching
    for (const word of questionWords) {
      if (word.length > 3 && lowerMessage.includes(word)) {
        score += 1;
      }
    }
    
    if (score > highestScore && score >= 3) {
      highestScore = score;
      bestMatch = faq;
    }
  }

  return bestMatch;
}

// ── OpenRouter AI Response ──────────────────────────────────────────────────

async function generateOpenRouterResponse(
  message: string,
  config: BusinessConfig,
  products: any[],
  offers: any[],
  faqs: any[],
  conversationHistory: any[],
  apiKey: string,
  detectedLanguage: string
): Promise<string> {
  const { name, business_type, ai_tone, currency, contact_phone, address } = config;
  const currencySymbol = getCurrencySymbol(currency);

  const productsContext = products.length > 0
    ? `Products/Services:\n${products.map(p => `- ${p.name}${p.price ? ` (${currencySymbol}${p.price})` : ''}: ${p.description || ''}`).join('\n')}`
    : '';

  const offersContext = offers.length > 0
    ? `Current Offers:\n${offers.map(o => `- ${o.title}: ${o.description} (${o.discount_value})`).join('\n')}`
    : '';

  const faqsContext = faqs.length > 0
    ? `FAQs:\n${faqs.map(f => `Q: ${f.question}\nA: ${f.answer}`).join('\n\n')}`
    : '';

  const historyContext = conversationHistory.length > 0
    ? `Recent conversation:\n${conversationHistory.reverse().map(h => `${h.sender_type}: ${h.original_content || h.content}`).join('\n')}`
    : '';

  const systemPrompt = `You are an AI assistant for ${name}, a ${business_type} business.

Business Information:
- Name: ${name}
- Type: ${business_type}
- Contact: ${contact_phone || 'N/A'}
- Address: ${address || 'N/A'}
- Tone: ${ai_tone}
- Currency: ${currency}

${productsContext}

${offersContext}

${faqsContext}

${historyContext}

CRITICAL INSTRUCTIONS:
1. ALWAYS check FAQs first - if the question matches any FAQ, use that exact answer
2. When asked about products/services, ONLY mention products from the list above
3. When asked about prices, ONLY use prices from the products list
4. When asked about offers/discounts, ONLY mention offers from the list above
5. If asked about something not in FAQs/products/offers, politely say you don't have that information and provide contact details
6. Respond in ${detectedLanguage || 'the same language as the user'}
7. Be ${ai_tone === 'formal' ? 'professional and formal' : ai_tone === 'sales' ? 'enthusiastic and persuasive' : 'friendly and casual'}
8. Keep responses concise (2-3 sentences max)
9. NEVER make up products, prices, or information not provided above
10. If customer asks about a specific product, check if it exists in the products list first

Examples:
- Customer: "What products do you have?" → List ONLY products from the products list above
- Customer: "How much is [product]?" → Check products list, give exact price if available
- Customer: "Do you have [product not in list]?" → Say "We don't currently have that. Our available products are: [list from above]"
- Customer asks FAQ question → Give exact FAQ answer
- Customer asks about delivery → Check FAQs for delivery info, if not there say "Please contact ${contact_phone}"`;

  try {
    console.log(`[ai-chat] Calling OpenRouter...`);
    
    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'https://convoiq.app',
        'X-Title': 'ConvoiQ'
      },
      body: JSON.stringify({
        model: 'meta-llama/llama-3.2-3b-instruct',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: message }
        ],
        temperature: 0.7,
        max_tokens: 200,
      }),
    });

    if (response.ok) {
      const data = await response.json();
      const aiResponse = data.choices[0].message.content.trim();
      console.log(`[ai-chat] ✅ Success - Response:`, aiResponse);
      return aiResponse;
    }
    
    const error = await response.json();
    console.error('[ai-chat] OpenRouter failed:', error);
    throw new Error('AI model unavailable');
  } catch (error) {
    console.error('[ai-chat] All AI providers failed:', error);
    console.log('[ai-chat] Falling back to rule-based');
    return generateRuleBasedResponse(message, config, products, offers, faqs);
  }
}

// ── Rule-Based Response ──────────────────────────────────────────────────────

function generateRuleBasedResponse(
  message: string,
  config: BusinessConfig,
  products: any[],
  offers: any[],
  faqs: any[]
): string {
  const lowerMessage = message.toLowerCase();
  const { name, business_type, ai_tone, currency, contact_phone } = config;
  const currencySymbol = getCurrencySymbol(currency);

  // PRIORITY 1: Check FAQs first (exact and fuzzy matching)
  for (const faq of faqs) {
    const lowerQuestion = faq.question.toLowerCase();
    const questionWords = lowerQuestion.split(' ').filter(w => w.length > 3);
    
    // Exact match
    if (lowerMessage.includes(lowerQuestion) || lowerQuestion.includes(lowerMessage)) {
      return faq.answer;
    }
    
    // Fuzzy match - if 2+ keywords match
    let matchCount = 0;
    for (const word of questionWords) {
      if (lowerMessage.includes(word)) matchCount++;
    }
    if (matchCount >= 2) {
      return faq.answer;
    }
  }

  // PRIORITY 2: Greetings
  const greetings = ["hello", "hi", "hey", "good morning", "good afternoon", "hii", "hiii"];
  const isGreeting = greetings.some(g => lowerMessage.includes(g));

  if (isGreeting) {
    const greeting = getGreeting(name, ai_tone);
    if (offers.length > 0) {
      const offer = offers[0];
      return `${greeting} ${offer.title}: ${offer.description}`;
    }
    return greeting;
  }

  // PRIORITY 3: Product/Menu queries
  if (lowerMessage.includes("menu") || lowerMessage.includes("product") || lowerMessage.includes("service") || lowerMessage.includes("item") || lowerMessage.includes("what do you have") || lowerMessage.includes("what do you sell")) {
    if (products.length === 0) {
      return `Please contact us at ${contact_phone || config.contact_email} for our complete menu and pricing.`;
    }

    const productList = products.slice(0, 5).map(p =>
      `${p.name}${p.price ? ` - ${currencySymbol}${p.price}` : ''}`
    ).join(', ');

    const cta = (business_type || '').toLowerCase().includes('restaurant') || (business_type || '').toLowerCase().includes('cafe')
      ? 'Would you like to place an order?'
      : (business_type || '').toLowerCase().includes('salon') || (business_type || '').toLowerCase().includes('spa')
      ? 'Shall I book an appointment for you?'
      : 'Would you like to purchase any of these?';

    return `Here are our available items: ${productList}. ${cta}`;
  }

  // PRIORITY 4: Specific product inquiry
  for (const product of products) {
    if (lowerMessage.includes(product.name.toLowerCase())) {
      let response = `${product.name}`;
      if (product.description) response += ` - ${product.description}`;
      if (product.price) response += `. Price: ${currencySymbol}${product.price}`;
      response += '. Would you like to order this?';
      return response;
    }
  }

  // PRIORITY 5: Pricing queries
  if (lowerMessage.includes("price") || lowerMessage.includes("cost") || lowerMessage.includes("how much")) {
    if (products.length > 0) {
      // Try to find specific product mentioned
      const product = products.find(p => lowerMessage.includes(p.name.toLowerCase()));
      
      if (product && product.price) {
        return `${product.name} is priced at ${currencySymbol}${product.price}. Would you like to order?`;
      }
      
      // List all products with prices
      const productsWithPrices = products.filter(p => p.price);
      if (productsWithPrices.length > 0) {
        const priceList = productsWithPrices.slice(0, 5).map(p => 
          `${p.name}: ${currencySymbol}${p.price}`
        ).join(', ');
        return `Our prices: ${priceList}. What would you like to order?`;
      }
    }
    return `Please contact us for pricing at ${contact_phone || config.contact_email}.`;
  }

  // PRIORITY 6: Offers/Discounts
  if (lowerMessage.includes("offer") || lowerMessage.includes("deal") || lowerMessage.includes("discount") || lowerMessage.includes("special")) {
    if (offers.length > 0) {
      const offerList = offers.map(o =>
        `${o.title}: ${o.description} (${o.discount_value})`
      ).join('. ');
      return `${offerList} Would you like to take advantage of these offers?`;
    }
    return `We currently don't have special offers, but we'd love to serve you! Check out our products.`;
  }

  // PRIORITY 7: Booking/Appointment
  if (lowerMessage.includes("book") || lowerMessage.includes("appointment") || lowerMessage.includes("reservation") || lowerMessage.includes("schedule")) {
    return `I'd be happy to help you book! Please call us at ${contact_phone || config.contact_email} or share your preferred date and time.`;
  }

  // PRIORITY 8: Location/Address
  if (lowerMessage.includes("location") || lowerMessage.includes("address") || lowerMessage.includes("where")) {
    if (config.address) {
      return `We're located at: ${config.address}. Looking forward to seeing you!`;
    }
    return `Please contact us at ${contact_phone || config.contact_email} for location details.`;
  }

  // PRIORITY 9: Contact
  if (lowerMessage.includes("contact") || lowerMessage.includes("phone") || lowerMessage.includes("call") || lowerMessage.includes("email")) {
    return `You can reach us at ${contact_phone || config.contact_email}. How else can I assist you?`;
  }

  // PRIORITY 10: Default - Suggest products/offers
  if (products.length > 0 && offers.length > 0) {
    const product = products[0];
    const offer = offers[0];
    return `Thanks for your message! We have ${product.name} available${product.price ? ` at ${currencySymbol}${product.price}` : ''}. Plus, ${offer.title}! Can I help you with an order?`;
  } else if (products.length > 0) {
    const product = products[0];
    return `Thank you! Our popular item is ${product.name}${product.price ? ` at ${currencySymbol}${product.price}` : ''}. Would you like to know more?`;
  }

  // Final fallback
  return `Thank you for contacting ${name}! How can I help you today? You can ask about our products, prices, offers, or location.`;
}

// ── Helper Functions ─────────────────────────────────────────────────────────

function getCurrencySymbol(currency: string): string {
  const symbols: { [key: string]: string } = {
    'INR': '₹',
    'USD': '$',
    'AED': 'AED ',
    'BHD': 'BHD ',
    'SAR': 'SAR ',
    'QAR': 'QR ',
    'OMR': 'OMR ',
    'EUR': '€',
    'GBP': '£',
  };
  return symbols[currency] || currency + ' ';
}

function getGreeting(businessName: string, tone: string): string {
  if (tone === 'formal') {
    return `Welcome to ${businessName}! How may I assist you today?`;
  } else if (tone === 'sales') {
    return `Hi there! Welcome to ${businessName}! 🎉 What can I help you with today?`;
  } else {
    return `Hey! Welcome to ${businessName}! How can I help?`;
  }
}

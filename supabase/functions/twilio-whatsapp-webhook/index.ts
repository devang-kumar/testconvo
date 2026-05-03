import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, X-Twilio-Signature",
};

// ── Main Handler ─────────────────────────────────────────────────────────────

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  if (req.method !== 'POST') {
    return new Response('Method Not Allowed', { status: 405, headers: corsHeaders });
  }

  const supabase = createClient(
    Deno.env.get('SUPABASE_URL') ?? '',
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
  );

  try {
    // Parse form data from Twilio
    const formData = await req.formData();
    const params: Record<string, string> = {};
    
    for (const [key, value] of formData.entries()) {
      params[key] = value.toString();
    }

    const messageSid = params.MessageSid;
    const from = params.From?.replace('whatsapp:', '') || '';
    const to = params.To?.replace('whatsapp:', '') || '';
    const body = params.Body || '';

    console.log(`[twilio-webhook] Message from ${from} to ${to}: ${body}`);

    // ── De-duplication: Check if message already exists ──────────────────────
    if (messageSid) {
      const { data: existingMsg } = await supabase
        .from('messages')
        .select('id')
        .eq('provider_message_id', messageSid)
        .maybeSingle();

      if (existingMsg) {
        console.log(`[twilio-webhook] Duplicate message detected: ${messageSid}, ignoring.`);
        return new Response('<?xml version="1.0" encoding="UTF-8"?><Response></Response>', { 
          status: 200, 
          headers: { ...corsHeaders, 'Content-Type': 'text/xml' } 
        });
      }
    }

    // Look up business by Twilio WhatsApp number
    const { data: businesses, error: bizErr } = await supabase
      .from('businesses')
      .select('*')
      .eq('twilio_whatsapp_number', to)
      .eq('whatsapp_provider', 'twilio')
      .limit(1);

    const business = businesses?.[0];

    if (bizErr || !business) {
      console.error(`[twilio-webhook] Business not found for ${to}`);
      return new Response('<?xml version="1.0" encoding="UTF-8"?><Response></Response>', {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'text/xml' }
      });
    }

    console.log(`[twilio-webhook] Business: ${business.name}`);

    // ── Upsert Customer ──────────────────────────────────────────────────────
    const { data: existingCustomer } = await supabase
      .from('customers')
      .select('id')
      .eq('phone', from)
      .eq('business_id', business.id)
      .maybeSingle();

    let customer;
    if (existingCustomer) {
      customer = existingCustomer;
    } else {
      const { data: newCustomer, error: custErr } = await supabase
        .from('customers')
        .insert({ 
          phone: from, 
          business_id: business.id
        })
        .select('id')
        .single();
      
      if (custErr) {
        console.error('[twilio-webhook] Customer insert failed', custErr);
        return new Response('<?xml version="1.0" encoding="UTF-8"?><Response></Response>', {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'text/xml' }
        });
      }
      customer = newCustomer;
    }

    if (!customer) {
      console.error('[twilio-webhook] Customer not found');
      return new Response('<?xml version="1.0" encoding="UTF-8"?><Response></Response>', {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'text/xml' }
      });
    }

    // ── Upsert Conversation ──────────────────────────────────────────────────
    const { data: existingConversation } = await supabase
      .from('conversations')
      .select('id')
      .eq('business_id', business.id)
      .eq('customer_id', customer.id)
      .maybeSingle();

    let conversation;
    if (existingConversation) {
      conversation = existingConversation;
    } else {
      const { data: newConversation, error: convErr } = await supabase
        .from('conversations')
        .insert({
          business_id: business.id,
          customer_id: customer.id,
          channel: 'whatsapp'
        })
        .select('id')
        .single();
      
      if (convErr) {
        console.error('[twilio-webhook] Conversation insert failed', convErr);
        return new Response('<?xml version="1.0" encoding="UTF-8"?><Response></Response>', {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'text/xml' }
        });
      }
      conversation = newConversation;
    }

    if (!conversation) {
      console.error('[twilio-webhook] Conversation not found');
      return new Response('<?xml version="1.0" encoding="UTF-8"?><Response></Response>', {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'text/xml' }
      });
    }

    // ── Bilingual Support: Translate for Business ─────────────────────────────
    let translatedContent = body;
    let detectedLanguage = 'English';

    try {
      console.log(`[twilio-webhook] Translating message for business (Preferred: ${business.preferred_language})`);
      const { data: transData, error: transErr } = await supabase.functions.invoke('translate-message', {
        body: {
          text: body,
          targetLanguage: business.preferred_language || 'English'
        }
      });

      if (transErr) throw transErr;

      if (transData && transData.success) {
        translatedContent = transData.translatedText;
        detectedLanguage = transData.detectedLanguage;
        console.log(`[twilio-webhook] Detected language: ${detectedLanguage}, Translated: ${translatedContent}`);
      }
    } catch (transErr) {
      console.error('[twilio-webhook] Translation failed', transErr);
    }

    // ── Store Customer Message ───────────────────────────────────────────────
    await supabase.from('messages').insert({
      conversation_id: conversation.id,
      sender_type: 'customer',
      content: translatedContent, // Store translated for owner
      original_content: body,      // Store original for records
      detected_language: detectedLanguage,
      translated: translatedContent !== body,
      provider_message_id: messageSid
    });

    // ── Generate AI Response ─────────────────────────────────────────────────
    let aiReplyText: string | null = null;
    let aiOriginalReplyText: string | null = null;

    try {
      console.log(`[twilio-webhook] Calling AI function`);
      
      const { data: aiData, error: aiInvokeErr } = await supabase.functions.invoke('ai-chat-response', {
        body: {
          message: body,
          businessId: business.id,
          conversationId: conversation.id,
          detectedLanguage: detectedLanguage // Pass detected language to AI
        }
      });

      if (aiInvokeErr) throw aiInvokeErr;
      if (!aiData?.success) {
        throw new Error(aiData?.error || 'AI function returned success: false');
      }

      aiOriginalReplyText = aiData.response ?? null;
      
      // Translate AI response to business language for the owner
      let aiTranslatedContent = aiOriginalReplyText;
      if (aiOriginalReplyText && detectedLanguage !== business.preferred_language) {
        try {
          const { data: aiTransData, error: aiTransErr } = await supabase.functions.invoke('translate-message', {
            body: {
              text: aiOriginalReplyText,
              targetLanguage: business.preferred_language || 'English',
              sourceLanguage: detectedLanguage
            }
          });

          if (!aiTransErr && aiTransData?.success) {
            aiTranslatedContent = aiTransData.translatedText;
          }
        } catch (aiTransErr) {
          console.error('[twilio-webhook] AI translation failed', aiTransErr);
        }
      }
      
      aiReplyText = aiTranslatedContent;
      
      console.log(`[twilio-webhook] AI response received: ${aiOriginalReplyText}`);
    } catch (aiErr) {
      console.error('[twilio-webhook] AI error', aiErr);
      return new Response('<?xml version="1.0" encoding="UTF-8"?><Response></Response>', {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'text/xml' }
      });
    }

    if (!aiOriginalReplyText) {
      console.error('[twilio-webhook] AI returned empty response');
      return new Response('<?xml version="1.0" encoding="UTF-8"?><Response></Response>', {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'text/xml' }
      });
    }

    // ── Store AI Reply ───────────────────────────────────────────────────────
    await supabase.from('messages').insert({
      conversation_id: conversation.id,
      sender_type: 'ai',
      content: aiReplyText, // Translated for owner
      original_content: aiOriginalReplyText, // What was actually sent
      detected_language: detectedLanguage,
      translated: aiReplyText !== aiOriginalReplyText,
      provider_message_id: null
    });

    // ── Update Conversation ──────────────────────────────────────────────────
    await supabase
      .from('conversations')
      .update({ 
        last_message_at: new Date().toISOString(),
        last_message: aiReplyText // For the conversation list
      })
      .eq('id', conversation.id);

    return new Response('<?xml version="1.0" encoding="UTF-8"?><Response></Response>', {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'text/xml' }
    });

  } catch (error) {
    console.error('[twilio-webhook] Error:', error);
    return new Response('<?xml version="1.0" encoding="UTF-8"?><Response></Response>', {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'text/xml' }
    });
  }
});

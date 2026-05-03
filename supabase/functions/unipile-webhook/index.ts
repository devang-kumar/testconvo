import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

// ── Send Message via Unipile (Instagram or Messenger) ──────────────────────

async function sendUnipileMessage(
  apiKey: string,
  dsn: string,
  chatId: string,
  text: string
): Promise<{ success: boolean; error?: string; messageId?: string }> {
  const url = `${dsn}/api/v1/chats/${chatId}/messages`;
  
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'X-API-KEY': apiKey,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      text: text
    })
  });

  if (!res.ok) {
    const errBody = await res.text().catch(() => '');
    console.error(`[unipile-webhook] Unipile API error ${res.status}: ${errBody}`);
    return { success: false, error: `Unipile API returned ${res.status}` };
  }

  const data = await res.json();
  return { success: true, messageId: data.id };
}

// ── Main Handler ─────────────────────────────────────────────────────────────

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  console.log(`[unipile-webhook] Incoming request: ${req.method} ${req.url}`);
  
  const supabase = createClient(
    Deno.env.get('SUPABASE_URL') ?? '',
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
  );

  const unipileApiKey = Deno.env.get('UNIPILE_API_KEY') || '';

  try {
    const rawBody = await req.text();
    console.log('[unipile-webhook] Raw body:', rawBody);
    
    let payload;
    try {
      payload = JSON.parse(rawBody);
    } catch (e) {
      console.error('[unipile-webhook] Failed to parse JSON:', e);
      return new Response(JSON.stringify({ error: 'Invalid JSON' }), { status: 400, headers: corsHeaders });
    }

    // LOG TO DEBUG TABLE
    try {
      await supabase.from('debug_logs').insert({
        payload: payload,
        event_type: payload.event || 'unknown'
      });
    } catch (debugErr) {
      console.error('[unipile-webhook] Debug logging failed:', debugErr);
    }

    // Unipile sends various events, we care about message events
    const eventName = (payload.event || '').toLowerCase();
    const isMessageEvent = eventName.includes('message');
    const accountType = (payload.account_type || '').toUpperCase();
    const isInstagram = accountType === 'INSTAGRAM';
    const isWhatsApp = accountType.includes('WHATSAPP');
    const isMessenger = accountType === 'FACEBOOK' || accountType === 'MESSENGER';

    if (!isMessageEvent || (!isInstagram && !isWhatsApp && !isMessenger)) {
      console.log('[unipile-webhook] Ignored event:', payload.event, payload.account_type);
      return new Response(JSON.stringify({ success: true, message: 'Ignored event' }), {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    const accountId = payload.account_id;
    const chatId = payload.chat_id;
    
    // Flexible message text detection
    let body = '';
    if (typeof payload.message === 'string') {
      body = payload.message;
    } else if (payload.message?.text) {
      body = payload.message.text;
    } else if (payload.text) {
      body = payload.text;
    } else if (payload.body) {
      body = payload.body;
    } else if (payload.message?.body) {
      body = payload.message.body;
    }

    const senderId = payload.sender?.attendee_provider_id || payload.sender?.attendee_id || 'unknown_sender';
    const isFromMe = payload.is_sender === true;
    const messageId = payload.message_id || `msg_${Date.now()}`;
    const senderName = payload.sender?.attendee_name || (isInstagram ? 'Instagram User' : isMessenger ? 'Messenger User' : 'WhatsApp User');

    // ── De-duplication: Check if message already exists ──────────────────────
    const { data: existingMsg } = await supabase
      .from('messages')
      .select('id')
      .eq('provider_message_id', messageId)
      .maybeSingle();

    if (existingMsg) {
      console.log(`[unipile-webhook] Duplicate message detected: ${messageId}, ignoring.`);
      return new Response(JSON.stringify({ success: true, message: 'Duplicate ignored' }), { 
        status: 200, 
        headers: corsHeaders 
      });
    }

    // DEBUG fallback
    if (!body || body.trim() === '') {
      body = `[DEBUG PAYLOAD]: ${JSON.stringify(payload)}`;
    }

    // Check if message is from the business itself (avoid loops)
    if (isFromMe) {
      console.log('[unipile-webhook] Message is from business, ignoring');
      return new Response(JSON.stringify({ success: true }), { status: 200, headers: corsHeaders });
    }

    // Look up business by Unipile Account ID
    let businesses, bizErr;
    if (isInstagram) {
      ({ data: businesses, error: bizErr } = await supabase
        .from('businesses')
        .select('id, name, preferred_language')
        .eq('unipile_instagram_account_id', accountId)
        .limit(1));
    } else if (isMessenger) {
      ({ data: businesses, error: bizErr } = await supabase
        .from('businesses')
        .select('id, name, preferred_language')
        .eq('unipile_messenger_account_id', accountId)
        .limit(1));
    } else {
      ({ data: businesses, error: bizErr } = await supabase
        .from('businesses')
        .select('id, name, preferred_language')
        .eq('unipile_whatsapp_account_id', accountId)
        .limit(1));
    }

    const business = businesses?.[0];

    if (bizErr || !business) {
      console.error(`[unipile-webhook] Business not found for account ${accountId}`);
      return new Response(JSON.stringify({ error: 'Business not found' }), {
        status: 200,
        headers: corsHeaders
      });
    }

    console.log(`[unipile-webhook] Business: ${business.name} (Platform: ${accountType})`);

    // ── Upsert Customer ──────────────────────────────────────────────────────
    const phoneNumber = payload.sender?.attendee_provider_id || payload.attendees?.[0]?.attendee_provider_id;

    let customerQuery;
    if (isInstagram) {
      customerQuery = supabase.from('customers').select('id').eq('instagram_user_id', senderId).eq('business_id', business.id);
    } else if (isMessenger) {
      customerQuery = supabase.from('customers').select('id').eq('messenger_user_id', senderId).eq('business_id', business.id);
    } else {
      customerQuery = supabase.from('customers').select('id').eq('phone', phoneNumber || senderId).eq('business_id', business.id);
    }

    const { data: existingCustomer } = await customerQuery.maybeSingle();

    let customer;
    if (existingCustomer) {
      customer = existingCustomer;
    } else {
      const insertData: any = {
        name: senderName,
        business_id: business.id
      };

      if (isInstagram) {
        insertData.instagram_user_id = senderId;
        insertData.instagram_username = senderName;
      } else if (isMessenger) {
        insertData.messenger_user_id = senderId;
      } else {
        insertData.phone = phoneNumber || senderId;
      }

      const { data: newCustomer, error: custErr } = await supabase
        .from('customers')
        .insert(insertData)
        .select('id')
        .single();

      if (custErr) throw custErr;
      customer = newCustomer;
    }

    // ── Upsert Conversation ──────────────────────────────────────────────────
    const channel = isInstagram ? 'instagram' : isMessenger ? 'messenger' : 'whatsapp';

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
          channel
        })
        .select('id')
        .single();
      
      if (convErr) throw convErr;
      conversation = newConversation;
    }

    // ── Bilingual Support: Translate for Business ─────────────────────────────
    let translatedContent = body;
    let detectedLanguage = 'English';

    try {
      console.log(`[unipile-webhook] Translating message (Target: ${business.preferred_language})`);
      const { data: transData, error: transErr } = await supabase.functions.invoke('translate-message', {
        body: {
          text: body,
          targetLanguage: business.preferred_language || 'English'
        }
      });

      if (!transErr && transData?.success) {
        translatedContent = transData.translatedText;
        detectedLanguage = transData.detectedLanguage;
      }
    } catch (transErr) {
      console.error('[unipile-webhook] Translation failed', transErr);
    }

    // ── Store Customer Message ───────────────────────────────────────────────
    await supabase.from('messages').insert({
      conversation_id: conversation.id,
      sender_type: 'customer',
      content: translatedContent,
      original_content: body,
      detected_language: detectedLanguage,
      translated: translatedContent !== body,
      provider_message_id: messageId
    });

    // ── Generate AI Response ─────────────────────────────────────────────────
    let aiReplyText: string | null = null;
    let aiOriginalReplyText: string | null = null;
    try {
      const aiRes = await supabase.functions.invoke('ai-chat-response', {
        body: {
          message: body,
          businessId: business.id,
          conversationId: conversation.id,
          detectedLanguage: detectedLanguage
        }
      });
      
      if (!aiRes.error && aiRes.data?.success) {
        aiOriginalReplyText = aiRes.data?.response ?? null;
        
        // Translate for owner view
        let aiTranslatedContent = aiOriginalReplyText;
        if (aiOriginalReplyText && detectedLanguage !== business.preferred_language) {
          const { data: aiTransData } = await supabase.functions.invoke('translate-message', {
            body: {
              text: aiOriginalReplyText,
              targetLanguage: business.preferred_language || 'English',
              sourceLanguage: detectedLanguage
            }
          });
          if (aiTransData?.success) {
            aiTranslatedContent = aiTransData.translatedText;
          }
        }
        aiReplyText = aiTranslatedContent;
      }
    } catch (aiErr) {
      console.error('[unipile-webhook] AI error', aiErr);
    }

    if (aiOriginalReplyText) {
      // ── Send Reply via Unipile ─────────────────────────────────────────────
      const unipileDsn = Deno.env.get('UNIPILE_DSN') || '';
      
      let sendResult = { messageId: 'unknown' };
      if (chatId) {
        sendResult = await sendUnipileMessage(
          unipileApiKey,
          unipileDsn,
          chatId,
          aiOriginalReplyText
        );
      }

      // ── Store AI Reply ─────────────────────────────────────────────────────
      await supabase.from('messages').insert({
        conversation_id: conversation.id,
        sender_type: 'ai',
        content: aiReplyText,
        original_content: aiOriginalReplyText,
        detected_language: detectedLanguage,
        translated: aiReplyText !== aiOriginalReplyText,
        provider_message_id: sendResult.messageId
      });

      // ── Update Conversation ────────────────────────────────────────────────
      await supabase
        .from('conversations')
        .update({ 
          last_message_at: new Date().toISOString(),
          last_message: aiReplyText
        })
        .eq('id', conversation.id);
    }

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });

  } catch (error) {
    console.error('[unipile-webhook] Error:', error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  }
});

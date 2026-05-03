import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, apikey, x-client-info",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
  );

  try {
    const payload = await req.json();
    console.log("[green-api-webhook] Received:", JSON.stringify(payload));

    // Only process incoming text messages
    if (payload.typeWebhook !== "incomingMessageReceived") {
      return new Response(JSON.stringify({ success: true, ignored: true }), { status: 200, headers: corsHeaders });
    }

    const idInstance = payload.instanceData?.idInstance?.toString();
    const chatId = payload.senderData?.chatId; // e.g. "1234567890@c.us"
    const senderName = payload.senderData?.senderName || "WhatsApp User";
    const body = payload.messageData?.textMessageData?.textMessage;

    if (!idInstance || !chatId || !body) {
      console.log("[green-api-webhook] Missing required fields:", { idInstance, chatId, hasBody: !!body });
      return new Response(JSON.stringify({ success: false, error: "Missing data" }), { status: 200, headers: corsHeaders });
    }

    // ── De-duplication: Check if message already exists ──────────────────────
    const messageId = payload.idMessage;
    if (messageId) {
      const { data: existingMsg } = await supabase
        .from('messages')
        .select('id')
        .eq('provider_message_id', messageId)
        .maybeSingle();

      if (existingMsg) {
        console.log(`[green-api-webhook] Duplicate message detected: ${messageId}, ignoring.`);
        return new Response(JSON.stringify({ success: true, message: 'Duplicate ignored' }), { 
          status: 200, 
          headers: corsHeaders 
        });
      }
    }

    // 1. Find the business by Green-API Instance ID
    const { data: businesses, error: bizErr } = await supabase
      .from("businesses")
      .select("id, name, preferred_language")
      .eq("green_api_id_instance", idInstance)
      .limit(1);

    const business = businesses?.[0];
    if (bizErr || !business) {
      console.error(`[green-api-webhook] Business not found for instance ${idInstance}`);
      return new Response(JSON.stringify({ error: "Business not found" }), { status: 200, headers: corsHeaders });
    }

    // 2. Find or create conversation
    let { data: conversation, error: convErr } = await supabase
      .from("conversations")
      .select("*")
      .eq("business_id", business.id)
      .eq("customer_id", chatId)
      .single();

    if (convErr || !conversation) {
      const { data: newConv, error: createErr } = await supabase
        .from("conversations")
        .insert({
          business_id: business.id,
          customer_id: chatId,
          customer_name: senderName,
          platform: "whatsapp",
          status: "active",
          last_message: body,
          unread_count: 1
        })
        .select()
        .single();
      
      if (createErr) throw createErr;
      conversation = newConv;
    } else {
      // Update existing conversation
      await supabase
        .from("conversations")
        .update({
          last_message: body,
          unread_count: (conversation.unread_count || 0) + 1,
          updated_at: new Date().toISOString()
        })
        .eq("id", conversation.id);
    }

    // ── Bilingual Support: Translate for Business ─────────────────────────────
    let translatedContent = body;
    let detectedLanguage = 'English';

    try {
      console.log(`[green-api-webhook] Translating message for business (Preferred: ${business.preferred_language})`);
      const { data: transData, error: transErr } = await supabase.functions.invoke('translate-message', {
        body: {
          text: body,
          targetLanguage: business.preferred_language || 'English'
        }
      });

      if (!transErr && transData?.success) {
        translatedContent = transData.translatedText;
        detectedLanguage = transData.detectedLanguage;
        console.log(`[green-api-webhook] Detected language: ${detectedLanguage}, Translated: ${translatedContent}`);
      }
    } catch (transErr) {
      console.error('[green-api-webhook] Translation failed', transErr);
    }

    // 3. Insert the customer message
    await supabase.from("messages").insert({
      conversation_id: conversation.id,
      sender_type: 'customer',
      content: translatedContent,
      original_content: body,
      detected_language: detectedLanguage,
      translated: translatedContent !== body,
      provider_message_id: payload.messageData?.idMessage
    });

    // 4. Trigger AI Response
    try {
      const { data: aiData, error: aiInvokeErr } = await supabase.functions.invoke('ai-chat-response', {
        body: {
          conversationId: conversation.id,
          businessId: business.id,
          message: body,
          platform: "whatsapp",
          provider: "green-api",
          detectedLanguage: detectedLanguage
        }
      });

      if (!aiInvokeErr && aiData?.success) {
        const aiOriginalReplyText = aiData.response;
        let aiTranslatedReplyText = aiOriginalReplyText;

        // Translate AI response for owner if needed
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
              aiTranslatedReplyText = aiTransData.translatedText;
            }
          } catch (e) {
            console.error('[green-api-webhook] AI translation error', e);
          }
        }

        // Store AI message
        await supabase.from("messages").insert({
          conversation_id: conversation.id,
          sender_type: 'ai',
          content: aiTranslatedReplyText,
          original_content: aiOriginalReplyText,
          detected_language: detectedLanguage,
          translated: aiTranslatedReplyText !== aiOriginalReplyText
        });

        // Update conversation
        await supabase.from("conversations").update({
          last_message: aiTranslatedReplyText,
          updated_at: new Date().toISOString()
        }).eq("id", conversation.id);
      }
    } catch (aiErr) {
      console.error('[green-api-webhook] AI triggering failed', aiErr);
    }

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

  } catch (error: any) {
    console.error("[green-api-webhook] Error:", error);
    return new Response(JSON.stringify({ success: false, error: error.message }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

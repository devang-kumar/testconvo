import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, apikey, x-client-info",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { phoneNumber } = await req.json();

    if (!phoneNumber) {
      return new Response(JSON.stringify({ success: false, error: "Phone number is required (e.g. 919876543210)" }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const unipileDsn = Deno.env.get("UNIPILE_DSN");
    const unipileApiKey = Deno.env.get("UNIPILE_API_KEY");

    if (!unipileDsn || !unipileApiKey) {
      return new Response(JSON.stringify({ success: false, error: "Server configuration error: Missing Unipile secrets" }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Strip non-digits
    const cleanPhone = phoneNumber.replace(/\D/g, '');

    // Connect WhatsApp via Unipile pairing code
    const response = await fetch(`${unipileDsn}/api/v1/accounts`, {
      method: "POST",
      headers: {
        "X-API-KEY": unipileApiKey,
        "Accept": "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        provider: "WHATSAPP",
        pairing_phone_number: cleanPhone,
      }),
    });

    const responseText = await response.text();
    let data: any = {};
    try { data = JSON.parse(responseText); } catch(e) {}

    console.log("Unipile WhatsApp connect response:", responseText);

    if (!response.ok && response.status !== 202) {
      return new Response(JSON.stringify({
        success: false,
        error: `Unipile API Error (${response.status}): ${data.message || responseText}`
      }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // 202 = pairing code sent, need to enter in WhatsApp
    // 200 = already connected
    // Dump full response for debugging
    const pairingCode = data.checkpoint?.code 
      || data.pairing_code 
      || data.code
      || data.checkpoint?.pairing_code
      || null;
    const accountId = data.account_id || data.id || null;

    console.log("Parsed - accountId:", accountId, "pairingCode:", pairingCode, "full data keys:", Object.keys(data));

    return new Response(JSON.stringify({
      success: true,
      accountId,
      pairingCode,
      status: response.status === 202 ? 'pairing_required' : 'connected',
      rawResponse: data, // for debugging
    }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

  } catch (error: any) {
    console.error("Internal error:", error);
    return new Response(JSON.stringify({ success: false, error: "Internal server error: " + error.message }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

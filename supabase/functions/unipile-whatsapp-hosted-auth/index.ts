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
    const { businessId, successRedirectUrl } = await req.json();

    if (!businessId) {
      return new Response(JSON.stringify({ success: false, error: "businessId is required" }), {
        status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const unipileDsn = Deno.env.get("UNIPILE_DSN");
    const unipileApiKey = Deno.env.get("UNIPILE_API_KEY");
    const supabaseUrl = Deno.env.get("SUPABASE_URL");

    if (!unipileDsn || !unipileApiKey || !supabaseUrl) {
      return new Response(JSON.stringify({ success: false, error: "Missing server configuration" }), {
        status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // The callback URL Unipile will POST to once WhatsApp is connected
    const notifyUrl = `${supabaseUrl}/functions/v1/unipile-whatsapp-callback`;

    // Set expiration to 24 hours from now
    const expiresOn = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();

    const response = await fetch(`${unipileDsn}/api/v1/hosted/accounts/link`, {
      method: "POST",
      headers: {
        "X-API-KEY": unipileApiKey,
        "Accept": "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        type: "create",
        providers: ["WHATSAPP"],
        api_url: unipileDsn,
        expiresOn: expiresOn,
        notify_url: notifyUrl,
        success_redirect_url: successRedirectUrl,
        bypass_success_screen: true,
        name: businessId,
      }),
    });

    const responseText = await response.text();
    let data: any = {};
    try { data = JSON.parse(responseText); } catch(e) {}

    console.log("Unipile hosted auth response:", responseText);

    if (!response.ok) {
      return new Response(JSON.stringify({
        success: false,
        error: `Unipile API Error (${response.status}): ${data.message || responseText}`
      }), {
        status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({
      success: true,
      url: data.url || data.link || data.auth_url,
    }), {
      status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

  } catch (error: any) {
    console.error("Internal error:", error);
    return new Response(JSON.stringify({ success: false, error: "Internal error: " + error.message }), {
      status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

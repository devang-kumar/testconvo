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
    const { idInstance, apiToken, webhookUrl, apiUrl } = await req.json();

    if (!idInstance || !apiToken || !webhookUrl) {
      return new Response(JSON.stringify({ success: false, error: "Missing required fields" }), {
        status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const baseApiUrl = (apiUrl || "https://api.green-api.com").replace(/\/$/, "");
    const fullUrl = `${baseApiUrl}/waInstance${idInstance}/setSettings/${apiToken}`;
    
    console.log(`[green-api-setup] Calling URL: ${fullUrl}`);

    // 1. Set settings (Webhook URL and enable incoming messages)
    const setSettingsRes = await fetch(fullUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        webhookUrl: webhookUrl,
        incomingWebhook: "yes",
        stateWebhook: "yes"
      }),
    });

    if (!setSettingsRes.ok) {
      const status = setSettingsRes.status;
      const statusText = setSettingsRes.statusText;
      const errText = await setSettingsRes.text();
      console.error(`[green-api-setup] Green-API Error: ${status} ${statusText} - ${errText}`);
      throw new Error(`Green-API Error ${status}: ${errText || statusText}`);
    }

    // 2. Check instance state (optional but good for feedback)
    const stateRes = await fetch(`https://api.green-api.com/waInstance${idInstance}/getStateInstance/${apiToken}`);
    const stateData = await stateRes.json();

    return new Response(JSON.stringify({
      success: true,
      state: stateData.stateInstance,
      message: "Webhook configured automatically!"
    }), {
      status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

  } catch (error: any) {
    console.error("[green-api-setup] Error:", error);
    return new Response(JSON.stringify({ success: false, error: error.message }), {
      status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

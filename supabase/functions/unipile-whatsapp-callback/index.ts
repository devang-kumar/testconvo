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

  try {
    const payload = await req.json();
    console.log("[unipile-whatsapp-callback] Full Payload Received:", JSON.stringify(payload));

    // Unipile might send account info in different structures depending on the event
    const accountId = payload.account_id || payload.accountId || payload.account?.id || payload.id;
    const businessId = payload.name || payload.external_id || payload.meta?.businessId;

    console.log(`[unipile-whatsapp-callback] Attempting to match: Account=${accountId}, Business=${businessId}`);

    if (!accountId || !businessId) {
      console.error("[unipile-whatsapp-callback] Missing account_id or name (businessId):", payload);
      return new Response(JSON.stringify({ success: false }), {
        status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    const { error } = await supabase
      .from("businesses")
      .update({
        unipile_whatsapp_account_id: accountId,
        whatsapp_provider: "unipile",
        updated_at: new Date().toISOString(),
      })
      .eq("id", businessId);

    if (error) {
      console.error("[unipile-whatsapp-callback] DB update failed:", error);
    } else {
      console.log(`[unipile-whatsapp-callback] ✅ Saved account ${accountId} for business ${businessId}`);
    }

    return new Response(JSON.stringify({ success: true }), {
      status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

  } catch (error: any) {
    console.error("[unipile-whatsapp-callback] Error:", error);
    return new Response(JSON.stringify({ success: false }), {
      status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

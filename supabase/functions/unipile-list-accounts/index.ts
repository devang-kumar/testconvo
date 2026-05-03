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
    const { businessId } = await req.json();

    if (!businessId) {
      return new Response(JSON.stringify({ success: false, error: "businessId is required" }), {
        status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const unipileDsn = Deno.env.get("UNIPILE_DSN");
    const unipileApiKey = Deno.env.get("UNIPILE_API_KEY");

    if (!unipileDsn || !unipileApiKey) {
      return new Response(JSON.stringify({ success: false, error: "Missing Unipile secrets" }), {
        status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // List accounts from Unipile
    const response = await fetch(`${unipileDsn}/api/v1/accounts`, {
      method: "GET",
      headers: {
        "X-API-KEY": unipileApiKey,
        "Accept": "application/json",
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      return new Response(JSON.stringify({ success: false, error: `Unipile API Error: ${errorText}` }), {
        status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const data = await response.json();
    // Unipile accounts are usually in data.items or just data
    const accounts = data.items || data;

    // Filter for WhatsApp accounts (case-insensitive)
    const whatsappAccounts = accounts.filter((acc: any) => {
      const type = (acc.type || '').toUpperCase();
      const provider = (acc.provider || '').toUpperCase();
      return type === 'WHATSAPP' || provider === 'WHATSAPP';
    });

    return new Response(JSON.stringify({
      success: true,
      accounts: whatsappAccounts,
    }), {
      status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

  } catch (error: any) {
    console.error("Internal error:", error);
    return new Response(JSON.stringify({ success: false, error: error.message }), {
      status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

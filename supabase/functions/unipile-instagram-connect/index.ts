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
    const { username, password } = await req.json();

    if (!username || !password) {
      return new Response(JSON.stringify({ success: false, error: "Username and password are required" }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const unipileDsn = Deno.env.get("UNIPILE_DSN");
    const unipileApiKey = Deno.env.get("UNIPILE_API_KEY");

    if (!unipileDsn || !unipileApiKey) {
      console.error("Missing Unipile credentials in environment");
      return new Response(JSON.stringify({ success: false, error: "Server configuration error: Missing Unipile secrets" }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Connect to Unipile
    const response = await fetch(`${unipileDsn}/api/v1/accounts`, {
      method: "POST",
      headers: {
        "X-API-KEY": unipileApiKey,
        "Accept": "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        type: "INSTAGRAM",
        name: username,
        providers: [
          {
            type: "INSTAGRAM",
            credentials: {
              username,
              password
            }
          }
        ]
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      let errorData: any = {};
      try { errorData = JSON.parse(errorText); } catch(e) {}
      
      console.error("Unipile API error:", errorText);
      
      // Handle 2FA (Checkpoint) case
      if (response.status === 202) {
        return new Response(JSON.stringify({ 
          success: false, 
          error: "Two-factor authentication required. Please use the Unipile dashboard for 2FA.",
          accountId: errorData.account_id
        }), {
          status: 200,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      return new Response(JSON.stringify({ 
        success: false, 
        error: `Unipile API Error (${response.status}): ${errorData.message || errorText}` 
      }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const data = await response.json();

    return new Response(JSON.stringify({
      success: true,
      accountId: data.account_id || data.id,
    }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error: any) {
    console.error("Internal error connecting to Unipile:", error);
    return new Response(JSON.stringify({ success: false, error: "Internal server error: " + error.message }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

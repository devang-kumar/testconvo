/**
 * deployFunctions.ts
 *
 * Deploys all ConvoiQ edge functions to a client's Supabase project
 * using the Supabase Management API.
 *
 * The Management API requires a service_role key (or a personal access token).
 * We use the service_role key the client provides in settings.
 *
 * Supabase Management API docs:
 * https://api.supabase.com/api/v1
 */

export interface DeployResult {
  name: string;
  success: boolean;
  error?: string;
}

export interface DeployProgress {
  step: string;
  done: number;
  total: number;
  results: DeployResult[];
}

// ── Edge function source code (inlined at build time) ────────────────────────
// Each function is stored as a string so we can POST it to the Management API.

const FUNCTIONS: Record<string, { source: string; verifyJwt: boolean }> = {
  'ai-chat-response': {
    verifyJwt: false,
    source: `import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, apikey, x-client-info",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 200, headers: corsHeaders });
  try {
    let body;
    try { body = await req.json(); } catch { return new Response(JSON.stringify({ success: false, error: "Invalid JSON" }), { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }); }
    const { message, businessId, conversationId } = body;
    if (!message || !businessId) return new Response(JSON.stringify({ success: false, error: "Missing message or businessId" }), { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    const supabaseClient = createClient(Deno.env.get("SUPABASE_URL") ?? "", Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "");
    const { data: business } = await supabaseClient.from("businesses").select("*").eq("id", businessId).single();
    if (!business) throw new Error("Business not found");
    const { data: products } = await supabaseClient.from("products_services").select("*").eq("business_id", businessId).eq("is_active", true);
    const { data: offers } = await supabaseClient.from("offers").select("*").eq("business_id", businessId).eq("is_active", true);
    const { data: faqs } = await supabaseClient.from("faqs").select("*").eq("business_id", businessId);
    const { data: history } = await supabaseClient.from("messages").select("sender_type, content").eq("conversation_id", conversationId).order("created_at", { ascending: false }).limit(10);
    const currency = business.currency || 'USD';
    const symbols = { INR:'₹', USD:'$', AED:'AED ', EUR:'€', GBP:'£' };
    const sym = symbols[currency] || currency + ' ';
    const faqMatch = (faqs||[]).find(f => message.toLowerCase().includes(f.question.toLowerCase().substring(0,20)));
    let response = faqMatch ? faqMatch.answer : '';
    if (!response) {
      const apiKey = business.openrouter_api_key || Deno.env.get("OPENROUTER_API_KEY");
      if (apiKey) {
        const productsCtx = (products||[]).length > 0 ? 'Products: ' + (products||[]).map(p => p.name + (p.price ? ' (' + sym + p.price + ')' : '')).join(', ') : '';
        const offersCtx = (offers||[]).length > 0 ? 'Offers: ' + (offers||[]).map(o => o.title + ': ' + o.description).join(', ') : '';
        const faqCtx = (faqs||[]).length > 0 ? 'FAQs:\\n' + (faqs||[]).map(f => 'Q: ' + f.question + '\\nA: ' + f.answer).join('\\n') : '';
        const histCtx = (history||[]).length > 0 ? 'Recent chat:\\n' + [...(history||[])].reverse().map(h => h.sender_type + ': ' + h.content).join('\\n') : '';
        const systemPrompt = \`You are an AI assistant for \${business.name}, a \${business.business_type} business. Tone: \${business.ai_tone}. Currency: \${currency}.\\n\${productsCtx}\\n\${offersCtx}\\n\${faqCtx}\\n\${histCtx}\\nRules: Only mention products/offers listed above. Keep responses under 3 sentences. Respond in English.\`;
        const aiRes = await fetch('https://openrouter.ai/api/v1/chat/completions', { method: 'POST', headers: { 'Authorization': 'Bearer ' + apiKey, 'Content-Type': 'application/json', 'HTTP-Referer': 'https://convoiq.app', 'X-Title': 'ConvoiQ' }, body: JSON.stringify({ model: 'meta-llama/llama-3.2-3b-instruct', messages: [{ role: 'system', content: systemPrompt }, { role: 'user', content: message }], temperature: 0.7, max_tokens: 200 }) });
        if (aiRes.ok) { const d = await aiRes.json(); response = d.choices[0].message.content.trim(); }
      }
    }
    if (!response) response = \`Welcome to \${business.name}! How can I help you today?\`;
    const provider = body.provider || business.whatsapp_provider;
    if (provider === 'twilio') {
      const { data: conv } = await supabaseClient.from('conversations').select('customers(phone)').eq('id', conversationId).single();
      const to = conv?.customers?.phone;
      if (business.twilio_account_sid && business.twilio_auth_token && business.twilio_whatsapp_number && to) {
        const auth = btoa(business.twilio_account_sid + ':' + business.twilio_auth_token);
        await fetch('https://api.twilio.com/2010-04-01/Accounts/' + business.twilio_account_sid + '/Messages.json', { method: 'POST', headers: { 'Authorization': 'Basic ' + auth, 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ From: business.twilio_whatsapp_number.startsWith('whatsapp:') ? business.twilio_whatsapp_number : 'whatsapp:' + business.twilio_whatsapp_number, To: to.startsWith('whatsapp:') ? to : 'whatsapp:' + to, Body: response }).toString() });
      }
    } else if (provider === 'green-api') {
      const apiUrl = (business.green_api_url || 'https://api.green-api.com').replace(/\\/$/, '');
      const { data: conv } = await supabaseClient.from('conversations').select('customer_id').eq('id', conversationId).single();
      if (business.green_api_id_instance && business.green_api_token && conv?.customer_id) {
        await fetch(apiUrl + '/waInstance' + business.green_api_id_instance + '/sendMessage/' + business.green_api_token, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ chatId: conv.customer_id, message: response }) });
      }
    }
    return new Response(JSON.stringify({ success: true, response }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
  } catch (error) {
    return new Response(JSON.stringify({ success: false, error: error.message }), { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }
});`,
  },

  'twilio-whatsapp-webhook': {
    verifyJwt: false,
    source: `import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type, X-Twilio-Signature" };
const xml = (h={}) => new Response('<?xml version="1.0" encoding="UTF-8"?><Response></Response>', { status: 200, headers: { ...cors, 'Content-Type': 'text/xml', ...h } });
Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { status: 200, headers: cors });
  if (req.method !== 'POST') return new Response('Method Not Allowed', { status: 405 });
  const supabase = createClient(Deno.env.get('SUPABASE_URL') ?? '', Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '');
  try {
    const fd = await req.formData();
    const p = {};
    for (const [k,v] of fd.entries()) p[k] = v.toString();
    const { MessageSid: sid, From: rawFrom, To: rawTo, Body: body } = p;
    const from = (rawFrom||'').replace('whatsapp:','');
    const to = (rawTo||'').replace('whatsapp:','');
    if (!body) return xml();
    if (sid) { const { data: dup } = await supabase.from('messages').select('id').eq('provider_message_id', sid).maybeSingle(); if (dup) return xml(); }
    const { data: biz } = await supabase.from('businesses').select('*').eq('twilio_whatsapp_number', to).eq('whatsapp_provider','twilio').limit(1);
    const business = biz?.[0];
    if (!business) { console.error('[twilio] Business not found for', to); return xml(); }
    let { data: cust } = await supabase.from('customers').select('id').eq('phone', from).eq('business_id', business.id).maybeSingle();
    if (!cust) { const { data: nc, error: ce } = await supabase.from('customers').insert({ phone: from, business_id: business.id }).select('id').single(); if (ce) return xml(); cust = nc; }
    let { data: conv } = await supabase.from('conversations').select('id').eq('business_id', business.id).eq('customer_id', cust.id).maybeSingle();
    if (!conv) { const { data: nc, error: ce } = await supabase.from('conversations').insert({ business_id: business.id, customer_id: cust.id, channel: 'whatsapp' }).select('id').single(); if (ce) return xml(); conv = nc; }
    await supabase.from('messages').insert({ conversation_id: conv.id, sender_type: 'customer', content: body, provider_message_id: sid });
    const aiRes = await fetch(Deno.env.get('SUPABASE_URL') + '/functions/v1/ai-chat-response', { method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') }, body: JSON.stringify({ message: body, businessId: business.id, conversationId: conv.id, provider: 'twilio' }) });
    if (aiRes.ok) {
      const aiData = await aiRes.json();
      if (aiData.success && aiData.response) {
        await supabase.from('messages').insert({ conversation_id: conv.id, sender_type: 'ai', content: aiData.response });
        await supabase.from('conversations').update({ last_message_at: new Date().toISOString() }).eq('id', conv.id);
      }
    }
    return xml();
  } catch (e) { console.error('[twilio] Error:', e); return xml(); }
});`,
  },

  'unipile-webhook': {
    verifyJwt: false,
    source: `import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type" };
const ok = (d={}) => new Response(JSON.stringify({ success: true, ...d }), { status: 200, headers: { ...cors, 'Content-Type': 'application/json' } });
Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { status: 200, headers: cors });
  const supabase = createClient(Deno.env.get('SUPABASE_URL') ?? '', Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '');
  const unipileKey = Deno.env.get('UNIPILE_API_KEY') || '';
  const unipileDsn = Deno.env.get('UNIPILE_DSN') || '';
  try {
    let payload;
    try { payload = JSON.parse(await req.text()); } catch { return new Response(JSON.stringify({ error: 'Invalid JSON' }), { status: 400, headers: cors }); }
    try { await supabase.from('debug_logs').insert({ payload, event_type: payload.event || 'unknown' }); } catch {}
    const evt = (payload.event || '').toLowerCase();
    const acct = (payload.account_type || '').toUpperCase();
    const isInsta = acct === 'INSTAGRAM';
    const isMsgr = acct === 'FACEBOOK' || acct === 'MESSENGER';
    const isWA = acct.includes('WHATSAPP');
    if (!evt.includes('message') || (!isInsta && !isMsgr && !isWA)) return ok({ message: 'Ignored' });
    const accountId = payload.account_id;
    const chatId = payload.chat_id;
    let body = payload.message?.text || payload.message?.body || payload.text || payload.body || '';
    const senderId = payload.sender?.attendee_provider_id || payload.sender?.attendee_id || 'unknown';
    const isFromMe = payload.is_sender === true;
    const msgId = payload.message_id || 'msg_' + Date.now();
    const senderName = payload.sender?.attendee_name || (isInsta ? 'Instagram User' : isMsgr ? 'Messenger User' : 'WhatsApp User');
    const { data: dup } = await supabase.from('messages').select('id').eq('provider_message_id', msgId).maybeSingle();
    if (dup) return ok({ message: 'Duplicate ignored' });
    if (!body) body = '[DEBUG]: ' + JSON.stringify(payload);
    if (isFromMe) return ok();
    let bizQ;
    if (isInsta) bizQ = supabase.from('businesses').select('id, name').eq('unipile_instagram_account_id', accountId).limit(1);
    else if (isMsgr) bizQ = supabase.from('businesses').select('id, name').eq('unipile_messenger_account_id', accountId).limit(1);
    else bizQ = supabase.from('businesses').select('id, name').eq('unipile_whatsapp_account_id', accountId).limit(1);
    const { data: bizArr } = await bizQ;
    const business = bizArr?.[0];
    if (!business) { console.error('[unipile] Business not found for', accountId); return ok(); }
    const phone = payload.sender?.attendee_provider_id || payload.attendees?.[0]?.attendee_provider_id;
    let custQ;
    if (isInsta) custQ = supabase.from('customers').select('id').eq('instagram_user_id', senderId).eq('business_id', business.id);
    else if (isMsgr) custQ = supabase.from('customers').select('id').eq('messenger_user_id', senderId).eq('business_id', business.id);
    else custQ = supabase.from('customers').select('id').eq('phone', phone || senderId).eq('business_id', business.id);
    let { data: cust } = await custQ.maybeSingle();
    if (!cust) {
      const ins = { name: senderName, business_id: business.id };
      if (isInsta) { ins.instagram_user_id = senderId; ins.instagram_username = senderName; }
      else if (isMsgr) { ins.messenger_user_id = senderId; }
      else { ins.phone = phone || senderId; }
      const { data: nc, error: ce } = await supabase.from('customers').insert(ins).select('id').single();
      if (ce) throw ce;
      cust = nc;
    }
    const channel = isInsta ? 'instagram' : isMsgr ? 'messenger' : 'whatsapp';
    let { data: conv } = await supabase.from('conversations').select('id').eq('business_id', business.id).eq('customer_id', cust.id).maybeSingle();
    if (!conv) { const { data: nc, error: ce } = await supabase.from('conversations').insert({ business_id: business.id, customer_id: cust.id, channel }).select('id').single(); if (ce) throw ce; conv = nc; }
    await supabase.from('messages').insert({ conversation_id: conv.id, sender_type: 'customer', content: body, provider_message_id: msgId });
    const aiRes = await fetch(Deno.env.get('SUPABASE_URL') + '/functions/v1/ai-chat-response', { method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') }, body: JSON.stringify({ message: body, businessId: business.id, conversationId: conv.id }) });
    if (aiRes.ok) {
      const aiData = await aiRes.json();
      if (aiData.success && aiData.response && chatId) {
        await fetch(unipileDsn + '/api/v1/chats/' + chatId + '/messages', { method: 'POST', headers: { 'X-API-KEY': unipileKey, 'Content-Type': 'application/json' }, body: JSON.stringify({ text: aiData.response }) });
        await supabase.from('messages').insert({ conversation_id: conv.id, sender_type: 'ai', content: aiData.response });
        await supabase.from('conversations').update({ last_message_at: new Date().toISOString() }).eq('id', conv.id);
      }
    }
    return ok();
  } catch (e) { console.error('[unipile] Error:', e); return new Response(JSON.stringify({ error: e.message }), { status: 200, headers: cors }); }
});`,
  },
};

// ── Helpers ───────────────────────────────────────────────────────────────────

export function extractProjectRef(supabaseUrl: string): string {
  const match = supabaseUrl.match(/https:\/\/([^.]+)\.supabase\.co/);
  if (!match) throw new Error(`Cannot extract project ref from URL: ${supabaseUrl}`);
  return match[1];
}

export const FUNCTION_NAMES = Object.keys(FUNCTIONS);

/**
 * Generates a ready-to-run shell script the client can paste into their
 * terminal to deploy all edge functions via the Supabase CLI.
 *
 * The Management API (api.supabase.com) is CORS-blocked from browsers and
 * requires a Personal Access Token — not the service role key. The CLI is
 * the correct tool for deploying functions.
 */
export function generateDeployScript(supabaseUrl: string): string {
  const projectRef = extractProjectRef(supabaseUrl);

  const functionDeploys = FUNCTION_NAMES
    .map(name => `supabase functions deploy ${name} --no-verify-jwt --project-ref ${projectRef}`)
    .join('\n');

  return `#!/bin/bash
# ConvoiQ Edge Function Deploy Script
# Run this once from the root of your ConvoiQ project folder.
# Requires: Supabase CLI  →  https://supabase.com/docs/guides/cli/getting-started

# 1. Login to Supabase CLI (opens browser)
supabase login

# 2. Deploy all edge functions to your project (${projectRef})
${functionDeploys}

echo ""
echo "✅ All ConvoiQ edge functions deployed!"
echo "Webhook URLs:"
echo "  WhatsApp : ${supabaseUrl}/functions/v1/twilio-whatsapp-webhook"
echo "  Instagram: ${supabaseUrl}/functions/v1/unipile-webhook"
echo "  AI Chat  : ${supabaseUrl}/functions/v1/ai-chat-response"
`;
}

/**
 * Generates a Windows PowerShell version of the deploy script.
 */
export function generateDeployScriptPS(supabaseUrl: string): string {
  const projectRef = extractProjectRef(supabaseUrl);

  const functionDeploys = FUNCTION_NAMES
    .map(name => `supabase functions deploy ${name} --no-verify-jwt --project-ref ${projectRef}`)
    .join('\n');

  return `# ConvoiQ Edge Function Deploy Script (PowerShell)
# Run this once from the root of your ConvoiQ project folder.
# Requires: Supabase CLI  ->  https://supabase.com/docs/guides/cli/getting-started

# 1. Login to Supabase CLI (opens browser)
supabase login

# 2. Deploy all edge functions to your project (${projectRef})
${functionDeploys}

Write-Host ""
Write-Host "All ConvoiQ edge functions deployed!" -ForegroundColor Green
Write-Host "Webhook URLs:"
Write-Host "  WhatsApp : ${supabaseUrl}/functions/v1/twilio-whatsapp-webhook"
Write-Host "  Instagram: ${supabaseUrl}/functions/v1/unipile-webhook"
Write-Host "  AI Chat  : ${supabaseUrl}/functions/v1/ai-chat-response"
`;
}

// Keep these exports so BusinessSettings doesn't need changes to its imports
export interface DeployResult { name: string; success: boolean; error?: string; }
export interface DeployProgress { step: string; done: number; total: number; results: DeployResult[]; }
export async function deployAllFunctions(): Promise<DeployResult[]> {
  throw new Error('Direct browser deploy is not supported. Use the CLI script instead.');
}

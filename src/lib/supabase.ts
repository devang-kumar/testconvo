import { createClient, SupabaseClient } from '@supabase/supabase-js';

// ── Dynamic Supabase Client ───────────────────────────────────────────────────
// Reads from localStorage first (client-configured), falls back to .env vars.
// Call reinitSupabase() after saving new credentials to hot-swap the client.

const LS_URL_KEY  = 'convoiq_supabase_url';
const LS_KEY_KEY  = 'convoiq_supabase_anon_key';

export function getSupabaseConfig(): { url: string; anonKey: string } {
  const url     = localStorage.getItem(LS_URL_KEY)  || import.meta.env.VITE_SUPABASE_URL     || '';
  const anonKey = localStorage.getItem(LS_KEY_KEY)  || import.meta.env.VITE_SUPABASE_ANON_KEY || '';
  return { url, anonKey };
}

export function saveSupabaseConfig(url: string, anonKey: string) {
  localStorage.setItem(LS_URL_KEY,  url.trim());
  localStorage.setItem(LS_KEY_KEY,  anonKey.trim());
}

export function clearSupabaseConfig() {
  localStorage.removeItem(LS_URL_KEY);
  localStorage.removeItem(LS_KEY_KEY);
}

function buildClient(): SupabaseClient {
  const { url, anonKey } = getSupabaseConfig();
  if (!url || !anonKey) {
    // Return a dummy client that will fail gracefully until credentials are set
    const fallbackUrl = 'https://placeholder.supabase.co';
    const fallbackKey = 'placeholder';
    return createClient(fallbackUrl, fallbackKey);
  }
  return createClient(url, anonKey);
}

// Mutable reference so the rest of the app always imports `supabase` and gets
// the latest client after a reinit.
let _client: SupabaseClient = buildClient();

export const supabase: SupabaseClient = new Proxy({} as SupabaseClient, {
  get(_target, prop) {
    return (_client as any)[prop];
  },
});

/** Call this after saving new credentials to hot-swap the client. */
export function reinitSupabase() {
  _client = buildClient();
}

// ── Types ─────────────────────────────────────────────────────────────────────

export interface Business {
  id: string;
  user_id: string;
  name: string;
  logo_url: string | null;
  contact_email: string;
  contact_phone: string | null;
  preferred_language: string;
  ai_tone: string;
  business_type: string;
  country: string;
  currency: string;
  address: string | null;
  created_at: string;
  updated_at: string;
  openrouter_api_key?: string | null;
  whatsapp_phone_number_id: string | null;
  whatsapp_business_account_id: string | null;
  whatsapp_access_token: string | null;
  twilio_account_sid?: string | null;
  twilio_auth_token?: string | null;
  twilio_whatsapp_number?: string | null;
  unipile_instagram_account_id?: string | null;
  instagram_username?: string | null;
  instagram_password_encrypted?: string | null;
  instagram_enabled?: boolean;
  unipile_whatsapp_account_id?: string | null;
  unipile_whatsapp_phone?: string | null;
  unipile_messenger_account_id?: string | null;
  messenger_enabled?: boolean;
  green_api_id_instance?: string | null;
  green_api_token?: string | null;
  green_api_url?: string | null;
  whatsapp_provider?: string | null;
}

export interface Customer {
  id: string;
  name: string | null;
  email: string | null;
  phone: string | null;
  preferred_language: string;
  instagram_username?: string | null;
  instagram_user_id?: string | null;
  messenger_user_id?: string | null;
  created_at: string;
}

export interface Conversation {
  id: string;
  business_id: string;
  customer_id: string;
  status: string;
  last_message_at: string;
  created_at: string;
  channel: 'web' | 'whatsapp' | 'instagram' | 'messenger';
}

export interface Message {
  id: string;
  conversation_id: string;
  sender_type: 'customer' | 'business' | 'ai';
  content: string;
  original_content: string | null;
  detected_language: string | null;
  translated: boolean;
  created_at: string;
}

export interface Subscription {
  id: string;
  business_id: string;
  plan_type: string;
  status: string;
  trial_start_date: string;
  trial_end_date: string;
  created_at: string;
  updated_at: string;
}

export interface FAQ {
  id: string;
  business_id: string;
  question: string;
  answer: string;
  created_at: string;
}

export interface ProductService {
  id: string;
  business_id: string;
  name: string;
  price: number | null;
  description: string | null;
  category: string;
  is_active: boolean;
  created_at: string;
}

export interface Offer {
  id: string;
  business_id: string;
  title: string;
  description: string;
  discount_type: string;
  discount_value: string;
  is_active: boolean;
  valid_until: string | null;
  created_at: string;
}

export interface SubscriptionPlan {
  id: string;
  name: string;
  slug: string;
  base_price_inr: number;
  conversation_limit: number;
  features: string[];
  is_active: boolean;
  created_at: string;
}

export interface SubscriptionRecord {
  id: string;
  business_id: string;
  plan_id: string;
  billing_currency: string;
  billing_amount: number;
  status: string;
  current_period_start: string;
  current_period_end: string;
  created_at: string;
  updated_at: string;
}

export interface UsageTracking {
  id: string;
  business_id: string;
  period_start: string;
  period_end: string;
  total_conversations: number;
  total_messages: number;
  free_messages: number;
  paid_messages: number;
  created_at: string;
  updated_at: string;
}

export interface Invoice {
  id: string;
  business_id: string;
  subscription_id: string;
  amount: number;
  currency: string;
  status: string;
  billing_date: string;
  created_at: string;
}

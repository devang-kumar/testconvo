import { getSupabaseConfig } from './supabase';

/**
 * Webhook URL Generator
 * 
 * Dynamically constructs webhook URLs based on the current Supabase configuration.
 * This ensures webhook URLs automatically update when Supabase credentials change.
 */

export type WebhookFunction = 
  | 'twilio-whatsapp-webhook'
  | 'unipile-webhook'
  | 'ai-chat-response'
  | 'green-api-webhook'
  | 'unipile-whatsapp-callback'
  | 'unipile-whatsapp-connect'
  | 'unipile-whatsapp-hosted-auth'
  | 'unipile-instagram-connect'
  | 'unipile-list-accounts'
  | 'green-api-setup'
  | 'translate-message';

/**
 * Get the webhook URL for a specific Supabase Edge Function
 * @param functionName - The name of the edge function
 * @returns The complete webhook URL
 */
export function getWebhookUrl(functionName: WebhookFunction): string {
  const { url } = getSupabaseConfig();
  
  if (!url) {
    console.warn('Supabase URL not configured. Webhook URLs will not work.');
    return '';
  }
  
  return `${url}/functions/v1/${functionName}`;
}

/**
 * Get all webhook URLs for the application
 * @returns Object containing all webhook URLs
 */
export function getAllWebhookUrls() {
  return {
    twilioWhatsApp: getWebhookUrl('twilio-whatsapp-webhook'),
    unipile: getWebhookUrl('unipile-webhook'),
    aiChat: getWebhookUrl('ai-chat-response'),
    greenApi: getWebhookUrl('green-api-webhook'),
    unipileWhatsAppCallback: getWebhookUrl('unipile-whatsapp-callback'),
    unipileWhatsAppConnect: getWebhookUrl('unipile-whatsapp-connect'),
    unipileWhatsAppHostedAuth: getWebhookUrl('unipile-whatsapp-hosted-auth'),
    unipileInstagramConnect: getWebhookUrl('unipile-instagram-connect'),
    unipileListAccounts: getWebhookUrl('unipile-list-accounts'),
    greenApiSetup: getWebhookUrl('green-api-setup'),
    translateMessage: getWebhookUrl('translate-message'),
  };
}

/**
 * Get the base webhook URL (without function name)
 * @returns The base URL for all webhooks
 */
export function getWebhookBaseUrl(): string {
  const { url } = getSupabaseConfig();
  
  if (!url) {
    return '';
  }
  
  return `${url}/functions/v1`;
}

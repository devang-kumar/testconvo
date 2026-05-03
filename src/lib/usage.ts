import { supabase } from './supabase';

export interface UsageLimit {
  limit: number;
  used: number;
  remaining: number;
  percentage: number;
  isUnlimited: boolean;
}

export async function getCurrentUsage(businessId: string): Promise<UsageLimit> {
  const now = new Date();
  const periodStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const periodEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0);

  const { data: usage } = await supabase
    .from('usage_tracking')
    .select('total_conversations')
    .eq('business_id', businessId)
    .gte('period_start', periodStart.toISOString())
    .lte('period_end', periodEnd.toISOString())
    .maybeSingle();

  const { data: subscription } = await supabase
    .from('subscriptions')
    .select('plan_id, subscriptions_plans:plan_id(conversation_limit)')
    .eq('business_id', businessId)
    .eq('status', 'active')
    .maybeSingle();

  const used = usage?.total_conversations || 0;
  const limit = (subscription as any)?.subscriptions_plans?.conversation_limit || 500;
  const isUnlimited = limit === -1;

  if (isUnlimited) {
    return {
      limit: -1,
      used,
      remaining: -1,
      percentage: 0,
      isUnlimited: true,
    };
  }

  const remaining = Math.max(0, limit - used);
  const percentage = Math.min(100, (used / limit) * 100);

  return {
    limit,
    used,
    remaining,
    percentage,
    isUnlimited: false,
  };
}

export async function incrementUsage(businessId: string, messageCount: number = 1) {
  const now = new Date();
  const periodStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const periodEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0);

  const { data: existing } = await supabase
    .from('usage_tracking')
    .select('*')
    .eq('business_id', businessId)
    .gte('period_start', periodStart.toISOString())
    .lte('period_end', periodEnd.toISOString())
    .maybeSingle();

  if (existing) {
    await supabase
      .from('usage_tracking')
      .update({
        total_conversations: existing.total_conversations + 1,
        total_messages: existing.total_messages + messageCount,
        free_messages: existing.free_messages + messageCount,
        updated_at: new Date().toISOString(),
      })
      .eq('id', existing.id);
  } else {
    await supabase
      .from('usage_tracking')
      .insert({
        business_id: businessId,
        period_start: periodStart.toISOString(),
        period_end: periodEnd.toISOString(),
        total_conversations: 1,
        total_messages: messageCount,
        free_messages: messageCount,
        paid_messages: 0,
      });
  }
}

export function getUsageAlertLevel(percentage: number): 'safe' | 'warning' | 'critical' | 'exceeded' {
  if (percentage >= 100) return 'exceeded';
  if (percentage >= 80) return 'critical';
  if (percentage >= 60) return 'warning';
  return 'safe';
}

export function getUsageAlertMessage(level: 'safe' | 'warning' | 'critical' | 'exceeded'): string {
  switch (level) {
    case 'exceeded':
      return 'You have reached your conversation limit. Upgrade to continue.';
    case 'critical':
      return 'You are approaching your conversation limit. Consider upgrading.';
    case 'warning':
      return 'You have used over 60% of your monthly conversations.';
    default:
      return '';
  }
}

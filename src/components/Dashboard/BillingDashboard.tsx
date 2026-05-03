import { useEffect, useState } from 'react';
import { CreditCard, TrendingUp, Calendar, AlertCircle, CheckCircle } from 'lucide-react';
import { supabase, SubscriptionPlan, SubscriptionRecord } from '../../lib/supabase';
import { getCurrentUsage, UsageLimit, getUsageAlertLevel, getUsageAlertMessage } from '../../lib/usage';
import { formatPrice, Currency } from '../../lib/currency';

interface BillingDashboardProps {
  businessId: string;
}

export default function BillingDashboard({ businessId }: BillingDashboardProps) {
  const [subscription, setSubscription] = useState<SubscriptionRecord | null>(null);
  const [plan, setPlan] = useState<SubscriptionPlan | null>(null);
  const [usage, setUsage] = useState<UsageLimit | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadBillingData();
  }, [businessId]);

  const loadBillingData = async () => {
    setLoading(true);

    const { data: subData } = await supabase
      .from('subscriptions')
      .select('*, subscription_plans(*)')
      .eq('business_id', businessId)
      .eq('status', 'active')
      .maybeSingle();

    if (subData) {
      setSubscription(subData as any);
      setPlan((subData as any).subscription_plans);
    }

    const usageData = await getCurrentUsage(businessId);
    setUsage(usageData);

    setLoading(false);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!subscription || !plan) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-8 text-center">
        <CreditCard className="w-12 h-12 text-slate-400 mx-auto mb-4" />
        <h3 className="text-xl font-bold text-slate-900 mb-2">No Active Subscription</h3>
        <p className="text-slate-600 mb-6">
          Start your free trial to access all ConvoIQ features
        </p>
        <button
          onClick={() => window.location.href = '/pricing'}
          className="px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition"
        >
          View Pricing Plans
        </button>
      </div>
    );
  }

  const alertLevel = usage ? getUsageAlertLevel(usage.percentage) : 'safe';
  const alertMessage = getUsageAlertMessage(alertLevel);

  const nextBillingDate = new Date(subscription.current_period_end);
  const daysUntilBilling = Math.ceil(
    (nextBillingDate.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
  );

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-br from-blue-600 to-blue-800 rounded-xl shadow-lg p-8 text-white">
        <div className="flex items-start justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold mb-2">Current Plan: {plan.name}</h2>
            <p className="text-blue-100">
              {subscription.status === 'active' ? 'Active Subscription' : 'Trial Period'}
            </p>
          </div>
          <div className="text-right">
            <div className="text-3xl font-bold">
              {formatPrice(subscription.billing_amount, subscription.billing_currency as Currency)}
            </div>
            <div className="text-blue-100">per month</div>
          </div>
        </div>

        <div className="flex items-center gap-2 text-blue-100">
          <Calendar className="w-4 h-4" />
          <span>Next billing in {daysUntilBilling} days</span>
          <span className="ml-2">
            ({nextBillingDate.toLocaleDateString()})
          </span>
        </div>
      </div>

      {usage && !usage.isUnlimited && (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-slate-900">Usage This Month</h3>
            <span className="text-sm text-slate-600">
              {usage.used.toLocaleString()} / {usage.limit.toLocaleString()} conversations
            </span>
          </div>

          <div className="mb-4">
            <div className="w-full bg-slate-200 rounded-full h-3 overflow-hidden">
              <div
                className={`h-full transition-all duration-500 ${
                  alertLevel === 'exceeded'
                    ? 'bg-red-600'
                    : alertLevel === 'critical'
                    ? 'bg-orange-500'
                    : alertLevel === 'warning'
                    ? 'bg-yellow-500'
                    : 'bg-green-500'
                }`}
                style={{ width: `${Math.min(100, usage.percentage)}%` }}
              ></div>
            </div>
          </div>

          {alertMessage && (
            <div
              className={`flex items-start gap-3 p-4 rounded-lg ${
                alertLevel === 'exceeded' || alertLevel === 'critical'
                  ? 'bg-red-50 text-red-800'
                  : 'bg-yellow-50 text-yellow-800'
              }`}
            >
              <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">{alertMessage}</p>
                {alertLevel === 'exceeded' && (
                  <button
                    onClick={() => window.location.href = '/pricing'}
                    className="mt-2 text-sm underline hover:no-underline"
                  >
                    Upgrade Now
                  </button>
                )}
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4 mt-6">
            <div className="bg-slate-50 rounded-lg p-4">
              <div className="text-2xl font-bold text-slate-900">
                {usage.used.toLocaleString()}
              </div>
              <div className="text-sm text-slate-600">Conversations Used</div>
            </div>
            <div className="bg-slate-50 rounded-lg p-4">
              <div className="text-2xl font-bold text-green-600">
                {usage.remaining.toLocaleString()}
              </div>
              <div className="text-sm text-slate-600">Remaining</div>
            </div>
          </div>
        </div>
      )}

      {usage && usage.isUnlimited && (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <div className="flex items-center gap-3 mb-4">
            <CheckCircle className="w-6 h-6 text-green-600" />
            <h3 className="text-lg font-bold text-slate-900">Unlimited Conversations</h3>
          </div>
          <p className="text-slate-600 mb-4">
            You have unlimited conversations this month with fair usage policy.
          </p>
          <div className="bg-slate-50 rounded-lg p-4">
            <div className="text-2xl font-bold text-slate-900">
              {usage.used.toLocaleString()}
            </div>
            <div className="text-sm text-slate-600">Conversations This Month</div>
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <h3 className="text-lg font-bold text-slate-900 mb-4">Plan Features</h3>
        <ul className="space-y-3">
          {plan.features.map((feature, idx) => (
            <li key={idx} className="flex items-start gap-3">
              <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
              <span className="text-slate-700">{feature}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="flex gap-4">
        <button
          onClick={() => window.location.href = '/pricing'}
          className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition"
        >
          Upgrade Plan
        </button>
        <button
          onClick={() => alert('Contact support to cancel subscription')}
          className="flex-1 px-6 py-3 bg-slate-100 text-slate-700 rounded-lg font-semibold hover:bg-slate-200 transition"
        >
          Manage Subscription
        </button>
      </div>
    </div>
  );
}

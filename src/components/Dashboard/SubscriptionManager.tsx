import { useState, useEffect } from 'react';
import { Calendar, CheckCircle, CreditCard, Zap } from 'lucide-react';
import { supabase, Business, Subscription } from '../../lib/supabase';

interface SubscriptionManagerProps {
  business: Business;
}

export default function SubscriptionManager({ business }: SubscriptionManagerProps) {
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [loading, setLoading] = useState(true);
  const [daysRemaining, setDaysRemaining] = useState(0);

  useEffect(() => {
    loadSubscription();
  }, [business.id]);

  const loadSubscription = async () => {
    const { data, error } = await supabase
      .from('subscriptions')
      .select('*')
      .eq('business_id', business.id)
      .maybeSingle();

    if (error) {
      console.error('Error loading subscription:', error);
    } else if (data) {
      setSubscription(data);
      const trialEnd = new Date(data.trial_end_date);
      const today = new Date();
      const diffTime = trialEnd.getTime() - today.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      setDaysRemaining(Math.max(0, diffDays));
    }
    setLoading(false);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!subscription) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <p className="text-slate-600">No subscription found</p>
      </div>
    );
  }

  const isTrialActive = subscription.plan_type === 'trial' && daysRemaining > 0;
  const isTrialExpired = subscription.plan_type === 'trial' && daysRemaining <= 0;

  return (
    <div className="max-w-4xl">
      {isTrialActive && (
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-6 mb-6">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center flex-shrink-0">
              <Zap className="w-6 h-6 text-white" />
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-bold text-slate-900 mb-1">Free Trial Active</h3>
              <p className="text-slate-600 mb-3">
                You have <strong>{daysRemaining} days</strong> remaining in your 30-day free trial with full access to all features.
              </p>
              <div className="flex items-center gap-2 text-sm text-slate-600">
                <Calendar className="w-4 h-4" />
                <span>Trial ends on {new Date(subscription.trial_end_date).toLocaleDateString()}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {isTrialExpired && (
        <div className="bg-orange-50 border border-orange-200 rounded-xl p-6 mb-6">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 bg-orange-600 rounded-xl flex items-center justify-center flex-shrink-0">
              <Calendar className="w-6 h-6 text-white" />
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-bold text-slate-900 mb-1">Trial Expired</h3>
              <p className="text-slate-600 mb-3">
                Your 30-day free trial has ended. Upgrade to continue using ConvoIQ.
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 mb-6">
        <h3 className="text-xl font-bold text-slate-900 mb-6">Available Features</h3>
        <div className="grid md:grid-cols-2 gap-4">
          {[
            'AI-powered multilingual chat',
            'Support for 12+ languages',
            'Real-time conversation management',
            'Custom FAQs and responses',
            'Analytics and insights',
            'Unlimited conversations',
            'Language auto-detection',
            'Translation capabilities',
          ].map((feature, index) => (
            <div key={index} className="flex items-center gap-3">
              <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
              <span className="text-slate-700">{feature}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-2xl mb-4">
              <CreditCard className="w-8 h-8 text-blue-600" />
            </div>
            <h4 className="text-xl font-bold text-slate-900 mb-2">Monthly Plan</h4>
            <div className="mb-4">
              <span className="text-4xl font-bold text-slate-900">$49</span>
              <span className="text-slate-600">/month</span>
            </div>
            <button className="w-full bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 transition">
              Upgrade to Monthly
            </button>
          </div>
        </div>

        <div className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-xl shadow-lg p-6 text-white relative overflow-hidden">
          <div className="absolute top-0 right-0 bg-yellow-400 text-slate-900 px-3 py-1 text-xs font-bold rounded-bl-lg">
            BEST VALUE
          </div>
          <div className="text-center relative z-10">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-white/20 rounded-2xl mb-4">
              <Zap className="w-8 h-8 text-white" />
            </div>
            <h4 className="text-xl font-bold mb-2">Yearly Plan</h4>
            <div className="mb-1">
              <span className="text-4xl font-bold">$39</span>
              <span className="text-blue-100">/month</span>
            </div>
            <p className="text-sm text-blue-100 mb-4">Billed annually at $468</p>
            <button className="w-full bg-white text-blue-600 py-3 rounded-lg font-medium hover:bg-blue-50 transition">
              Upgrade to Yearly
            </button>
            <p className="text-xs text-blue-100 mt-3">Save $120/year</p>
          </div>
        </div>
      </div>
    </div>
  );
}

import { useState, useEffect } from 'react';
import { Check, Sparkles, Phone, Mail, ArrowRight } from 'lucide-react';
import { supabase, SubscriptionPlan } from '../../lib/supabase';
import {
  Currency,
  convertPrice,
  formatPrice,
  detectUserCurrency,
  CURRENCY_SYMBOLS,
} from '../../lib/currency';

export default function Pricing() {
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [selectedCurrency, setSelectedCurrency] = useState<Currency>('INR');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPlans();
    detectCurrency();
  }, []);

  const detectCurrency = async () => {
    const currency = await detectUserCurrency();
    setSelectedCurrency(currency);
  };

  const loadPlans = async () => {
    setLoading(true);
    const { data } = await supabase
      .from('subscription_plans')
      .select('*')
      .eq('is_active', true)
      .order('base_price_inr', { ascending: true });

    if (data) {
      setPlans(data);
    }
    setLoading(false);
  };

  const getPlanPrice = (basePrice: number) => {
    const converted = convertPrice(basePrice, selectedCurrency);
    return formatPrice(converted, selectedCurrency);
  };

  const handleStartTrial = () => {
    window.location.href = '/';
  };

  const handleContactSales = () => {
    window.location.href = 'mailto:hello@convoiq.online';
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <section className="py-16 px-4 bg-gradient-to-br from-blue-50 to-slate-50">
        <div className="container mx-auto max-w-6xl text-center">
          <h1 className="text-5xl font-bold text-slate-900 mb-4">
            Simple, Transparent Pricing
          </h1>
          <p className="text-xl text-slate-600 mb-6">
            Choose a plan that fits your business. No hidden charges.
          </p>
          <p className="text-sm text-slate-500 mb-8">
            Pricing shown based on your location
          </p>

          <div className="inline-flex items-center gap-2 bg-white rounded-lg shadow-sm border border-slate-200 p-1">
            <span className="text-sm text-slate-600 px-3">Currency:</span>
            {(['INR', 'USD', 'AED', 'GBP'] as Currency[]).map((currency) => (
              <button
                key={currency}
                onClick={() => setSelectedCurrency(currency)}
                className={`px-4 py-2 rounded-md text-sm font-medium transition ${
                  selectedCurrency === currency
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {CURRENCY_SYMBOLS[currency]} {currency}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 px-4">
        <div className="container mx-auto max-w-7xl">
          <div className="grid md:grid-cols-3 gap-8">
            {plans.map((plan, index) => {
              const isPopular = plan.slug === 'growth';
              const isPro = plan.slug === 'pro';

              return (
                <div
                  key={plan.id}
                  className={`relative rounded-2xl border-2 p-8 ${
                    isPopular
                      ? 'border-blue-600 shadow-2xl scale-105 bg-white'
                      : 'border-slate-200 bg-white shadow-lg'
                  }`}
                >
                  {isPopular && (
                    <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                      <div className="bg-blue-600 text-white px-4 py-1 rounded-full text-sm font-bold flex items-center gap-1">
                        <Sparkles className="w-4 h-4" />
                        Most Popular
                      </div>
                    </div>
                  )}

                  <div className="text-center mb-6">
                    <h3 className="text-2xl font-bold text-slate-900 mb-2">
                      {plan.name}
                    </h3>
                    {index === 0 && (
                      <p className="text-sm text-slate-600">Best for small businesses</p>
                    )}
                    {isPopular && (
                      <p className="text-sm text-slate-600">Best for growing businesses</p>
                    )}
                    {isPro && (
                      <p className="text-sm text-slate-600">Best for established businesses</p>
                    )}
                  </div>

                  <div className="text-center mb-8">
                    <div className="text-4xl font-bold text-slate-900 mb-2">
                      {getPlanPrice(plan.base_price_inr)}
                    </div>
                    <div className="text-slate-600">per month</div>
                  </div>

                  <ul className="space-y-4 mb-8">
                    {plan.features.map((feature, idx) => (
                      <li key={idx} className="flex items-start gap-3">
                        <Check className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                        <span className="text-slate-700">{feature}</span>
                      </li>
                    ))}
                  </ul>

                  <button
                    onClick={isPro ? handleContactSales : handleStartTrial}
                    className={`w-full py-3 rounded-lg font-bold text-lg transition ${
                      isPopular
                        ? 'bg-blue-600 text-white hover:bg-blue-700'
                        : 'bg-slate-100 text-slate-900 hover:bg-slate-200'
                    }`}
                  >
                    {isPro ? 'Contact Sales' : 'Start Free Trial'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="py-16 px-4 bg-slate-50">
        <div className="container mx-auto max-w-4xl text-center">
          <div className="grid md:grid-cols-3 gap-8 mb-8">
            <div>
              <div className="text-4xl font-bold text-blue-600 mb-2">12+</div>
              <p className="text-slate-600 font-medium">Languages Supported</p>
            </div>
            <div>
              <div className="text-4xl font-bold text-green-600 mb-2">&lt;5s</div>
              <p className="text-slate-600 font-medium">Instant Replies</p>
            </div>
            <div>
              <div className="text-4xl font-bold text-purple-600 mb-2">24/7</div>
              <p className="text-slate-600 font-medium">Always Available</p>
            </div>
          </div>
          <p className="text-lg text-slate-600">
            Built for growing businesses who want to convert more customers
          </p>
        </div>
      </section>

      <section className="py-16 px-4 bg-white">
        <div className="container mx-auto max-w-4xl">
          <h2 className="text-3xl font-bold text-center text-slate-900 mb-12">
            Frequently Asked Questions
          </h2>

          <div className="space-y-6">
            <div className="bg-slate-50 rounded-xl p-6">
              <h3 className="font-bold text-slate-900 mb-2 text-lg">
                Do I need to pay separately for WhatsApp?
              </h3>
              <p className="text-slate-600">
                No, messaging credits are included in your plan. All communication costs are covered.
              </p>
            </div>

            <div className="bg-slate-50 rounded-xl p-6">
              <h3 className="font-bold text-slate-900 mb-2 text-lg">
                What happens if I exceed my limit?
              </h3>
              <p className="text-slate-600">
                You can upgrade to a higher plan anytime, or pay a small usage fee to continue.
              </p>
            </div>

            <div className="bg-slate-50 rounded-xl p-6">
              <h3 className="font-bold text-slate-900 mb-2 text-lg">
                Can I change my plan?
              </h3>
              <p className="text-slate-600">
                Yes, you can upgrade or downgrade your plan at any time. Changes take effect immediately.
              </p>
            </div>

            <div className="bg-slate-50 rounded-xl p-6">
              <h3 className="font-bold text-slate-900 mb-2 text-lg">
                Is there a free trial?
              </h3>
              <p className="text-slate-600">
                Yes, all plans come with a 30-day free trial with full access to all features.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 px-4 bg-gradient-to-br from-blue-600 to-blue-800 text-white">
        <div className="container mx-auto max-w-4xl text-center">
          <h2 className="text-4xl md:text-5xl font-bold mb-6">
            Start Converting More Customers Today
          </h2>
          <p className="text-xl text-blue-100 mb-8">
            30-day free trial with all features unlocked
          </p>

          <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-8 mb-8">
            <div className="flex flex-col md:flex-row items-center justify-center gap-6 mb-6">
              <a
                href="tel:+97336163617"
                className="flex items-center gap-3 text-white hover:text-blue-100 transition"
              >
                <Phone className="w-5 h-5" />
                <span className="text-lg font-medium">+973 36163617</span>
              </a>
              <a
                href="mailto:hello@convoiq.online"
                className="flex items-center gap-3 text-white hover:text-blue-100 transition"
              >
                <Mail className="w-5 h-5" />
                <span className="text-lg font-medium">hello@convoiq.online</span>
              </a>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={handleStartTrial}
              className="px-8 py-4 bg-white text-blue-600 rounded-lg font-bold text-lg hover:bg-blue-50 transition shadow-xl"
            >
              Start Free Trial
            </button>
            <button
              onClick={handleContactSales}
              className="px-8 py-4 bg-blue-700 text-white rounded-lg font-bold text-lg hover:bg-blue-600 transition border-2 border-white"
            >
              Book a Demo
            </button>
          </div>
        </div>
      </section>

      <button
        onClick={() => window.location.href = '#pricing'}
        className="fixed bottom-6 right-6 px-6 py-3 bg-green-500 text-white rounded-full font-bold shadow-2xl hover:bg-green-600 transition z-40 flex items-center gap-2"
      >
        Start Free Trial
        <ArrowRight className="w-4 h-4" />
      </button>
    </div>
  );
}

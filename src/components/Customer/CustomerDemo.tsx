import { useEffect, useState } from 'react';
import { Phone, Mail, MessageCircle, ArrowRight, Check, Zap, Globe as Globe2, BarChart3 } from 'lucide-react';
import { supabase, Business } from '../../lib/supabase';
import CustomerChat from './CustomerChat';

export default function CustomerDemo() {
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [selectedBusiness, setSelectedBusiness] = useState<string | null>(null);
  const [showStickyButton, setShowStickyButton] = useState(false);

  useEffect(() => {
    loadBusinesses();

    const handleScroll = () => {
      setShowStickyButton(window.scrollY > 300);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const loadBusinesses = async () => {
    const { data } = await supabase
      .from('businesses')
      .select('*')
      .limit(1);

    if (data && data.length > 0) {
      setBusinesses(data);
      setSelectedBusiness(data[0].id);
    }
  };

  const openChatDemo = () => {
    const chatButton = document.querySelector('[aria-label="Open chat"]') as HTMLElement;
    if (chatButton) {
      chatButton.click();
    }
  };

  return (
    <div className="min-h-screen bg-white">
      <section className="bg-gradient-to-br from-blue-600 to-blue-800 text-white py-20 px-4">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-12">
            <h1 className="text-5xl md:text-6xl font-bold mb-6 leading-tight">
              Turn Every Customer Message<br />into a Sale — Automatically
            </h1>
            <p className="text-xl md:text-2xl text-blue-100 mb-10 max-w-3xl mx-auto">
              ConvoIQ is an AI-powered multilingual sales assistant that replies instantly, understands any language, and helps your business convert more customers.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-8">
              <button
                onClick={openChatDemo}
                className="px-8 py-4 bg-white text-blue-600 rounded-lg font-bold text-lg hover:bg-blue-50 transition shadow-xl flex items-center justify-center gap-2"
              >
                <MessageCircle className="w-5 h-5" />
                Try Live Demo
              </button>
              <button
                onClick={() => window.location.href = '/#trial'}
                className="px-8 py-4 bg-green-500 text-white rounded-lg font-bold text-lg hover:bg-green-600 transition shadow-xl flex items-center justify-center gap-2"
              >
                Start Free Trial
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>

            <button
              onClick={() => window.location.href = 'mailto:hello@convoiq.online'}
              className="text-blue-100 hover:text-white underline font-medium"
            >
              Book a Demo
            </button>
          </div>
        </div>
      </section>

      <section className="py-16 px-4 bg-slate-50">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-slate-900 mb-4">
              Experience ConvoIQ in Action
            </h2>
            <p className="text-xl text-slate-600 mb-8">
              Click below to experience how ConvoIQ instantly replies to your customers and helps convert them into sales.
            </p>
            <button
              onClick={openChatDemo}
              className="px-8 py-4 bg-blue-600 text-white rounded-lg font-bold text-lg hover:bg-blue-700 transition shadow-lg inline-flex items-center gap-2"
            >
              <MessageCircle className="w-5 h-5" />
              Try Live Demo Now
            </button>
          </div>

          <div className="grid md:grid-cols-3 gap-6 text-left">
            <div className="p-6 bg-white rounded-xl shadow-sm border border-slate-200">
              <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center mb-4">
                <Zap className="w-6 h-6 text-white" />
              </div>
              <h3 className="font-bold text-slate-900 mb-2 text-lg">Human-like AI replies that sell</h3>
              <p className="text-sm text-slate-600">
                Natural conversations that guide customers toward purchases, bookings, and orders
              </p>
            </div>
            <div className="p-6 bg-white rounded-xl shadow-sm border border-slate-200">
              <div className="w-12 h-12 bg-green-600 rounded-lg flex items-center justify-center mb-4">
                <MessageCircle className="w-6 h-6 text-white" />
              </div>
              <h3 className="font-bold text-slate-900 mb-2 text-lg">Instant replies in seconds</h3>
              <p className="text-sm text-slate-600">
                Never miss a customer inquiry with real-time automated responses
              </p>
            </div>
            <div className="p-6 bg-white rounded-xl shadow-sm border border-slate-200">
              <div className="w-12 h-12 bg-purple-600 rounded-lg flex items-center justify-center mb-4">
                <Globe2 className="w-6 h-6 text-white" />
              </div>
              <h3 className="font-bold text-slate-900 mb-2 text-lg">Understands 12+ languages</h3>
              <p className="text-sm text-slate-600">
                Automatically detects and responds in your customer's language
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 px-4 bg-white">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-slate-900 mb-4">
              Communicate with Customers in Any Language
            </h2>
            <p className="text-slate-600 mb-8">
              Automatically detects and replies in the customer's language
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            <div className="bg-slate-50 rounded-xl p-6">
              <h3 className="font-bold text-slate-900 mb-4">International Languages</h3>
              <div className="flex flex-wrap gap-3">
                {['English', 'Arabic', 'Chinese', 'Thai'].map(lang => (
                  <span key={lang} className="px-4 py-2 bg-white rounded-lg text-slate-700 font-medium shadow-sm">
                    {lang}
                  </span>
                ))}
              </div>
            </div>
            <div className="bg-slate-50 rounded-xl p-6">
              <h3 className="font-bold text-slate-900 mb-4">Indian Languages</h3>
              <div className="flex flex-wrap gap-3">
                {['Hindi', 'Tamil', 'Malayalam', 'Telugu', 'Kannada', 'Marathi'].map(lang => (
                  <span key={lang} className="px-4 py-2 bg-white rounded-lg text-slate-700 font-medium shadow-sm">
                    {lang}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 px-4 bg-slate-50">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-slate-900 mb-4">
              How It Works
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center text-white text-2xl font-bold mx-auto mb-4">
                1
              </div>
              <h3 className="font-bold text-slate-900 mb-2 text-lg">Connect Your Channels</h3>
              <p className="text-slate-600">
                WhatsApp, Instagram, Website chat widget
              </p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center text-white text-2xl font-bold mx-auto mb-4">
                2
              </div>
              <h3 className="font-bold text-slate-900 mb-2 text-lg">Add Your Business Details</h3>
              <p className="text-slate-600">
                Menu, services, offers, and contact info
              </p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center text-white text-2xl font-bold mx-auto mb-4">
                3
              </div>
              <h3 className="font-bold text-slate-900 mb-2 text-lg">Start Converting</h3>
              <p className="text-slate-600">
                ConvoIQ replies and converts customers automatically
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 px-4 bg-white">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-slate-900 mb-4">
              Perfect for Every Business Type
            </h2>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="p-6 bg-gradient-to-br from-orange-50 to-orange-100 rounded-xl border border-orange-200">
              <div className="text-4xl mb-3">🍽️</div>
              <h3 className="font-bold text-slate-900 mb-2">Restaurants</h3>
              <p className="text-sm text-slate-600">
                Take orders, share menus, promote combos
              </p>
            </div>
            <div className="p-6 bg-gradient-to-br from-pink-50 to-pink-100 rounded-xl border border-pink-200">
              <div className="text-4xl mb-3">💇</div>
              <h3 className="font-bold text-slate-900 mb-2">Salons</h3>
              <p className="text-sm text-slate-600">
                Book appointments and suggest services
              </p>
            </div>
            <div className="p-6 bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl border border-purple-200">
              <div className="text-4xl mb-3">🧘</div>
              <h3 className="font-bold text-slate-900 mb-2">Spas</h3>
              <p className="text-sm text-slate-600">
                Handle inquiries and upsell packages
              </p>
            </div>
            <div className="p-6 bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl border border-blue-200">
              <div className="text-4xl mb-3">🛍️</div>
              <h3 className="font-bold text-slate-900 mb-2">Retail</h3>
              <p className="text-sm text-slate-600">
                Answer product queries and drive purchases
              </p>
            </div>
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

      <section id="trial" className="py-20 px-4 bg-gradient-to-br from-blue-600 to-blue-800 text-white">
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
              onClick={() => window.location.href = '/'}
              className="px-8 py-4 bg-white text-blue-600 rounded-lg font-bold text-lg hover:bg-blue-50 transition shadow-xl"
            >
              Start Free Trial
            </button>
            <button
              onClick={() => window.location.href = 'mailto:hello@convoiq.online'}
              className="px-8 py-4 bg-blue-700 text-white rounded-lg font-bold text-lg hover:bg-blue-600 transition border-2 border-white"
            >
              Book a Demo
            </button>
          </div>
        </div>
      </section>

      {showStickyButton && (
        <button
          onClick={() => window.location.href = '/#trial'}
          className="fixed bottom-6 right-6 px-6 py-3 bg-green-500 text-white rounded-full font-bold shadow-2xl hover:bg-green-600 transition z-40 flex items-center gap-2"
        >
          Start Free Trial
          <ArrowRight className="w-4 h-4" />
        </button>
      )}

      {selectedBusiness && <CustomerChat businessId={selectedBusiness} />}
    </div>
  );
}

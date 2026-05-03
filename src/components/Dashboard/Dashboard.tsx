import { useState, useEffect } from 'react';
import { MessageSquare, Settings, BarChart3, HelpCircle, LogOut, Bell, CreditCard, Package, Tag } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase, Business } from '../../lib/supabase';
import ConversationsView from './ConversationsView';
import BusinessSettings from './BusinessSettings';
import Analytics from './Analytics';
import FAQManager from './FAQManager';
import SubscriptionManager from './SubscriptionManager';
import ProductsManager from './ProductsManager';
import OffersManager from './OffersManager';
import BillingDashboard from './BillingDashboard';
import UsageAlert from './UsageAlert';
import BusinessSetupForm from './BusinessSetupForm';

type View = 'conversations' | 'settings' | 'analytics' | 'faqs' | 'subscription' | 'products' | 'offers' | 'billing';

export default function Dashboard() {
  const [currentView, setCurrentView] = useState<View>('conversations');
  const [business, setBusiness] = useState<Business | null>(null);
  const [loading, setLoading] = useState(true);
  const [showBusinessSetup, setShowBusinessSetup] = useState(false);
  const { user, signOut } = useAuth();

  useEffect(() => {
    loadBusiness();
  }, [user]);

  const loadBusiness = async () => {
    if (!user) return;

    const { data, error } = await supabase
      .from('businesses')
      .select('*')
      .eq('user_id', user.id)
      .maybeSingle();

    if (error) {
      console.error('Error loading business:', error);
    } else if (!data) {
      setShowBusinessSetup(true);
    } else {
      setBusiness(data);
    }
    setLoading(false);
  };

  const handleCreateBusiness = async (businessData: any) => {
    if (!user) return;

    try {
      // Verify the user session is still valid
      const { data: userData, error: userError } = await supabase.auth.getUser();
      if (userError || !userData.user) {
        await signOut();
        return;
      }

      // Check if a business already exists (race condition guard)
      const { data: existing } = await supabase
        .from('businesses')
        .select('id')
        .eq('user_id', user.id)
        .maybeSingle();

      if (existing) {
        // Business already exists — just load it
        await loadBusiness();
        setShowBusinessSetup(false);
        return;
      }

      const { data, error } = await supabase
        .from('businesses')
        .insert({ user_id: user.id, ...businessData })
        .select()
        .single();

      if (error) {
        // Duplicate key — another insert beat us, just load the existing one
        if (error.code === '23505') {
          await loadBusiness();
          setShowBusinessSetup(false);
          return;
        }
        // Foreign key error — user session is invalid
        if (error.code === '23503') {
          await signOut();
          return;
        }
        throw error;
      }

      // Create trial subscription
      await supabase.from('subscriptions').insert({
        business_id: data.id,
        plan_type: 'trial',
        status: 'active',
      });

      setBusiness(data);
      setShowBusinessSetup(false);
    } catch (err) {
      console.error('Error creating business:', err);
      throw err;
    }
  };

  const handleSignOut = async () => {
    await signOut();
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="mt-4 text-slate-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (!business) {
    if (showBusinessSetup) {
      return <BusinessSetupForm onSubmit={handleCreateBusiness} onSignOut={handleSignOut} />;
    }
    
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center max-w-md mx-auto p-8 bg-white rounded-xl shadow-sm border border-slate-200">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <MessageSquare className="w-8 h-8 text-red-600" />
          </div>
          <h2 className="text-xl font-bold text-slate-900 mb-2">No Business Found</h2>
          <p className="text-slate-600 mb-6">
            Your account doesn't have a business profile set up. Please sign out and create a new account to get started.
          </p>
          <button
            onClick={handleSignOut}
            className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition"
          >
            <LogOut className="w-5 h-5" />
            Sign Out & Return to Login
          </button>
        </div>
      </div>
    );
  }

  const menuItems = [
    { id: 'conversations' as View, icon: MessageSquare, label: 'Conversations' },
    { id: 'products' as View, icon: Package, label: 'Products' },
    { id: 'offers' as View, icon: Tag, label: 'Offers' },
    { id: 'faqs' as View, icon: HelpCircle, label: 'FAQs' },
    { id: 'analytics' as View, icon: BarChart3, label: 'Analytics' },
    { id: 'billing' as View, icon: CreditCard, label: 'Usage & Billing' },
    { id: 'settings' as View, icon: Settings, label: 'Settings' },
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="flex h-screen">
        <aside className="w-64 bg-white border-r border-slate-200 flex flex-col">
          <div className="p-6 border-b border-slate-200">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                <MessageSquare className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="font-bold text-slate-900">ConvoIQ</h1>
                <p className="text-xs text-slate-500">{business.name}</p>
              </div>
            </div>
          </div>

          <nav className="flex-1 p-4">
            <ul className="space-y-2">
              {menuItems.map((item) => (
                <li key={item.id}>
                  <button
                    onClick={() => setCurrentView(item.id)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition ${
                      currentView === item.id
                        ? 'bg-blue-50 text-blue-700'
                        : 'text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <item.icon className="w-5 h-5" />
                    <span className="font-medium">{item.label}</span>
                  </button>
                </li>
              ))}
            </ul>
          </nav>

          <div className="p-4 border-t border-slate-200">
            <button
              onClick={handleSignOut}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-slate-600 hover:bg-slate-50 transition"
            >
              <LogOut className="w-5 h-5" />
              <span className="font-medium">Sign Out</span>
            </button>
          </div>
        </aside>

        <main className="flex-1 overflow-auto">
          <header className="bg-white border-b border-slate-200 px-8 py-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-slate-900">
                  {menuItems.find(item => item.id === currentView)?.label}
                </h2>
              </div>
              <div className="flex items-center gap-4">
                <button className="relative p-2 hover:bg-slate-100 rounded-lg transition">
                  <Bell className="w-6 h-6 text-slate-600" />
                  <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
                </button>
              </div>
            </div>
          </header>

          <div className="p-8">
            <UsageAlert businessId={business.id} />
            {currentView === 'conversations' && <ConversationsView business={business} />}
            {currentView === 'products' && <ProductsManager business={business} />}
            {currentView === 'offers' && <OffersManager business={business} />}
            {currentView === 'settings' && <BusinessSettings business={business} onUpdate={loadBusiness} />}
            {currentView === 'analytics' && <Analytics business={business} />}
            {currentView === 'faqs' && <FAQManager business={business} />}
            {currentView === 'billing' && <BillingDashboard businessId={business.id} />}
            {currentView === 'subscription' && <SubscriptionManager business={business} />}
          </div>
        </main>
      </div>
    </div>
  );
}

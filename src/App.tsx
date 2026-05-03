import { useState } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Login from './components/Auth/Login';
import Signup from './components/Auth/Signup';
import Dashboard from './components/Dashboard/Dashboard';
import CustomerDemo from './components/Customer/CustomerDemo';
import Pricing from './components/Pricing/Pricing';
import SupabaseSetup from './components/Setup/SupabaseSetup';
import { getSupabaseConfig } from './lib/supabase';

// ── Check if Supabase credentials are configured ──────────────────────────────
function hasCredentials(): boolean {
  const { url, anonKey } = getSupabaseConfig();
  return !!(url && anonKey && url !== 'https://placeholder.supabase.co');
}

function AppContent() {
  const { user, loading } = useAuth();
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [view, setView] = useState<'auth' | 'demo' | 'pricing'>('demo');

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="mt-4 text-slate-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (user) return <Dashboard />;

  if (view === 'demo') {
    return (
      <div>
        <div className="fixed top-4 left-4 z-50 flex gap-2">
          <button onClick={() => setView('auth')} className="px-4 py-2 bg-white text-slate-700 rounded-lg shadow-lg font-medium hover:bg-slate-50 transition border border-slate-200">Login</button>
          <button onClick={() => setView('pricing')} className="px-4 py-2 bg-blue-600 text-white rounded-lg shadow-lg font-medium hover:bg-blue-700 transition">Pricing</button>
        </div>
        <CustomerDemo />
      </div>
    );
  }

  if (view === 'pricing') {
    return (
      <div>
        <div className="fixed top-4 left-4 z-50 flex gap-2">
          <button onClick={() => setView('demo')} className="px-4 py-2 bg-white text-slate-700 rounded-lg shadow-lg font-medium hover:bg-slate-50 transition border border-slate-200">Home</button>
          <button onClick={() => setView('auth')} className="px-4 py-2 bg-blue-600 text-white rounded-lg shadow-lg font-medium hover:bg-blue-700 transition">Login</button>
        </div>
        <Pricing />
      </div>
    );
  }

  return (
    <div>
      <div className="fixed top-4 right-4 z-50 flex gap-2">
        <button onClick={() => setView('demo')} className="px-4 py-2 bg-white text-slate-700 rounded-lg shadow-lg font-medium hover:bg-slate-50 transition border border-slate-200">Home</button>
        <button onClick={() => setView('pricing')} className="px-4 py-2 bg-blue-600 text-white rounded-lg shadow-lg font-medium hover:bg-blue-700 transition">Pricing</button>
      </div>
      {authMode === 'login'
        ? <Login onToggleMode={() => setAuthMode('signup')} />
        : <Signup onToggleMode={() => setAuthMode('login')} />
      }
    </div>
  );
}

function App() {
  // Gate: show Supabase setup screen until credentials are configured.
  // Using local state so the setup screen can trigger a re-render after saving.
  const [credsDone, setCredsDone] = useState(hasCredentials);

  if (!credsDone) {
    return (
      <SupabaseSetup onComplete={() => setCredsDone(true)} />
    );
  }

  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;

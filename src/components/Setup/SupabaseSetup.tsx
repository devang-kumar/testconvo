import { useState } from 'react';
import { Database, ExternalLink, Check, AlertCircle, Loader, Copy, ChevronDown, ChevronUp } from 'lucide-react';
import { createClient } from '@supabase/supabase-js';
import { saveSupabaseConfig, reinitSupabase } from '../../lib/supabase';

interface SupabaseSetupProps {
  onComplete: () => void;
}

export default function SupabaseSetup({ onComplete }: SupabaseSetupProps) {
  const [url, setUrl] = useState('');
  const [anonKey, setAnonKey] = useState('');
  const [testing, setTesting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showHelp, setShowHelp] = useState(false);
  const [copiedCmd, setCopiedCmd] = useState(false);

  const projectRef = url.match(/https:\/\/([^.]+)\.supabase\.co/)?.[1] ?? '';

  const deployCmd = projectRef
    ? [
        'supabase login',
        `supabase functions deploy ai-chat-response --no-verify-jwt --project-ref ${projectRef}`,
        `supabase functions deploy twilio-whatsapp-webhook --no-verify-jwt --project-ref ${projectRef}`,
        `supabase functions deploy unipile-webhook --no-verify-jwt --project-ref ${projectRef}`,
      ].join('\n')
    : '';

  const handleTest = async () => {
    setError('');
    setSuccess('');
    if (!url.trim() || !anonKey.trim()) {
      setError('Both fields are required.');
      return;
    }
    setTesting(true);
    try {
      const client = createClient(url.trim(), anonKey.trim());
      const { error: dbErr } = await client.from('businesses').select('id').limit(1);
      // PGRST116 = no rows (empty table) — still a valid connection
      // 42P01    = table doesn't exist yet — migrations not run, but creds are valid
      if (dbErr && dbErr.code !== 'PGRST116' && dbErr.code !== '42P01') {
        throw new Error(dbErr.message);
      }
      setSuccess('✅ Connection successful!');
    } catch (err: any) {
      setError(`❌ ${err.message}`);
    } finally {
      setTesting(false);
    }
  };

  const handleSave = async () => {
    setError('');
    if (!url.trim() || !anonKey.trim()) {
      setError('Both fields are required.');
      return;
    }
    setSaving(true);
    try {
      // Quick validation before saving
      const client = createClient(url.trim(), anonKey.trim());
      const { error: dbErr } = await client.from('businesses').select('id').limit(1);
      if (dbErr && dbErr.code !== 'PGRST116' && dbErr.code !== '42P01') {
        throw new Error(dbErr.message);
      }
      saveSupabaseConfig(url.trim(), anonKey.trim());
      reinitSupabase();
      setSuccess('✅ Saved! Loading your app...');
      setTimeout(() => onComplete(), 800);
    } catch (err: any) {
      setError(`❌ ${err.message}`);
    } finally {
      setSaving(false);
    }
  };

  const handleCopyDeploy = async () => {
    if (!deployCmd) return;
    await navigator.clipboard.writeText(deployCmd);
    setCopiedCmd(true);
    setTimeout(() => setCopiedCmd(false), 2500);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg">

        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-600 rounded-2xl mb-4 shadow-lg">
            <Database className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-white">Connect Your Database</h1>
          <p className="text-slate-400 mt-2">
            Enter your Supabase project credentials to get started.
          </p>
        </div>

        {/* Main card */}
        <div className="bg-white rounded-2xl shadow-2xl p-8 space-y-5">

          {/* URL */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              Supabase Project URL
            </label>
            <input
              type="url"
              value={url}
              onChange={e => { setUrl(e.target.value); setError(''); setSuccess(''); }}
              className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none font-mono text-sm transition"
              placeholder="https://xxxxxxxxxxxx.supabase.co"
              autoComplete="off"
            />
          </div>

          {/* Anon key */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              Anon / Public Key
            </label>
            <input
              type="password"
              value={anonKey}
              onChange={e => { setAnonKey(e.target.value); setError(''); setSuccess(''); }}
              className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none font-mono text-sm transition"
              placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
              autoComplete="off"
            />
            <p className="text-xs text-slate-400 mt-1">
              Use the <strong>anon / public</strong> key — not the service role key.{' '}
              <a
                href="https://supabase.com/dashboard/project/_/settings/api"
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-500 hover:underline inline-flex items-center gap-0.5"
              >
                Find it here <ExternalLink className="w-3 h-3" />
              </a>
            </p>
          </div>

          {/* Feedback */}
          {error && (
            <div className="flex items-start gap-2 px-4 py-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
              <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
              {error}
            </div>
          )}
          {success && (
            <div className="flex items-center gap-2 px-4 py-3 bg-green-50 border border-green-200 rounded-lg text-sm text-green-700">
              <Check className="w-4 h-4 flex-shrink-0" />
              {success}
            </div>
          )}

          {/* Buttons */}
          <div className="flex gap-3 pt-1">
            <button
              type="button"
              onClick={handleTest}
              disabled={testing || saving}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 border border-slate-300 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 transition disabled:opacity-50"
            >
              {testing ? <Loader className="w-4 h-4 animate-spin" /> : null}
              {testing ? 'Testing...' : 'Test Connection'}
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={saving || testing}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700 transition disabled:opacity-50"
            >
              {saving ? <Loader className="w-4 h-4 animate-spin" /> : null}
              {saving ? 'Connecting...' : 'Connect & Continue'}
            </button>
          </div>
        </div>

        {/* Deploy functions help */}
        <div className="mt-4 bg-slate-800 rounded-xl border border-slate-700 overflow-hidden">
          <button
            type="button"
            onClick={() => setShowHelp(h => !h)}
            className="w-full flex items-center justify-between px-5 py-4 text-sm font-medium text-slate-300 hover:text-white transition"
          >
            <span className="flex items-center gap-2">
              <span className="text-base">⚡</span>
              How to deploy edge functions to your project
            </span>
            {showHelp ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>

          {showHelp && (
            <div className="px-5 pb-5 space-y-3 border-t border-slate-700 pt-4">
              <p className="text-xs text-slate-400 leading-relaxed">
                Run these commands once from your ConvoiQ project folder. Requires the{' '}
                <a
                  href="https://supabase.com/docs/guides/cli/getting-started"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-400 hover:underline"
                >
                  Supabase CLI
                </a>
                {' '}(<code className="bg-slate-700 px-1 rounded text-xs">npm i -g supabase</code>).
              </p>

              {projectRef ? (
                <>
                  <div className="bg-slate-950 rounded-lg p-3 font-mono text-xs text-green-400 whitespace-pre leading-relaxed overflow-x-auto">
                    {deployCmd}
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyDeploy}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-700 hover:bg-slate-600 text-slate-200 rounded-lg text-xs font-medium transition"
                  >
                    {copiedCmd ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedCmd ? 'Copied!' : 'Copy commands'}
                  </button>
                </>
              ) : (
                <p className="text-xs text-slate-500 italic">
                  Enter your Supabase URL above to generate the deploy commands.
                </p>
              )}

              <div className="text-xs text-slate-500 space-y-1 pt-1">
                <p>Also set these secrets in <strong className="text-slate-400">Supabase → Settings → Edge Functions → Secrets</strong>:</p>
                <ul className="list-disc list-inside space-y-0.5 ml-1">
                  <li><code className="text-slate-300">UNIPILE_API_KEY</code> — for Instagram/Messenger</li>
                  <li><code className="text-slate-300">UNIPILE_DSN</code> — your Unipile DSN URL</li>
                  <li><code className="text-slate-300">OPENROUTER_API_KEY</code> — optional, or set per-business in Settings</li>
                </ul>
              </div>
            </div>
          )}
        </div>

        <p className="text-center text-xs text-slate-500 mt-4">
          Your credentials are stored only in your browser's local storage and never sent to any third party.
        </p>
      </div>
    </div>
  );
}

import { useState } from 'react';
import { Save, Upload, Copy, Check, Wifi, WifiOff, Instagram } from 'lucide-react';
import { supabase, Business } from '../../lib/supabase';
import { getWebhookUrl } from '../../lib/webhooks';

interface BusinessSettingsProps {
  business: Business;
  onUpdate: () => void;
}

const LANGUAGES = [
  'English', 'Hindi', 'Tamil', 'Telugu', 'Kannada', 'Malayalam',
  'Marathi', 'Gujarati', 'Punjabi', 'Arabic', 'Thai', 'Chinese'
];

const AI_TONES = ['formal', 'casual', 'sales'];

const BUSINESS_TYPES = [
  'Restaurant', 'Cafe', 'Salon', 'Spa', 'Retail Store', 'E-commerce',
  'Hotel', 'Gym', 'Clinic', 'Consulting', 'Education', 'Other'
];

const COUNTRIES = [
  'India', 'UAE', 'USA', 'Bahrain', 'Saudi Arabia', 'Qatar', 'Oman', 'UK', 'Other'
];

const CURRENCIES = [
  { code: 'INR', symbol: '₹', name: 'Indian Rupee' },
  { code: 'AED', symbol: 'AED', name: 'UAE Dirham' },
  { code: 'USD', symbol: '$', name: 'US Dollar' },
  { code: 'BHD', symbol: 'BHD', name: 'Bahraini Dinar' },
  { code: 'SAR', symbol: 'SAR', name: 'Saudi Riyal' },
  { code: 'QAR', symbol: 'QR', name: 'Qatari Riyal' },
  { code: 'OMR', symbol: 'OMR', name: 'Omani Rial' },
  { code: 'EUR', symbol: '€', name: 'Euro' },
  { code: 'GBP', symbol: '£', name: 'British Pound' },
];

export default function BusinessSettings({ business, onUpdate }: BusinessSettingsProps) {
  const [name, setName] = useState(business.name);
  const [contactEmail, setContactEmail] = useState(business.contact_email);
  const [contactPhone, setContactPhone] = useState(business.contact_phone || '');
  const [address, setAddress] = useState(business.address || '');
  const [preferredLanguage, setPreferredLanguage] = useState(business.preferred_language);
  const [aiTone, setAiTone] = useState(business.ai_tone);
  const [businessType, setBusinessType] = useState(business.business_type || 'general');
  const [country, setCountry] = useState(business.country || 'India');
  const [currency, setCurrency] = useState(business.currency || 'INR');
  const [openaiApiKey, setOpenaiApiKey] = useState('');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  // Twilio state
  const [twilioAccountSid, setTwilioAccountSid] = useState(business.twilio_account_sid || '');
  const [twilioAuthToken, setTwilioAuthToken] = useState('');
  const [twilioWhatsappNumber, setTwilioWhatsappNumber] = useState(business.twilio_whatsapp_number || '');
  const [twilioSaving, setTwilioSaving] = useState(false);
  const [twilioMessage, setTwilioMessage] = useState('');
  // Dynamically construct webhook URL from current Supabase config
  const twilioWebhookUrl = getWebhookUrl('twilio-whatsapp-webhook');
  const [copiedTwilio, setCopiedTwilio] = useState(false);

  // Instagram state
  const [unipileInstagramAccountId, setUnipileInstagramAccountId] = useState(business.unipile_instagram_account_id || '');
  const [instagramUsername, setInstagramUsername] = useState(business.instagram_username || '');
  const [instagramEnabled, setInstagramEnabled] = useState(business.instagram_enabled || false);
  const [instagramSaving, setInstagramSaving] = useState(false);
  const [instagramMessage, setInstagramMessage] = useState('');
  const [copiedInstagram, setCopiedInstagram] = useState(false);
  // Dynamically construct webhook URL from current Supabase config
  const instagramWebhookUrl = getWebhookUrl('unipile-webhook');

  // Messenger state
  const [unipileMessengerAccountId, setUnipileMessengerAccountId] = useState(business.unipile_messenger_account_id || '');
  const [messengerEnabled, setMessengerEnabled] = useState(business.messenger_enabled || false);
  const [messengerSaving, setMessengerSaving] = useState(false);
  const [messengerMessage, setMessengerMessage] = useState('');

  // Debug state
  const [debugLogs, setDebugLogs] = useState<any[]>([]);
  const [loadingDebug, setLoadingDebug] = useState(false);

  const handleSaveMessenger = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessengerMessage('');
    setMessengerSaving(true);

    try {
      const { error } = await supabase
        .from('businesses')
        .update({
          unipile_messenger_account_id: unipileMessengerAccountId.trim() || null,
          messenger_enabled: messengerEnabled,
          updated_at: new Date().toISOString(),
        })
        .eq('id', business.id);

      if (error) throw error;

      setMessengerMessage('Messenger configuration saved successfully');
      onUpdate();
    } catch (err: any) {
      setMessengerMessage(err.message || 'Failed to save Messenger configuration');
    } finally {
      setMessengerSaving(false);
    }
  };

  const handleCopyInstagramWebhook = async () => {
    await navigator.clipboard.writeText(instagramWebhookUrl);
    setCopiedInstagram(true);
    setTimeout(() => setCopiedInstagram(false), 2000);
  };

  const fetchDebugLogs = async () => {
    setLoadingDebug(true);
    try {
      const { data, error } = await supabase
        .from('debug_logs')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(5);
      if (error) throw error;
      setDebugLogs(data || []);
    } catch (err) {
      console.error('Failed to fetch debug logs:', err);
    } finally {
      setLoadingDebug(false);
    }
  };

  const handleSaveInstagram = async (e: React.FormEvent) => {
    e.preventDefault();
    setInstagramMessage('');
    setInstagramSaving(true);

    try {
      const { error } = await supabase
        .from('businesses')
        .update({
          unipile_instagram_account_id: unipileInstagramAccountId.trim() || null,
          instagram_username: instagramUsername.trim() || null,
          instagram_enabled: instagramEnabled,
          updated_at: new Date().toISOString(),
        })
        .eq('id', business.id);

      if (error) throw error;

      setInstagramMessage('Instagram configuration saved successfully');
      onUpdate();
    } catch (err: any) {
      setInstagramMessage(err.message || 'Failed to save Instagram configuration');
    } finally {
      setInstagramSaving(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');

    try {
      const updatePayload: any = {
        name,
        contact_email: contactEmail,
        contact_phone: contactPhone || null,
        address: address || null,
        preferred_language: preferredLanguage,
        ai_tone: aiTone,
        business_type: businessType,
        country,
        currency,
      };

      if (openaiApiKey.trim()) {
        updatePayload.openrouter_api_key = openaiApiKey.trim();
      }

      const { error } = await supabase
        .from('businesses')
        .update(updatePayload)
        .eq('id', business.id);

      if (error) throw error;

      setMessage('Settings saved successfully');
      setOpenaiApiKey('');
      onUpdate();
    } catch (err: any) {
      setMessage(err.message || 'Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveTwilio = async (e: React.FormEvent) => {
    e.preventDefault();
    setTwilioMessage('');
    setTwilioSaving(true);
    try {
      const { error } = await supabase
        .from('businesses')
        .update({
          twilio_account_sid: twilioAccountSid.trim(),
          twilio_auth_token: twilioAuthToken.trim(),
          twilio_whatsapp_number: twilioWhatsappNumber.trim(),
          whatsapp_provider: 'twilio',
          updated_at: new Date().toISOString(),
        })
        .eq('id', business.id);
      if (error) throw error;
      setTwilioMessage('Twilio credentials saved successfully!');
      onUpdate();
    } catch (err: any) {
      setTwilioMessage(err.message || 'Failed to save');
    } finally {
      setTwilioSaving(false);
    }
  };

  const handleCopyTwilioWebhook = async () => {
    await navigator.clipboard.writeText(twilioWebhookUrl);
    setCopiedTwilio(true);
    setTimeout(() => setCopiedTwilio(false), 2000);
  };
  return (
    <div className="max-w-3xl">

      {/* ── Business Information Card ────────────────────────────────────────── */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <h3 className="text-xl font-bold text-slate-900 mb-6">Business Information</h3>

        <form onSubmit={handleSave} className="space-y-6">
          {message && (
            <div className={`px-4 py-3 rounded-lg text-sm ${
              message.includes('success')
                ? 'bg-green-50 border border-green-200 text-green-700'
                : 'bg-red-50 border border-red-200 text-red-700'
            }`}>
              {message}
            </div>
          )}

          <div>
            <label htmlFor="logo" className="block text-sm font-medium text-slate-700 mb-2">
              Business Logo
            </label>
            <div className="flex items-center gap-4">
              <div className="w-20 h-20 bg-slate-100 rounded-lg flex items-center justify-center">
                {business.logo_url ? (
                  <img src={business.logo_url} alt="Logo" className="w-full h-full object-cover rounded-lg" />
                ) : (
                  <Upload className="w-8 h-8 text-slate-400" />
                )}
              </div>
              <button
                type="button"
                className="px-4 py-2 border border-slate-300 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 transition"
              >
                Upload Logo
              </button>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-slate-700 mb-2">
                Business Name
              </label>
              <input
                id="name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
              />
            </div>

            <div>
              <label htmlFor="contactEmail" className="block text-sm font-medium text-slate-700 mb-2">
                Contact Email
              </label>
              <input
                id="contactEmail"
                type="email"
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                required
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
              />
            </div>
          </div>

          <div>
            <label htmlFor="address" className="block text-sm font-medium text-slate-700 mb-2">
              Business Address
            </label>
            <input
              id="address"
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
              placeholder="123 Main Street, City, State"
            />
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="contactPhone" className="block text-sm font-medium text-slate-700 mb-2">
                Contact Phone
              </label>
              <input
                id="contactPhone"
                type="tel"
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                placeholder="+1234567890"
              />
            </div>

            <div>
              <label htmlFor="businessType" className="block text-sm font-medium text-slate-700 mb-2">
                Business Type
              </label>
              <select
                id="businessType"
                value={businessType}
                onChange={(e) => setBusinessType(e.target.value)}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
              >
                {BUSINESS_TYPES.map(type => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            <div>
              <label htmlFor="country" className="block text-sm font-medium text-slate-700 mb-2">
                Country
              </label>
              <select
                id="country"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
              >
                {COUNTRIES.map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="currency" className="block text-sm font-medium text-slate-700 mb-2">
                Currency
              </label>
              <select
                id="currency"
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
              >
                {CURRENCIES.map(curr => (
                  <option key={curr.code} value={curr.code}>
                    {curr.symbol} - {curr.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="preferredLanguage" className="block text-sm font-medium text-slate-700 mb-2">
                Preferred Language
              </label>
              <select
                id="preferredLanguage"
                value={preferredLanguage}
                onChange={(e) => setPreferredLanguage(e.target.value)}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
              >
                {LANGUAGES.map(lang => (
                  <option key={lang} value={lang}>{lang}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="aiTone" className="block text-sm font-medium text-slate-700 mb-2">
              AI Reply Tone
            </label>
            <select
              id="aiTone"
              value={aiTone}
              onChange={(e) => setAiTone(e.target.value)}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
            >
              {AI_TONES.map(tone => (
                <option key={tone} value={tone}>
                  {tone.charAt(0).toUpperCase() + tone.slice(1)}
                </option>
              ))}
            </select>
            <p className="mt-2 text-sm text-slate-500">
              This tone will be used by AI when generating automated responses
            </p>
          </div>

          <div>
            <label htmlFor="openaiApiKey" className="block text-sm font-medium text-slate-700 mb-2">
              OpenRouter API Key {business.openrouter_api_key ? <span className="text-green-600 font-normal">✓ Saved</span> : <span className="text-red-500 font-normal">⚠ Not set - AI won't work!</span>}
            </label>
            <div className="flex gap-2">
              <input
                id="openaiApiKey"
                type="password"
                value={openaiApiKey}
                onChange={(e) => setOpenaiApiKey(e.target.value)}
                className="flex-1 px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                placeholder={business.openrouter_api_key ? '••••••••  (leave blank to keep)' : 'sk-or-v1-...'}
              />
              <button
                type="button"
                onClick={async () => {
                  if (!openaiApiKey.trim()) return;
                  const { error } = await supabase.from('businesses').update({ openrouter_api_key: openaiApiKey.trim() }).eq('id', business.id);
                  if (error) { alert('Error: ' + error.message); }
                  else { alert('✅ API key saved!'); setOpenaiApiKey(''); onUpdate(); }
                }}
                className="px-4 py-2 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition whitespace-nowrap"
              >
                Save Key
              </button>
            </div>
            <p className="mt-2 text-sm text-slate-500">
              Required for AI responses. Get a free key at <a href="https://openrouter.ai/keys" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">openrouter.ai/keys</a>
            </p>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-2 px-6 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Save className="w-4 h-4" />
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>

      {/* Twilio Configuration Card */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 mt-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold text-slate-900">WhatsApp via Twilio (Standard)</h3>
          {business.twilio_account_sid ? (
            <span className="flex items-center gap-1.5 px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-medium">
              <Wifi className="w-4 h-4" /> Connected
            </span>
          ) : (
            <span className="flex items-center gap-1.5 px-3 py-1 bg-slate-100 text-slate-500 rounded-full text-sm font-medium">
              <WifiOff className="w-4 h-4" /> Disconnected
            </span>
          )}
        </div>

        <form onSubmit={handleSaveTwilio} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Twilio Account SID
              </label>
              <input
                type="text"
                value={twilioAccountSid}
                onChange={(e) => setTwilioAccountSid(e.target.value)}
                className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                placeholder="AC..."
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Twilio Auth Token
              </label>
              <input
                type="password"
                value={twilioAuthToken}
                onChange={(e) => setTwilioAuthToken(e.target.value)}
                className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                placeholder="Your Auth Token"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Twilio WhatsApp Number
            </label>
            <input
              type="text"
              value={twilioWhatsappNumber}
              onChange={(e) => setTwilioWhatsappNumber(e.target.value)}
              className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              placeholder="whatsapp:+14155238886"
              required
            />
          </div>

          <div className="mt-4">
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Your Twilio Webhook URL
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                readOnly
                value={twilioWebhookUrl}
                className="flex-1 px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-500"
              />
              <button
                type="button"
                onClick={handleCopyTwilioWebhook}
                className="px-4 py-2 bg-white border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50 transition flex items-center gap-2"
              >
                {copiedTwilio ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                {copiedTwilio ? 'Copied' : 'Copy'}
              </button>
            </div>
            <p className="text-xs text-slate-500 mt-1">Paste this into your Twilio Sandbox "When a message comes in" field.</p>
          </div>

          <button
            type="submit"
            disabled={twilioSaving}
            className="w-full px-6 py-3 bg-blue-600 text-white rounded-lg font-bold hover:bg-blue-700 transition shadow-md disabled:opacity-50 mt-4 flex items-center justify-center gap-2"
          >
            <Save className="w-5 h-5" />
            {twilioSaving ? 'Saving...' : 'Save & Enable Twilio'}
          </button>
        </form>

        {twilioMessage && (
          <div className={`mt-4 p-3 rounded-lg text-sm ${twilioMessage.includes('Failed') ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'}`}>
            {twilioMessage}
          </div>
        )}
      </div>

      {/* Messenger Integration Card */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 mt-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold text-slate-900">Facebook Messenger (via Unipile)</h3>
          {business.messenger_enabled ? (
            <span className="flex items-center gap-1.5 px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-medium">
              <Check className="w-4 h-4" /> Connected
            </span>
          ) : (
            <span className="flex items-center gap-1.5 px-3 py-1 bg-slate-100 text-slate-500 rounded-full text-sm font-medium">
              <WifiOff className="w-4 h-4" /> Disconnected
            </span>
          )}
        </div>

        <form onSubmit={handleSaveMessenger} className="space-y-4">
          {messengerMessage && (
            <div className={`px-4 py-3 rounded-lg text-sm ${
              messengerMessage.includes('successfully')
                ? 'bg-green-50 border border-green-200 text-green-700'
                : 'bg-red-50 border border-red-200 text-red-700'
            }`}>
              {messengerMessage}
            </div>
          )}

          <div className="bg-blue-50 border border-blue-100 rounded-lg p-4 mb-4">
            <p className="text-sm text-blue-800">
              <strong>Unipile Setup:</strong> Connect your Facebook Page in Unipile and paste the Account ID below.
            </p>
          </div>

          <div className="mb-6">
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Unipile Webhook URL
            </label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                readOnly
                value={instagramWebhookUrl}
                className="flex-1 px-4 py-2 border border-slate-300 rounded-lg bg-slate-50 text-slate-600 text-sm outline-none"
              />
              <button
                type="button"
                onClick={handleCopyInstagramWebhook}
                className="flex items-center gap-1.5 px-3 py-2 border border-slate-300 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 transition"
              >
                {copiedInstagram ? <Check className="w-4 h-4 text-green-600" /> : <Copy className="w-4 h-4" />}
                {copiedInstagram ? 'Copied' : 'Copy'}
              </button>
            </div>
            <p className="mt-1.5 text-xs text-slate-500">
              Configure this same URL in your Unipile dashboard for Messenger events.
            </p>
          </div>

          <div>
            <label htmlFor="unipileMessengerAccountId" className="block text-sm font-medium text-slate-700 mb-2">
              Unipile Account ID
            </label>
            <input
              id="unipileMessengerAccountId"
              type="text"
              value={unipileMessengerAccountId}
              onChange={(e) => setUnipileMessengerAccountId(e.target.value)}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
              placeholder="e.g. messenger-acc-123"
            />
          </div>

          <div className="flex items-center gap-2">
            <input
              id="messengerEnabled"
              type="checkbox"
              checked={messengerEnabled}
              onChange={(e) => setMessengerEnabled(e.target.checked)}
              className="w-4 h-4 text-blue-600 focus:ring-blue-500 border-slate-300 rounded"
            />
            <label htmlFor="messengerEnabled" className="text-sm font-medium text-slate-700">
              Enable Messenger Chatbot
            </label>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={messengerSaving}
              className="flex items-center gap-2 px-6 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Save className="w-4 h-4" />
              {messengerSaving ? 'Saving...' : 'Save Messenger Config'}
            </button>
          </div>
        </form>
      </div>

      {/* Debug Logs Section */}
      <div className="bg-slate-900 rounded-xl shadow-lg p-6 mt-6 text-slate-100">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-bold flex items-center gap-2">
            <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
            Live Webhook Debugger
          </h3>
          <button
            onClick={fetchDebugLogs}
            className="px-4 py-1.5 bg-slate-800 hover:bg-slate-700 rounded-lg text-sm font-medium transition border border-slate-700"
          >
            {loadingDebug ? 'Refreshing...' : 'Refresh Logs'}
          </button>
        </div>
        <div className="space-y-3">
          {debugLogs.length === 0 ? (
            <div className="py-8 text-center text-slate-500 border border-dashed border-slate-800 rounded-lg">
              No logs yet. Send a message and click Refresh!
            </div>
          ) : (
            debugLogs.map((log) => (
              <div key={log.id} className="bg-slate-950 rounded-lg p-3 border border-slate-800 font-mono text-xs overflow-x-auto">
                <div className="flex justify-between text-slate-500 mb-2 border-b border-slate-900 pb-1">
                  <span>{new Date(log.created_at).toLocaleTimeString()}</span>
                  <span className="text-blue-400">{log.event_type}</span>
                </div>
                <pre>{JSON.stringify(log.payload, null, 2)}</pre>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Instagram Integration Card */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 mt-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold text-slate-900">Instagram Integration (via Unipile)</h3>
          {business.instagram_enabled ? (
            <span className="flex items-center gap-1.5 px-3 py-1 bg-pink-100 text-pink-700 rounded-full text-sm font-medium">
              <Instagram className="w-4 h-4" />
              Connected
            </span>
          ) : (
            <span className="flex items-center gap-1.5 px-3 py-1 bg-slate-100 text-slate-500 rounded-full text-sm font-medium">
              <Instagram className="w-4 h-4" />
              Disconnected
            </span>
          )}
        </div>

        <div className="mb-6">
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Unipile Webhook URL
          </label>
          <div className="flex items-center gap-2">
            <input
              type="text"
              readOnly
              value={instagramWebhookUrl}
              className="flex-1 px-4 py-2 border border-slate-300 rounded-lg bg-slate-50 text-slate-600 text-sm outline-none"
            />
            <button
              type="button"
              onClick={handleCopyInstagramWebhook}
              className="flex items-center gap-1.5 px-3 py-2 border border-slate-300 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 transition"
            >
              {copiedInstagram ? <Check className="w-4 h-4 text-green-600" /> : <Copy className="w-4 h-4" />}
              {copiedInstagram ? 'Copied' : 'Copy'}
            </button>
          </div>
          <p className="mt-1.5 text-xs text-slate-500">
            Configure this URL in your Unipile dashboard to receive Instagram messages.
          </p>
        </div>

        <form onSubmit={handleSaveInstagram} className="space-y-4">
          {instagramMessage && (
            <div className={`px-4 py-3 rounded-lg text-sm ${
              instagramMessage.includes('success')
                ? 'bg-green-50 border border-green-200 text-green-700'
                : 'bg-red-50 border border-red-200 text-red-700'
            }`}>
              {instagramMessage}
            </div>
          )}

          <div className="bg-pink-50 border border-pink-100 rounded-lg p-4 mb-4">
            <p className="text-sm text-pink-800">
              <strong>Unipile Setup:</strong> Connect your Instagram account in Unipile and paste the Account ID below.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="unipileInstagramAccountId" className="block text-sm font-medium text-slate-700 mb-2">
                Unipile Account ID
              </label>
              <input
                id="unipileInstagramAccountId"
                type="text"
                value={unipileInstagramAccountId}
                onChange={(e) => setUnipileInstagramAccountId(e.target.value)}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent outline-none transition"
                placeholder="e.g. abc-123-def"
              />
            </div>

            <div>
              <label htmlFor="instagramUsername" className="block text-sm font-medium text-slate-700 mb-2">
                Instagram Username
              </label>
              <input
                id="instagramUsername"
                type="text"
                value={instagramUsername}
                onChange={(e) => setInstagramUsername(e.target.value)}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent outline-none transition"
                placeholder="e.g. mybusiness_handle"
              />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <input
              id="instagramEnabled"
              type="checkbox"
              checked={instagramEnabled}
              onChange={(e) => setInstagramEnabled(e.target.checked)}
              className="w-4 h-4 text-pink-600 focus:ring-pink-500 border-slate-300 rounded"
            />
            <label htmlFor="instagramEnabled" className="text-sm font-medium text-slate-700">
              Enable Instagram Chatbot
            </label>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={instagramSaving}
              className="flex items-center gap-2 px-6 py-2 bg-pink-600 text-white rounded-lg font-medium hover:bg-pink-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Save className="w-4 h-4" />
              {instagramSaving ? 'Saving...' : 'Save Instagram Config'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

import { useState, useEffect, useRef } from 'react';
import { Send, MessageCircle, X, Globe } from 'lucide-react';
import { supabase, Business, Customer, Conversation, Message } from '../../lib/supabase';

interface CustomerChatProps {
  businessId: string;
}

const LANGUAGES = [
  'English', 'Hindi', 'Tamil', 'Telugu', 'Kannada', 'Malayalam',
  'Marathi', 'Gujarati', 'Punjabi', 'Arabic', 'Thai', 'Chinese'
];

export default function CustomerChat({ businessId }: CustomerChatProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [business, setBusiness] = useState<Business | null>(null);
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [conversation, setConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [preferredLanguage, setPreferredLanguage] = useState('English');
  const [step, setStep] = useState<'intro' | 'chat'>('intro');
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    loadBusiness();
  }, [businessId]);

  useEffect(() => {
    if (conversation) {
      loadMessages();
      const subscription = supabase
        .channel(`customer-messages-${conversation.id}`)
        .on('postgres_changes', {
          event: '*',
          schema: 'public',
          table: 'messages',
          filter: `conversation_id=eq.${conversation.id}`
        }, () => {
          loadMessages();
        })
        .subscribe();

      return () => {
        subscription.unsubscribe();
      };
    }
  }, [conversation]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const loadBusiness = async () => {
    const { data } = await supabase
      .from('businesses')
      .select('*')
      .eq('id', businessId)
      .maybeSingle();

    if (data) {
      setBusiness(data);
    }
  };

  const loadMessages = async () => {
    if (!conversation) return;

    const { data } = await supabase
      .from('messages')
      .select('*')
      .eq('conversation_id', conversation.id)
      .order('created_at', { ascending: true });

    if (data) {
      setMessages(data);
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleStartChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    try {
      const { data: newCustomer, error: customerError } = await supabase
        .from('customers')
        .insert({
          name: name.trim(),
          email: email.trim() || null,
          preferred_language: preferredLanguage,
        })
        .select()
        .single();

      if (customerError) throw customerError;

      const { data: newConversation, error: conversationError } = await supabase
        .from('conversations')
        .insert({
          business_id: businessId,
          customer_id: newCustomer.id,
          status: 'active',
        })
        .select()
        .single();

      if (conversationError) throw conversationError;

      setCustomer(newCustomer);
      setConversation(newConversation);
      setStep('chat');

      const welcomeMessage = `Hello ${name}! Welcome to ${business?.name}. How can we help you today?`;
      await supabase.from('messages').insert({
        conversation_id: newConversation.id,
        sender_type: 'ai',
        content: welcomeMessage,
        detected_language: preferredLanguage,
      });

      loadMessages();
    } catch (err) {
      console.error('Error starting chat:', err);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !conversation || sending) return;

    setSending(true);
    try {
      await supabase.from('messages').insert({
        conversation_id: conversation.id,
        sender_type: 'customer',
        content: newMessage.trim(),
        detected_language: preferredLanguage,
      });

      await supabase
        .from('conversations')
        .update({ last_message_at: new Date().toISOString() })
        .eq('id', conversation.id);

      setNewMessage('');

      setTimeout(async () => {
        const autoReply = `Thank you for your message. Our team will get back to you shortly. Your preferred language is ${preferredLanguage}.`;
        await supabase.from('messages').insert({
          conversation_id: conversation.id,
          sender_type: 'ai',
          content: autoReply,
          detected_language: preferredLanguage,
        });
        loadMessages();
      }, 1000);
    } catch (err) {
      console.error('Error sending message:', err);
    } finally {
      setSending(false);
    }
  };

  if (!business) {
    return null;
  }

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {!isOpen ? (
        <button
          onClick={() => setIsOpen(true)}
          className="w-14 h-14 bg-blue-600 text-white rounded-full shadow-lg hover:bg-blue-700 transition flex items-center justify-center"
        >
          <MessageCircle className="w-6 h-6" />
        </button>
      ) : (
        <div className="bg-white rounded-2xl shadow-2xl w-96 h-[600px] flex flex-col">
          <div className="bg-blue-600 text-white p-4 rounded-t-2xl flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                <MessageCircle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold">{business.name}</h3>
                <p className="text-xs text-blue-100">Online</p>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="p-2 hover:bg-white/10 rounded-lg transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {step === 'intro' ? (
            <div className="flex-1 p-6 flex items-center">
              <form onSubmit={handleStartChat} className="w-full space-y-4">
                <div>
                  <h4 className="font-bold text-slate-900 mb-2">Start a conversation</h4>
                  <p className="text-sm text-slate-600 mb-4">
                    We'll get back to you as soon as possible
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Your Name
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                    placeholder="John Doe"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Email (optional)
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                    placeholder="john@example.com"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Preferred Language
                  </label>
                  <select
                    value={preferredLanguage}
                    onChange={(e) => setPreferredLanguage(e.target.value)}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                  >
                    {LANGUAGES.map(lang => (
                      <option key={lang} value={lang}>{lang}</option>
                    ))}
                  </select>
                </div>

                <button
                  type="submit"
                  className="w-full bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 transition"
                >
                  Start Chat
                </button>
              </form>
            </div>
          ) : (
            <>
              <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50">
                {messages.map((message) => (
                  <div
                    key={message.id}
                    className={`flex ${message.sender_type === 'customer' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div className={`max-w-[75%] px-4 py-2 rounded-2xl ${
                      message.sender_type === 'customer'
                        ? 'bg-blue-600 text-white'
                        : message.sender_type === 'ai'
                        ? 'bg-blue-100 text-slate-900'
                        : 'bg-white text-slate-900'
                    }`}>
                      <p className="text-sm">{message.content}</p>
                      <p className="text-xs mt-1 opacity-70">
                        {new Date(message.created_at).toLocaleTimeString()}
                      </p>
                    </div>
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>

              <form onSubmit={handleSendMessage} className="p-4 border-t border-slate-200 bg-white rounded-b-2xl">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    placeholder={`Type in ${preferredLanguage}...`}
                    className="flex-1 px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                  />
                  <button
                    type="submit"
                    disabled={!newMessage.trim() || sending}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Send className="w-5 h-5" />
                  </button>
                </div>
                <div className="flex items-center gap-1 mt-2 text-xs text-slate-500">
                  <Globe className="w-3 h-3" />
                  <span>Chatting in {preferredLanguage}</span>
                </div>
              </form>
            </>
          )}
        </div>
      )}
    </div>
  );
}

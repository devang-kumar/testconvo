import { useState, useEffect, useRef } from 'react';
import { Send, Bot, User, Building2, Phone, Instagram, MessageSquare } from 'lucide-react';
import { supabase, Business, Conversation, Customer, Message } from '../../lib/supabase';

interface ConversationDetailProps {
  conversation: Conversation & { customer: Customer };
  business: Business;
  onUpdate: () => void;
}

export default function ConversationDetail({ conversation, business, onUpdate }: ConversationDetailProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    loadMessages();
    const subscription = supabase
      .channel(`messages-${conversation.id}`)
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
  }, [conversation.id]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const loadMessages = async () => {
    const { data, error } = await supabase
      .from('messages')
      .select('*')
      .eq('conversation_id', conversation.id)
      .order('created_at', { ascending: true });

    if (error) {
      console.error('Error loading messages:', error);
    } else {
      setMessages(data);
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || sending) return;

    setSending(true);
    try {
      const { error } = await supabase
        .from('messages')
        .insert({
          conversation_id: conversation.id,
          sender_type: 'business',
          content: newMessage,
        });

      if (error) throw error;

      await supabase
        .from('conversations')
        .update({ last_message_at: new Date().toISOString() })
        .eq('id', conversation.id);

      setNewMessage('');
      onUpdate();
    } catch (err) {
      console.error('Error sending message:', err);
    } finally {
      setSending(false);
    }
  };

  const getSenderIcon = (senderType: string) => {
    switch (senderType) {
      case 'customer':
        return conversation.channel === 'whatsapp'
          ? <Phone className="w-5 h-5" />
          : conversation.channel === 'instagram'
          ? <Instagram className="w-5 h-5" />
          : conversation.channel === 'messenger'
          ? <MessageSquare className="w-5 h-5 text-blue-600" />
          : <User className="w-5 h-5" />;
      case 'ai':
        return <Bot className="w-5 h-5" />;
      case 'business':
        return <Building2 className="w-5 h-5" />;
      default:
        return <User className="w-5 h-5" />;
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 h-full flex flex-col">
      <div className="p-4 border-b border-slate-200">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center">
            <User className="w-6 h-6 text-slate-600" />
          </div>
          <div className="flex-1">
            <h3 className="font-medium text-slate-900">
              {conversation.customer.name || 'Anonymous Customer'}
            </h3>
            <p className="text-sm text-slate-500">
              {conversation.customer.email || conversation.customer.phone || 'No contact info'}
            </p>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((message) => {
          const isCustomer = message.sender_type === 'customer';
          const isAI = message.sender_type === 'ai';
          const isBusiness = message.sender_type === 'business';
          
          return (
            <div
              key={message.id}
              className={`flex ${isCustomer ? 'justify-start' : 'justify-end'}`}
            >
              <div className={`flex gap-2 max-w-[70%] ${isCustomer ? 'flex-row' : 'flex-row-reverse'}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                  isCustomer ? 'bg-slate-700 text-white' :
                  isAI ? 'bg-blue-100 text-blue-600' :
                  'bg-green-100 text-green-600'
                }`}>
                  {getSenderIcon(message.sender_type)}
                </div>
                <div className="flex flex-col">
                  <div className={`px-4 py-2 rounded-2xl ${
                    isCustomer
                      ? 'bg-slate-700 text-white rounded-tl-none'
                      : isAI
                      ? 'bg-blue-100 text-slate-900 rounded-tr-none'
                      : 'bg-green-500 text-white rounded-tr-none'
                  }`}>
                    <p className="text-sm whitespace-pre-wrap break-words">{message.content}</p>
                    
                    {message.translated && message.original_content && (
                      <div className={`mt-2 pt-2 border-t border-dashed ${
                        isCustomer ? 'border-slate-600' : 'border-blue-200'
                      }`}>
                        <p className={`text-[10px] font-bold uppercase tracking-wider mb-1 ${
                          isCustomer ? 'text-slate-400' : 'text-blue-500'
                        }`}>
                          Original ({message.detected_language || 'Detected'})
                        </p>
                        <p className={`text-xs italic ${
                          isCustomer ? 'text-slate-300' : 'text-slate-600'
                        }`}>
                          {message.original_content}
                        </p>
                      </div>
                    )}
                  </div>
                  <p className={`text-xs text-slate-400 mt-1 ${isCustomer ? 'text-left' : 'text-right'}`}>
                    {new Date(message.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={handleSendMessage} className="p-4 border-t border-slate-200">
        <div className="bg-slate-50 rounded-lg p-3 text-center">
          <p className="text-sm text-slate-600">
            💬 This is a read-only view of {conversation.channel === 'web' ? 'Web' : conversation.channel === 'whatsapp' ? 'WhatsApp' : 'Instagram'} conversations. Replies are sent automatically via AI.
          </p>
        </div>
      </form>
    </div>
  );
}

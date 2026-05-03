import { useState, useEffect } from 'react';
import { Search, MessageCircle, Trash2, Globe, Download, Phone, Instagram } from 'lucide-react';
import { supabase, Business, Conversation, Customer, Message } from '../../lib/supabase';
import ConversationDetail from './ConversationDetail';

type ChannelFilter = 'all' | 'web' | 'whatsapp' | 'instagram';

interface ConversationsViewProps {
  business: Business;
}

interface ConversationWithCustomer extends Conversation {
  customer: Customer;
  unread_count?: number;
}

export default function ConversationsView({ business }: ConversationsViewProps) {
  const [conversations, setConversations] = useState<ConversationWithCustomer[]>([]);
  const [selectedConversation, setSelectedConversation] = useState<ConversationWithCustomer | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [channelFilter, setChannelFilter] = useState<ChannelFilter>('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadConversations();
    
    // Subscribe to database changes
    const subscription = supabase
      .channel('conversations-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'conversations' }, () => {
        loadConversations();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'messages' }, () => {
        loadConversations();
      })
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, [business.id]);

  const loadConversations = async () => {
    const { data, error } = await supabase
      .from('conversations')
      .select(`
        *,
        customer:customers(*)
      `)
      .eq('business_id', business.id)
      .order('last_message_at', { ascending: false });

    if (error) {
      console.error('Error loading conversations:', error);
    } else {
      setConversations(data as any);
    }
    setLoading(false);
  };

  const handleDelete = async (conversationId: string) => {
    if (!confirm('Are you sure you want to delete this conversation?')) return;

    const { error } = await supabase
      .from('conversations')
      .delete()
      .eq('id', conversationId);

    if (!error) {
      loadConversations();
      if (selectedConversation?.id === conversationId) {
        setSelectedConversation(null);
      }
    }
  };

  const filteredConversations = conversations.filter(conv => {
    const customerName = conv.customer?.name?.toLowerCase() || '';
    const customerEmail = conv.customer?.email?.toLowerCase() || '';
    const query = searchQuery.toLowerCase();
    const matchesSearch = customerName.includes(query) || customerEmail.includes(query);
    const matchesChannel = channelFilter === 'all' || conv.channel === channelFilter;
    return matchesSearch && matchesChannel;
  });

  const handleExportLogs = async () => {
    try {
      const conversationIds = conversations.map(c => c.id);
      const { data: messages } = await supabase
        .from('messages')
        .select('*')
        .in('conversation_id', conversationIds)
        .order('created_at', { ascending: true });

      const csvContent = [
        ['Date', 'Conversation ID', 'Sender Type', 'Message'].join(','),
        ...(messages || []).map(msg => [
          new Date(msg.created_at).toISOString(),
          msg.conversation_id,
          msg.sender_type,
          `"${msg.content.replace(/"/g, '""')}"`
        ].join(','))
      ].join('\n');

      const blob = new Blob([csvContent], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `conversations-export-${new Date().toISOString().split('T')[0]}.csv`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Error exporting logs:', err);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-12rem)]">
      <div className="lg:col-span-1 bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
        <div className="p-4 border-b border-slate-200 space-y-3">
          <div className="flex gap-1 bg-slate-100 rounded-lg p-1">
            {(['all', 'web', 'whatsapp', 'instagram'] as ChannelFilter[]).map((tab) => (
              <button
                key={tab}
                onClick={() => setChannelFilter(tab)}
                className={`flex-1 py-1.5 text-xs font-medium rounded-md capitalize transition ${
                  channelFilter === tab
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                {tab === 'all' ? 'All' : tab === 'web' ? 'Web' : tab === 'whatsapp' ? 'WhatsApp' : 'Instagram'}
              </button>
            ))}
          </div>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search conversations..."
              className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
            />
          </div>
          <button
            onClick={handleExportLogs}
            className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-slate-100 text-slate-700 rounded-lg font-medium hover:bg-slate-200 transition"
          >
            <Download className="w-4 h-4" />
            Export Logs
          </button>
        </div>

        <div className="flex-1 overflow-y-auto">
          {filteredConversations.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full p-8 text-center">
              <MessageCircle className="w-12 h-12 text-slate-300 mb-3" />
              <p className="text-slate-500">No conversations yet</p>
            </div>
          ) : (
            <ul className="divide-y divide-slate-200">
              {filteredConversations.map((conv) => (
                <li
                  key={conv.id}
                  className={`p-4 hover:bg-slate-50 cursor-pointer transition ${
                    selectedConversation?.id === conv.id ? 'bg-blue-50' : ''
                  }`}
                  onClick={() => setSelectedConversation(conv)}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-medium text-slate-900 truncate">
                          {conv.customer?.name || 'Anonymous'}
                        </h4>
                        {conv.channel === 'whatsapp' ? (
                          <Phone className="w-3 h-3 text-green-500" />
                        ) : conv.channel === 'instagram' ? (
                          <Instagram className="w-3 h-3 text-pink-500" />
                        ) : (
                          <Globe className="w-3 h-3 text-blue-400" />
                        )}
                      </div>
                      <p className="text-sm text-slate-500 truncate">
                        {conv.customer?.email || conv.customer?.phone || 'No contact info'}
                      </p>
                      <p className="text-xs text-slate-400 mt-1">
                        {new Date(conv.last_message_at).toLocaleDateString()}
                      </p>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete(conv.id);
                      }}
                      className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="lg:col-span-2">
        {selectedConversation ? (
          <ConversationDetail
            conversation={selectedConversation}
            business={business}
            onUpdate={loadConversations}
          />
        ) : (
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 h-full flex items-center justify-center">
            <div className="text-center">
              <MessageCircle className="w-16 h-16 text-slate-300 mx-auto mb-4" />
              <p className="text-slate-500">Select a conversation to view details</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

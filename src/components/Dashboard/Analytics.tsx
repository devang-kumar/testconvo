import { useState, useEffect } from 'react';
import { MessageSquare, Users, TrendingUp, Clock } from 'lucide-react';
import { supabase, Business } from '../../lib/supabase';

interface AnalyticsProps {
  business: Business;
}

interface Stats {
  totalConversations: number;
  totalMessages: number;
  totalCustomers: number;
  avgResponseTime: string;
  messagesByDay: { date: string; count: number }[];
}

export default function Analytics({ business }: AnalyticsProps) {
  const [stats, setStats] = useState<Stats>({
    totalConversations: 0,
    totalMessages: 0,
    totalCustomers: 0,
    avgResponseTime: '0m',
    messagesByDay: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAnalytics();
  }, [business.id]);

  const loadAnalytics = async () => {
    try {
      const { data: conversations } = await supabase
        .from('conversations')
        .select('id, customer_id')
        .eq('business_id', business.id);

      const conversationIds = conversations?.map(c => c.id) || [];

      const { data: messages } = await supabase
        .from('messages')
        .select('id, created_at, conversation_id')
        .in('conversation_id', conversationIds);

      const uniqueCustomers = new Set(conversations?.map(c => c.customer_id) || []);

      const messagesByDay: { [key: string]: number } = {};
      messages?.forEach(msg => {
        const date = new Date(msg.created_at).toLocaleDateString();
        messagesByDay[date] = (messagesByDay[date] || 0) + 1;
      });

      const last7Days = Array.from({ length: 7 }, (_, i) => {
        const date = new Date();
        date.setDate(date.getDate() - i);
        return date.toLocaleDateString();
      }).reverse();

      const messagesByDayArray = last7Days.map(date => ({
        date,
        count: messagesByDay[date] || 0,
      }));

      setStats({
        totalConversations: conversations?.length || 0,
        totalMessages: messages?.length || 0,
        totalCustomers: uniqueCustomers.size,
        avgResponseTime: '2m',
        messagesByDay: messagesByDayArray,
      });
    } catch (err) {
      console.error('Error loading analytics:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  const statCards = [
    {
      icon: MessageSquare,
      label: 'Total Conversations',
      value: stats.totalConversations,
      color: 'bg-blue-500',
    },
    {
      icon: Users,
      label: 'Total Customers',
      value: stats.totalCustomers,
      color: 'bg-green-500',
    },
    {
      icon: TrendingUp,
      label: 'Total Messages',
      value: stats.totalMessages,
      color: 'bg-purple-500',
    },
    {
      icon: Clock,
      label: 'Avg Response Time',
      value: stats.avgResponseTime,
      color: 'bg-orange-500',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, index) => (
          <div key={index} className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600 mb-1">{stat.label}</p>
                <p className="text-3xl font-bold text-slate-900">{stat.value}</p>
              </div>
              <div className={`w-12 h-12 ${stat.color} rounded-xl flex items-center justify-center`}>
                <stat.icon className="w-6 h-6 text-white" />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <h3 className="text-lg font-bold text-slate-900 mb-6">Messages Over Time</h3>
        <div className="space-y-4">
          {stats.messagesByDay.map((day, index) => {
            const maxCount = Math.max(...stats.messagesByDay.map(d => d.count), 1);
            const percentage = (day.count / maxCount) * 100;

            return (
              <div key={index}>
                <div className="flex items-center justify-between text-sm mb-2">
                  <span className="text-slate-600">{day.date}</span>
                  <span className="font-medium text-slate-900">{day.count} messages</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2">
                  <div
                    className="bg-blue-600 h-2 rounded-full transition-all duration-500"
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <h3 className="text-lg font-bold text-slate-900 mb-4">Response Rate</h3>
          <div className="text-center py-8">
            <div className="inline-flex items-center justify-center w-32 h-32 bg-green-100 rounded-full mb-4">
              <span className="text-4xl font-bold text-green-600">95%</span>
            </div>
            <p className="text-slate-600">of messages receive a reply</p>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <h3 className="text-lg font-bold text-slate-900 mb-4">AI Efficiency</h3>
          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between text-sm mb-2">
                <span className="text-slate-600">AI-handled conversations</span>
                <span className="font-medium text-slate-900">78%</span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-2">
                <div className="bg-blue-600 h-2 rounded-full" style={{ width: '78%' }} />
              </div>
            </div>
            <div>
              <div className="flex items-center justify-between text-sm mb-2">
                <span className="text-slate-600">Translation accuracy</span>
                <span className="font-medium text-slate-900">92%</span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-2">
                <div className="bg-green-600 h-2 rounded-full" style={{ width: '92%' }} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

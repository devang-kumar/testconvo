import { useState, useEffect } from 'react';
import { Plus, CreditCard as Edit2, Trash2, Save, X } from 'lucide-react';
import { supabase, Business, FAQ } from '../../lib/supabase';

interface FAQManagerProps {
  business: Business;
}

export default function FAQManager({ business }: FAQManagerProps) {
  const [faqs, setFaqs] = useState<FAQ[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadFAQs();
  }, [business.id]);

  const loadFAQs = async () => {
    const { data, error } = await supabase
      .from('faqs')
      .select('*')
      .eq('business_id', business.id)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error loading FAQs:', error);
    } else {
      setFaqs(data);
    }
    setLoading(false);
  };

  const handleAdd = async () => {
    if (!question.trim() || !answer.trim()) return;

    const { error } = await supabase
      .from('faqs')
      .insert({
        business_id: business.id,
        question: question.trim(),
        answer: answer.trim(),
      });

    if (!error) {
      setQuestion('');
      setAnswer('');
      setIsAdding(false);
      loadFAQs();
    }
  };

  const handleEdit = (faq: FAQ) => {
    setEditingId(faq.id);
    setQuestion(faq.question);
    setAnswer(faq.answer);
  };

  const handleUpdate = async () => {
    if (!editingId || !question.trim() || !answer.trim()) return;

    const { error } = await supabase
      .from('faqs')
      .update({
        question: question.trim(),
        answer: answer.trim(),
      })
      .eq('id', editingId);

    if (!error) {
      setEditingId(null);
      setQuestion('');
      setAnswer('');
      loadFAQs();
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this FAQ?')) return;

    const { error } = await supabase
      .from('faqs')
      .delete()
      .eq('id', id);

    if (!error) {
      loadFAQs();
    }
  };

  const handleCancel = () => {
    setIsAdding(false);
    setEditingId(null);
    setQuestion('');
    setAnswer('');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-xl font-bold text-slate-900">Frequently Asked Questions</h3>
          <p className="text-slate-600 text-sm mt-1">
            Create custom responses for common customer questions
          </p>
        </div>
        {!isAdding && !editingId && (
          <button
            onClick={() => setIsAdding(true)}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition"
          >
            <Plus className="w-4 h-4" />
            Add FAQ
          </button>
        )}
      </div>

      <div className="space-y-4">
        {(isAdding || editingId) && (
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Question
                </label>
                <input
                  type="text"
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder="What are your business hours?"
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Answer
                </label>
                <textarea
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  placeholder="We are open Monday to Friday, 9 AM to 6 PM"
                  rows={4}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition resize-none"
                />
              </div>
              <div className="flex gap-2">
                <button
                  onClick={editingId ? handleUpdate : handleAdd}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition"
                >
                  <Save className="w-4 h-4" />
                  {editingId ? 'Update' : 'Save'}
                </button>
                <button
                  onClick={handleCancel}
                  className="flex items-center gap-2 px-4 py-2 border border-slate-300 text-slate-700 rounded-lg font-medium hover:bg-slate-50 transition"
                >
                  <X className="w-4 h-4" />
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        {faqs.length === 0 && !isAdding ? (
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-12 text-center">
            <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Plus className="w-8 h-8 text-slate-400" />
            </div>
            <p className="text-slate-600 mb-4">No FAQs yet</p>
            <button
              onClick={() => setIsAdding(true)}
              className="text-blue-600 font-medium hover:text-blue-700 transition"
            >
              Add your first FAQ
            </button>
          </div>
        ) : (
          <ul className="space-y-4">
            {faqs.map((faq) => (
              <li key={faq.id} className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                {editingId === faq.id ? null : (
                  <div>
                    <div className="flex items-start justify-between gap-4 mb-3">
                      <h4 className="font-medium text-slate-900">{faq.question}</h4>
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleEdit(faq)}
                          className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(faq.id)}
                          className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    <p className="text-slate-600 text-sm">{faq.answer}</p>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

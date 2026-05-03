import { useState, useEffect } from 'react';
import { Plus, CreditCard as Edit2, Trash2, Save, X, Tag } from 'lucide-react';
import { supabase, Business, Offer } from '../../lib/supabase';

interface OffersManagerProps {
  business: Business;
}

const DISCOUNT_TYPES = ['percentage', 'fixed', 'combo', 'special'];

export default function OffersManager({ business }: OffersManagerProps) {
  const [offers, setOffers] = useState<Offer[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [discountType, setDiscountType] = useState('percentage');
  const [discountValue, setDiscountValue] = useState('');
  const [validUntil, setValidUntil] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadOffers();
  }, [business.id]);

  const loadOffers = async () => {
    const { data, error } = await supabase
      .from('offers')
      .select('*')
      .eq('business_id', business.id)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error loading offers:', error);
    } else {
      setOffers(data);
    }
    setLoading(false);
  };

  const handleAdd = async () => {
    if (!title.trim() || !description.trim() || !discountValue.trim()) return;

    const { error } = await supabase
      .from('offers')
      .insert({
        business_id: business.id,
        title: title.trim(),
        description: description.trim(),
        discount_type: discountType,
        discount_value: discountValue.trim(),
        is_active: true,
        valid_until: validUntil || null,
      });

    if (!error) {
      resetForm();
      loadOffers();
    }
  };

  const handleEdit = (offer: Offer) => {
    setEditingId(offer.id);
    setTitle(offer.title);
    setDescription(offer.description);
    setDiscountType(offer.discount_type);
    setDiscountValue(offer.discount_value);
    setValidUntil(offer.valid_until ? offer.valid_until.split('T')[0] : '');
  };

  const handleUpdate = async () => {
    if (!editingId || !title.trim() || !description.trim() || !discountValue.trim()) return;

    const { error } = await supabase
      .from('offers')
      .update({
        title: title.trim(),
        description: description.trim(),
        discount_type: discountType,
        discount_value: discountValue.trim(),
        valid_until: validUntil || null,
      })
      .eq('id', editingId);

    if (!error) {
      resetForm();
      loadOffers();
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this offer?')) return;

    const { error } = await supabase
      .from('offers')
      .delete()
      .eq('id', id);

    if (!error) {
      loadOffers();
    }
  };

  const toggleActive = async (id: string, currentStatus: boolean) => {
    await supabase
      .from('offers')
      .update({ is_active: !currentStatus })
      .eq('id', id);
    loadOffers();
  };

  const resetForm = () => {
    setIsAdding(false);
    setEditingId(null);
    setTitle('');
    setDescription('');
    setDiscountType('percentage');
    setDiscountValue('');
    setValidUntil('');
  };

  const isExpired = (validUntil: string | null) => {
    if (!validUntil) return false;
    return new Date(validUntil) < new Date();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-xl font-bold text-slate-900">Special Offers</h3>
          <p className="text-slate-600 text-sm mt-1">
            Create promotional offers that the AI will suggest to customers
          </p>
        </div>
        {!isAdding && !editingId && (
          <button
            onClick={() => setIsAdding(true)}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition"
          >
            <Plus className="w-4 h-4" />
            Add Offer
          </button>
        )}
      </div>

      {(isAdding || editingId) && (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 mb-6">
          <div className="mb-4">
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Offer Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Weekend Special - 20% Off"
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
            />
          </div>
          <div className="mb-4">
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Get 20% off on all orders this weekend!"
              rows={3}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition resize-none"
            />
          </div>
          <div className="grid md:grid-cols-3 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Discount Type
              </label>
              <select
                value={discountType}
                onChange={(e) => setDiscountType(e.target.value)}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
              >
                {DISCOUNT_TYPES.map(type => (
                  <option key={type} value={type}>
                    {type.charAt(0).toUpperCase() + type.slice(1)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Discount Value
              </label>
              <input
                type="text"
                value={discountValue}
                onChange={(e) => setDiscountValue(e.target.value)}
                placeholder="20% or Buy 1 Get 1"
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Valid Until (Optional)
              </label>
              <input
                type="date"
                value={validUntil}
                onChange={(e) => setValidUntil(e.target.value)}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
              />
            </div>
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
              onClick={resetForm}
              className="flex items-center gap-2 px-4 py-2 border border-slate-300 text-slate-700 rounded-lg font-medium hover:bg-slate-50 transition"
            >
              <X className="w-4 h-4" />
              Cancel
            </button>
          </div>
        </div>
      )}

      {offers.length === 0 && !isAdding ? (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-12 text-center">
          <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Tag className="w-8 h-8 text-slate-400" />
          </div>
          <p className="text-slate-600 mb-4">No offers yet</p>
          <button
            onClick={() => setIsAdding(true)}
            className="text-blue-600 font-medium hover:text-blue-700 transition"
          >
            Create your first offer
          </button>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {offers.map((offer) => (
            <div key={offer.id} className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <Tag className="w-5 h-5 text-blue-600" />
                    <h4 className="font-bold text-slate-900">{offer.title}</h4>
                  </div>
                  <p className="text-sm text-slate-600 mb-3">{offer.description}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 mb-4">
                <span className="px-3 py-1 bg-blue-100 text-blue-700 text-sm font-medium rounded-full">
                  {offer.discount_value}
                </span>
                <span className={`px-3 py-1 text-sm rounded-full ${
                  offer.is_active && !isExpired(offer.valid_until)
                    ? 'bg-green-100 text-green-700'
                    : 'bg-slate-100 text-slate-600'
                }`}>
                  {isExpired(offer.valid_until) ? 'Expired' : offer.is_active ? 'Active' : 'Inactive'}
                </span>
              </div>
              {offer.valid_until && (
                <p className="text-xs text-slate-500 mb-4">
                  Valid until: {new Date(offer.valid_until).toLocaleDateString()}
                </p>
              )}
              <div className="flex gap-2">
                <button
                  onClick={() => toggleActive(offer.id, offer.is_active)}
                  className="flex-1 px-3 py-2 text-sm border border-slate-300 text-slate-700 rounded-lg font-medium hover:bg-slate-50 transition"
                >
                  {offer.is_active ? 'Deactivate' : 'Activate'}
                </button>
                <button
                  onClick={() => handleEdit(offer)}
                  className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDelete(offer.id)}
                  className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

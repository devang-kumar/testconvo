import { useState, useEffect } from 'react';
import { Plus, CreditCard as Edit2, Trash2, Save, X, Package } from 'lucide-react';
import { supabase, Business, ProductService } from '../../lib/supabase';

interface ProductsManagerProps {
  business: Business;
}

const CATEGORIES = ['Food', 'Beverage', 'Service', 'Product', 'Package', 'Other'];

export default function ProductsManager({ business }: ProductsManagerProps) {
  const [products, setProducts] = useState<ProductService[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Food');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProducts();
  }, [business.id]);

  const loadProducts = async () => {
    const { data, error } = await supabase
      .from('products_services')
      .select('*')
      .eq('business_id', business.id)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error loading products:', error);
    } else {
      setProducts(data);
    }
    setLoading(false);
  };

  const handleAdd = async () => {
    if (!name.trim()) return;

    const { error } = await supabase
      .from('products_services')
      .insert({
        business_id: business.id,
        name: name.trim(),
        price: price ? parseFloat(price) : null,
        description: description.trim() || null,
        category,
        is_active: true,
      });

    if (!error) {
      resetForm();
      loadProducts();
    }
  };

  const handleEdit = (product: ProductService) => {
    setEditingId(product.id);
    setName(product.name);
    setPrice(product.price?.toString() || '');
    setDescription(product.description || '');
    setCategory(product.category);
  };

  const handleUpdate = async () => {
    if (!editingId || !name.trim()) return;

    const { error } = await supabase
      .from('products_services')
      .update({
        name: name.trim(),
        price: price ? parseFloat(price) : null,
        description: description.trim() || null,
        category,
      })
      .eq('id', editingId);

    if (!error) {
      resetForm();
      loadProducts();
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this item?')) return;

    const { error } = await supabase
      .from('products_services')
      .delete()
      .eq('id', id);

    if (!error) {
      loadProducts();
    }
  };

  const toggleActive = async (id: string, currentStatus: boolean) => {
    await supabase
      .from('products_services')
      .update({ is_active: !currentStatus })
      .eq('id', id);
    loadProducts();
  };

  const resetForm = () => {
    setIsAdding(false);
    setEditingId(null);
    setName('');
    setPrice('');
    setDescription('');
    setCategory('Food');
  };

  const getCurrencySymbol = (currency: string) => {
    const symbols: { [key: string]: string } = {
      'INR': '₹',
      'USD': '$',
      'AED': 'AED',
      'BHD': 'BHD',
      'SAR': 'SAR',
      'QAR': 'QR',
      'OMR': 'OMR',
      'EUR': '€',
      'GBP': '£',
    };
    return symbols[currency] || currency;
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
          <h3 className="text-xl font-bold text-slate-900">Products & Services</h3>
          <p className="text-slate-600 text-sm mt-1">
            Manage your offerings that the AI will recommend to customers
          </p>
        </div>
        {!isAdding && !editingId && (
          <button
            onClick={() => setIsAdding(true)}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition"
          >
            <Plus className="w-4 h-4" />
            Add Product/Service
          </button>
        )}
      </div>

      {(isAdding || editingId) && (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 mb-6">
          <div className="grid md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Margherita Pizza"
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Price ({getCurrencySymbol(business.currency)})
              </label>
              <input
                type="number"
                step="0.01"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="299"
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
              />
            </div>
          </div>
          <div className="mb-4">
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
            >
              {CATEGORIES.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>
          <div className="mb-4">
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Description (Optional)
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Fresh tomato sauce, mozzarella, and basil"
              rows={3}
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
              onClick={resetForm}
              className="flex items-center gap-2 px-4 py-2 border border-slate-300 text-slate-700 rounded-lg font-medium hover:bg-slate-50 transition"
            >
              <X className="w-4 h-4" />
              Cancel
            </button>
          </div>
        </div>
      )}

      {products.length === 0 && !isAdding ? (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-12 text-center">
          <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Package className="w-8 h-8 text-slate-400" />
          </div>
          <p className="text-slate-600 mb-4">No products or services yet</p>
          <button
            onClick={() => setIsAdding(true)}
            className="text-blue-600 font-medium hover:text-blue-700 transition"
          >
            Add your first product or service
          </button>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {products.map((product) => (
            <div key={product.id} className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="font-bold text-slate-900">{product.name}</h4>
                    <span className={`px-2 py-0.5 text-xs rounded-full ${
                      product.is_active ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-600'
                    }`}>
                      {product.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                  <p className="text-sm text-slate-500">{product.category}</p>
                </div>
              </div>
              {product.price && (
                <p className="text-2xl font-bold text-blue-600 mb-2">
                  {getCurrencySymbol(business.currency)} {product.price}
                </p>
              )}
              {product.description && (
                <p className="text-sm text-slate-600 mb-4 line-clamp-2">{product.description}</p>
              )}
              <div className="flex gap-2">
                <button
                  onClick={() => toggleActive(product.id, product.is_active)}
                  className="flex-1 px-3 py-2 text-sm border border-slate-300 text-slate-700 rounded-lg font-medium hover:bg-slate-50 transition"
                >
                  {product.is_active ? 'Deactivate' : 'Activate'}
                </button>
                <button
                  onClick={() => handleEdit(product)}
                  className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDelete(product.id)}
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

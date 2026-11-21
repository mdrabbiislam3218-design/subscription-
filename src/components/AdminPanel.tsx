import React, { useState } from 'react';
import { Order, Product } from '../types';
import { ShieldCheck, Package, Plus, Trash2, Edit, TrendingUp, DollarSign, Users, CheckCircle, RefreshCw, Clock, Image, X } from 'lucide-react';
import { db, doc, setDoc, collection, addDoc, deleteDoc } from '../firebase';

interface AdminPanelProps {
  user: any;
  orders: Order[];
  products: Product[];
  onUpdateOrderStatus: (orderId: string, newStatus: 'Pending' | 'Processing' | 'Completed') => void;
  onAddProduct: (product: Product) => void;
  onEditProduct: (product: Product) => void;
  onDeleteProduct: (productId: string) => void;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({
  user,
  orders,
  products,
  onUpdateOrderStatus,
  onAddProduct,
  onEditProduct,
  onDeleteProduct
}) => {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'orders' | 'products' | 'add-product'>('dashboard');
  
  // New/Edit Product Form State
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Windows');
  const [price, setPrice] = useState('');
  const [originalPrice, setOriginalPrice] = useState('');
  const [warranty, setWarranty] = useState('Lifetime Warranty');
  const [deliveryType, setDeliveryType] = useState<'Instant Automated' | 'Within 15 Mins' | 'Manual Verification'>('Instant Automated');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState('https://images.unsplash.com/photo-1629654297299-c8506221ca97?auto=format&fit=crop&w=800&q=80');
  const [badge, setBadge] = useState('Best Seller');

  // Check admin email
  const isAdmin = user && user.email === 'pannalsallr@gmail.com';

  if (!isAdmin) {
    return (
      <div className="max-w-md mx-auto px-4 py-24 text-center space-y-4">
        <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto">
          <ShieldCheck className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Access Denied</h2>
        <p className="text-xs text-slate-500">
          This Control Panel is restricted to administrators only. You are signed in as <span className="font-semibold text-slate-700 dark:text-slate-300">{user ? user.email : 'Guest'}</span>. Please sign in with <code className="text-blue-600 font-mono">pannalsallr@gmail.com</code> to access admin controls.
        </p>
      </div>
    );
  }

  const totalSales = orders.reduce((acc, o) => acc + o.totalAmount, 0);

  const handleStartEdit = (product: Product) => {
    setEditingProductId(product.id);
    setName(product.name);
    setCategory(product.category);
    setPrice(product.price.toString());
    setOriginalPrice(product.originalPrice.toString());
    setWarranty(product.warranty);
    setDeliveryType(product.deliveryType);
    setDescription(product.description);
    setImage(product.image);
    setBadge(product.badge || 'Best Seller');
    setActiveTab('add-product');
  };

  const handleResetForm = () => {
    setEditingProductId(null);
    setName('');
    setCategory('Windows');
    setPrice('');
    setOriginalPrice('');
    setWarranty('Lifetime Warranty');
    setDescription('');
    setImage('https://images.unsplash.com/photo-1629654297299-c8506221ca97?auto=format&fit=crop&w=800&q=80');
    setBadge('Best Seller');
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !price) {
      alert('Please fill in product name and price.');
      return;
    }

    if (editingProductId) {
      const updatedProd: Product = {
        id: editingProductId,
        name,
        category,
        price: Number(price),
        originalPrice: Number(originalPrice) || Number(price) * 1.3,
        rating: 5.0,
        reviewsCount: 10,
        soldCount: 50,
        image,
        description,
        badge,
        features: ['100% Genuine Retail Key', 'Official Online Activation', 'Instant Automated Delivery'],
        inStock: true,
        warranty,
        deliveryType
      };
      onEditProduct(updatedProd);
      alert('Product updated successfully!');
    } else {
      const newProd: Product = {
        id: 'prod-' + Date.now(),
        name,
        category,
        price: Number(price),
        originalPrice: Number(originalPrice) || Number(price) * 1.3,
        rating: 5.0,
        reviewsCount: 1,
        soldCount: 0,
        image,
        description,
        badge,
        features: ['100% Genuine Retail Key', 'Official Online Activation', 'Instant Automated Delivery'],
        inStock: true,
        warranty,
        deliveryType
      };
      onAddProduct(newProd);
      alert('Product added successfully!');
    }

    handleResetForm();
    setActiveTab('products');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-12 space-y-8">
      
      {/* Admin Header */}
      <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-indigo-950 text-white rounded-3xl p-8 shadow-xl flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-1 text-center md:text-left">
          <div className="inline-flex items-center gap-2 bg-blue-500/20 text-blue-300 text-xs font-semibold px-3 py-1 rounded-full border border-blue-400/30">
            <ShieldCheck className="w-4 h-4 text-blue-400" />
            <span>SubStore BD Secure Admin Control Panel</span>
          </div>
          <h1 className="text-3xl font-extrabold text-white">Welcome, Admin Rabbi</h1>
          <p className="text-xs text-slate-300">Manage orders, update live statuses, and add or edit digital products.</p>
        </div>

        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-xs font-mono bg-white/10 px-3 py-1 rounded-lg text-slate-200">pannalsallr@gmail.com</span>
        </div>
      </div>

      {/* Admin Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto border-b border-slate-200 dark:border-slate-800 pb-2">
        <button
          onClick={() => setActiveTab('dashboard')}
          className={`px-6 py-3 rounded-xl text-xs font-bold transition-all ${activeTab === 'dashboard' ? 'bg-blue-600 text-white shadow' : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800'}`}
        >
          📊 Dashboard & Analytics
        </button>
        <button
          onClick={() => setActiveTab('orders')}
          className={`px-6 py-3 rounded-xl text-xs font-bold transition-all ${activeTab === 'orders' ? 'bg-blue-600 text-white shadow' : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800'}`}
        >
          📦 Orders Management ({orders.length})
        </button>
        <button
          onClick={() => setActiveTab('products')}
          className={`px-6 py-3 rounded-xl text-xs font-bold transition-all ${activeTab === 'products' ? 'bg-blue-600 text-white shadow' : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800'}`}
        >
          🛍️ Product Catalog ({products.length})
        </button>
        <button
          onClick={() => { handleResetForm(); setActiveTab('add-product'); }}
          className={`px-6 py-3 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${activeTab === 'add-product' ? 'bg-emerald-600 text-white shadow' : 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200'}`}
        >
          <Plus className="w-4 h-4" />
          <span>Add New Product</span>
        </button>
      </div>

      {/* Tab 1: Dashboard */}
      {activeTab === 'dashboard' && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-3xl shadow-sm space-y-2">
              <div className="flex items-center justify-between text-slate-400">
                <span className="text-xs font-semibold uppercase tracking-wider">Total Revenue</span>
                <DollarSign className="w-5 h-5 text-emerald-500" />
              </div>
              <div className="text-3xl font-extrabold text-slate-900 dark:text-white">৳{totalSales.toLocaleString()}</div>
              <div className="text-[11px] text-emerald-600 font-medium">Real-time Firestore sales analytics</div>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-3xl shadow-sm space-y-2">
              <div className="flex items-center justify-between text-slate-400">
                <span className="text-xs font-semibold uppercase tracking-wider">Total Orders</span>
                <Package className="w-5 h-5 text-blue-500" />
              </div>
              <div className="text-3xl font-extrabold text-slate-900 dark:text-white">{orders.length}</div>
              <div className="text-[11px] text-blue-600 font-medium">Customer purchases processed</div>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-3xl shadow-sm space-y-2">
              <div className="flex items-center justify-between text-slate-400">
                <span className="text-xs font-semibold uppercase tracking-wider">Active Products</span>
                <TrendingUp className="w-5 h-5 text-purple-500" />
              </div>
              <div className="text-3xl font-extrabold text-slate-900 dark:text-white">{products.length}</div>
              <div className="text-[11px] text-purple-600 font-medium">Digital licenses & subscriptions</div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Orders Management */}
      {activeTab === 'orders' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">Customer Orders Management</h3>
            <span className="text-xs text-slate-500">Update status to instantly notify customers in real time</span>
          </div>

          {orders.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-12 text-center text-slate-500">
              No orders received yet.
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map(order => (
                <div key={order.id} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 space-y-4 shadow-sm">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800 text-xs">
                    <div>
                      <div className="font-mono font-bold text-slate-900 dark:text-white text-sm">{order.id}</div>
                      <div className="text-slate-500">Customer: <strong className="text-slate-700 dark:text-slate-300">{order.customerName}</strong> ({order.customerPhone} / {order.customerEmail})</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-slate-500">Status:</span>
                      <select
                        value={order.status}
                        onChange={(e) => onUpdateOrderStatus(order.id, e.target.value as any)}
                        className="bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 font-bold px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs outline-none"
                      >
                        <option value="Pending">Pending</option>
                        <option value="Processing">Processing</option>
                        <option value="Completed">Delivered / Completed</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">Ordered Items & Keys</div>
                    {order.licenseKeys && order.licenseKeys.map((lk, idx) => (
                      <div key={idx} className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl text-xs space-y-1">
                        <div className="font-semibold text-slate-900 dark:text-white">{lk.productName}</div>
                        <div className="font-mono text-blue-600 dark:text-blue-400 bg-white dark:bg-slate-900 p-2 rounded border border-slate-200 dark:border-slate-800 select-all">
                          {lk.key}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="flex items-center justify-between text-xs pt-2 font-medium">
                    <span className="text-slate-500">Payment: {order.paymentMethod} on {order.date}</span>
                    <span className="text-sm font-extrabold text-blue-600">Total: ৳{order.totalAmount.toLocaleString()}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Products Management */}
      {activeTab === 'products' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">Store Product Catalog ({products.length})</h3>
            <button
              onClick={() => { handleResetForm(); setActiveTab('add-product'); }}
              className="bg-blue-600 text-white px-4 py-2 rounded-xl text-xs font-semibold shadow flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Add Product</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {products.map(product => (
              <div key={product.id} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-sm flex flex-col justify-between">
                <div>
                  <div className="aspect-[16/10] bg-slate-100 dark:bg-slate-800 relative">
                    <img src={product.image} alt={product.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                    <span className="absolute top-3 left-3 bg-blue-600 text-white text-[10px] font-bold px-2.5 py-1 rounded-lg">
                      {product.category}
                    </span>
                  </div>
                  <div className="p-5 space-y-2">
                    <h4 className="font-bold text-slate-900 dark:text-white text-sm line-clamp-2">{product.name}</h4>
                    <div className="text-xs text-slate-500">{product.warranty}</div>
                    <div className="text-lg font-extrabold text-blue-600">৳{product.price.toLocaleString()}</div>
                  </div>
                </div>

                <div className="p-5 pt-0 grid grid-cols-2 gap-2">
                  <button
                    onClick={() => handleStartEdit(product)}
                    className="bg-blue-50 dark:bg-blue-950/40 hover:bg-blue-100 text-blue-600 dark:text-blue-400 font-semibold py-2.5 rounded-xl text-xs transition-colors flex items-center justify-center gap-1.5 border border-blue-200 dark:border-blue-900"
                  >
                    <Edit className="w-4 h-4" />
                    <span>Edit</span>
                  </button>

                  <button
                    onClick={() => {
                      if (confirm(`Are you sure you want to delete ${product.name}?`)) {
                        onDeleteProduct(product.id);
                      }
                    }}
                    className="bg-red-50 dark:bg-red-950/40 hover:bg-red-100 text-red-600 dark:text-red-400 font-semibold py-2.5 rounded-xl text-xs transition-colors flex items-center justify-center gap-1.5 border border-red-200 dark:border-red-900"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 4: Add / Edit Product Form */}
      {activeTab === 'add-product' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 sm:p-12 shadow-sm max-w-2xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-2xl font-bold text-slate-900 dark:text-white">
                {editingProductId ? 'Edit Digital Product' : 'Add New Digital Product'}
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                {editingProductId ? 'Update existing product details below.' : 'Fill out the details below to list a new software license or subscription.'}
              </p>
            </div>
            <button
              onClick={() => { handleResetForm(); setActiveTab('products'); }}
              className="text-xs text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
            >
              Cancel
            </button>
          </div>

          <form onSubmit={handleSaveProduct} className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Product Title</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Windows 11 Pro Retail License"
                className="w-full bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-3.5 py-2.5 rounded-xl text-sm border border-transparent focus:border-blue-500 outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-3.5 py-2.5 rounded-xl text-sm border border-transparent focus:border-blue-500 outline-none"
                >
                  <option>Windows</option>
                  <option>Microsoft Office</option>
                  <option>AI Subscriptions</option>
                  <option>VPN & Security</option>
                  <option>Streaming & Social</option>
                  <option>Productivity</option>
                  <option>Professional</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Warranty</label>
                <input
                  type="text"
                  value={warranty}
                  onChange={(e) => setWarranty(e.target.value)}
                  placeholder="e.g. Lifetime Warranty"
                  className="w-full bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-3.5 py-2.5 rounded-xl text-sm border border-transparent focus:border-blue-500 outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Selling Price (৳)</label>
                <input
                  type="number"
                  required
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="350"
                  className="w-full bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-3.5 py-2.5 rounded-xl text-sm border border-transparent focus:border-blue-500 outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Original Price (৳)</label>
                <input
                  type="number"
                  value={originalPrice}
                  onChange={(e) => setOriginalPrice(e.target.value)}
                  placeholder="650"
                  className="w-full bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-3.5 py-2.5 rounded-xl text-sm border border-transparent focus:border-blue-500 outline-none"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Image Gallery URL (Unsplash / Direct Link)</label>
              <input
                type="text"
                value={image}
                onChange={(e) => setImage(e.target.value)}
                placeholder="https://images.unsplash.com/..."
                className="w-full bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-3.5 py-2.5 rounded-xl text-sm border border-transparent focus:border-blue-500 outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Product Description</label>
              <textarea
                rows={3}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Genuine license with instant automated delivery..."
                className="w-full bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 p-3.5 rounded-xl text-sm border border-transparent focus:border-blue-500 outline-none resize-none"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3.5 rounded-xl text-sm shadow-lg shadow-blue-500/20 transition-colors"
            >
              {editingProductId ? 'Save Product Changes' : 'Publish New Product'}
            </button>
          </form>
        </div>
      )}

    </div>
  );
};

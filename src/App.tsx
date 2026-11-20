import React, { useState, useEffect } from 'react';
import { CATEGORIES, PRODUCTS, REVIEWS } from './data';
import { Product, CartItem, Order } from './types';
import { LandingPage } from './components/LandingPage';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { ProductCard } from './components/ProductCard';
import { ProductDetailModal } from './components/ProductDetailModal';
import { CartDrawer } from './components/CartDrawer';
import { OrdersPortal } from './components/OrdersPortal';
import { ResellerPortal } from './components/ResellerPortal';
import { BlogSection } from './components/BlogSection';
import { AccountPortal } from './components/AccountPortal';
import { WhatsAppModal } from './components/WhatsAppModal';
import { ShieldCheck, Star, Headphones, Award, Zap, ArrowLeft } from 'lucide-react';

export default function App() {
  const [showLanding, setShowLanding] = useState<boolean>(true);
  const [currentTab, setCurrentTab] = useState<string>('shop');
  const [selectedCategory, setSelectedCategory] = useState<string>('All Products');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([
    {
      id: 'ORD-892104',
      date: 'Nov 18, 2026, 04:22 PM',
      items: [{ product: PRODUCTS[0], quantity: 1 }],
      totalAmount: 350,
      paymentMethod: 'bKash',
      status: 'Completed',
      customerName: 'Naimul Islam Rabbi',
      customerPhone: '01712345678',
      customerEmail: 'rabbi@gmail.com',
      licenseKeys: [{ productName: PRODUCTS[0].name, key: 'WINKEY-8X92-K9L1-M3P4' }]
    }
  ]);
  const [cartOpen, setCartOpen] = useState<boolean>(false);
  const [whatsappOpen, setWhatsappOpen] = useState<boolean>(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [darkMode, setDarkMode] = useState<boolean>(false);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const handleAddToCart = (product: Product, quantity = 1) => {
    setCartItems(prev => {
      const existing = prev.find(item => item.product.id === product.id);
      if (existing) {
        return prev.map(item =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [...prev, { product, quantity }];
    });
    setCartOpen(true);
  };

  const handleBuyNow = (product: Product, quantity = 1) => {
    setCartItems(prev => {
      const existing = prev.find(item => item.product.id === product.id);
      if (existing) {
        return prev.map(item =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [...prev, { product, quantity }];
    });
    setCartOpen(true);
  };

  const handleWhatsAppOrder = (product: Product) => {
    setWhatsappOpen(true);
  };

  const handleUpdateQuantity = (productId: string, delta: number) => {
    setCartItems(prev => prev.map(item => {
      if (item.product.id === productId) {
        const newQty = item.quantity + delta;
        return newQty > 0 ? { ...item, quantity: newQty } : null;
      }
      return item;
    }).filter(Boolean) as CartItem[]);
  };

  const handleRemoveItem = (productId: string) => {
    setCartItems(prev => prev.filter(item => item.product.id !== productId));
  };

  const handleCheckoutComplete = (newOrder: Order) => {
    setOrders(prev => [newOrder, ...prev]);
    setCartItems([]);
  };

  const filteredProducts = PRODUCTS.filter(prod => {
    const matchesCategory = selectedCategory === 'All Products' || prod.category === selectedCategory;
    const matchesSearch = prod.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          prod.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          prod.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  if (showLanding) {
    return (
      <LandingPage
        onEnterStore={() => setShowLanding(false)}
        onOpenWhatsApp={() => setWhatsappOpen(true)}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 transition-colors">
      
      {/* Top Navbar */}
      <Navbar
        cartItems={cartItems}
        onOpenCart={() => setCartOpen(true)}
        onSelectTab={setCurrentTab}
        currentTab={currentTab}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode(!darkMode)}
        onOpenWhatsApp={() => setWhatsappOpen(true)}
      />

      {/* Back to Landing Page Bar */}
      <div className="bg-slate-900 text-slate-300 text-xs py-2 px-4 flex items-center justify-between">
        <button
          onClick={() => setShowLanding(true)}
          className="flex items-center gap-1.5 hover:text-white transition-colors font-medium"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Landing Overview</span>
        </button>
        <span className="text-emerald-400 font-medium">✨ SubStore BD Storefront Active</span>
      </div>

      {/* Main Content Router */}
      <main className="flex-1 pb-20 md:pb-12">
        {currentTab === 'shop' && (
          <>
            <Hero onExploreClick={() => {
              const el = document.getElementById('product-catalog');
              el?.scrollIntoView({ behavior: 'smooth' });
            }} />

            <div id="product-catalog" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
              
              {/* Category Filter Pills */}
              <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
                {CATEGORIES.map(cat => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-5 py-2.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${selectedCategory === cat ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20' : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-blue-500'}`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {/* Products Grid */}
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                      {selectedCategory}
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Showing {filteredProducts.length} verified digital products with instant automated delivery
                    </p>
                  </div>
                </div>

                {filteredProducts.length === 0 ? (
                  <div className="bg-white dark:bg-slate-900 rounded-3xl p-16 text-center border border-slate-200 dark:border-slate-800 space-y-3">
                    <p className="text-base font-bold text-slate-700 dark:text-slate-300">No products found matching your search.</p>
                    <button
                      onClick={() => { setSearchQuery(''); setSelectedCategory('All Products'); }}
                      className="bg-blue-600 text-white text-xs font-semibold px-5 py-2 rounded-xl"
                    >
                      Reset Filters
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                    {filteredProducts.map(product => (
                      <ProductCard
                        key={product.id}
                        product={product}
                        onAddToCart={handleAddToCart}
                        onBuyNow={handleBuyNow}
                        onViewDetails={setSelectedProduct}
                        onWhatsAppOrder={handleWhatsAppOrder}
                      />
                    ))}
                  </div>
                )}
              </div>

              {/* Trust Badges Bar */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6 py-12 border-y border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-4 p-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                  <div className="w-12 h-12 bg-blue-50 dark:bg-blue-950 text-blue-600 rounded-xl flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-slate-900 dark:text-white">100% Genuine</h4>
                    <p className="text-xs text-slate-500">Official Microsoft & OEM retail licenses</p>
                  </div>
                </div>

                <div className="flex items-center gap-4 p-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                  <div className="w-12 h-12 bg-emerald-50 dark:bg-emerald-950 text-emerald-600 rounded-xl flex items-center justify-center shrink-0">
                    <Zap className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-slate-900 dark:text-white">Instant Delivery</h4>
                    <p className="text-xs text-slate-500">Automated key on screen & email</p>
                  </div>
                </div>

                <div className="flex items-center gap-4 p-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                  <div className="w-12 h-12 bg-amber-50 dark:bg-amber-950 text-amber-600 rounded-xl flex items-center justify-center shrink-0">
                    <Award className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-slate-900 dark:text-white">Lifetime Warranty</h4>
                    <p className="text-xs text-slate-500">Free replacement on activation issues</p>
                  </div>
                </div>

                <div className="flex items-center gap-4 p-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                  <div className="w-12 h-12 bg-purple-50 dark:bg-purple-950 text-purple-600 rounded-xl flex items-center justify-center shrink-0">
                    <Headphones className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-slate-900 dark:text-white">24/7 Support</h4>
                    <p className="text-xs text-slate-500">Real engineers ready on WhatsApp</p>
                  </div>
                </div>
              </div>

              {/* Customer Reviews Section */}
              <div className="space-y-6 pb-8">
                <div className="text-center space-y-1 max-w-xl mx-auto">
                  <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white">What Our Customers Say</h3>
                  <p className="text-xs text-slate-500">Rated 4.9/5 stars by over 10,000+ satisfied customers across Bangladesh</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  {REVIEWS.map(rev => (
                    <div key={rev.id} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-3xl space-y-4 shadow-sm flex flex-col justify-between">
                      <div className="space-y-3">
                        <div className="flex items-center gap-1 text-amber-500">
                          {[...Array(rev.rating)].map((_, i) => (
                            <Star key={i} className="w-4 h-4 fill-current" />
                          ))}
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                          "{rev.comment}"
                        </p>
                      </div>
                      <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                        <div>
                          <div className="font-bold text-slate-900 dark:text-white">{rev.author}</div>
                          <div className="text-slate-400">{rev.location}</div>
                        </div>
                        <span className="text-[10px] bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded text-slate-500">
                          {rev.date}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          </>
        )}

        {currentTab === 'reseller' && (
          <ResellerPortal onOpenWhatsApp={() => setWhatsappOpen(true)} />
        )}

        {currentTab === 'blog' && (
          <BlogSection />
        )}

        {currentTab === 'orders' && (
          <OrdersPortal orders={orders} onShopMore={() => setCurrentTab('shop')} />
        )}

        {currentTab === 'account' && (
          <AccountPortal orders={orders} onShopMore={() => setCurrentTab('shop')} onLogout={() => setShowLanding(true)} />
        )}
      </main>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 py-12 px-4 sm:px-6 lg:px-8 border-t border-slate-800">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-white font-bold text-lg">
              <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <span>SubStore BD</span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Bangladesh’s most trusted automated platform for instant digital software licenses, Windows keys, AI subscriptions, and premium accounts.
            </p>
          </div>

          <div>
            <h4 className="text-white font-semibold text-sm mb-4">Quick Links</h4>
            <ul className="space-y-2 text-xs">
              <li><button onClick={() => setCurrentTab('shop')} className="hover:text-white transition-colors">Home Storefront</button></li>
              <li><button onClick={() => setCurrentTab('reseller')} className="hover:text-white transition-colors">B2B Reseller Portal</button></li>
              <li><button onClick={() => setCurrentTab('blog')} className="hover:text-white transition-colors">Activation Guides & Blog</button></li>
              <li><button onClick={() => setCurrentTab('orders')} className="hover:text-white transition-colors">My License Keys</button></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold text-sm mb-4">Popular Categories</h4>
            <ul className="space-y-2 text-xs">
              <li><button onClick={() => { setCurrentTab('shop'); setSelectedCategory('Windows'); }} className="hover:text-white transition-colors">Windows 11 Pro Keys</button></li>
              <li><button onClick={() => { setCurrentTab('shop'); setSelectedCategory('Microsoft Office'); }} className="hover:text-white transition-colors">Microsoft Office 2021</button></li>
              <li><button onClick={() => { setCurrentTab('shop'); setSelectedCategory('AI Subscriptions'); }} className="hover:text-white transition-colors">ChatGPT Plus & Gemini</button></li>
              <li><button onClick={() => { setCurrentTab('shop'); setSelectedCategory('VPN & Security'); }} className="hover:text-white transition-colors">Proton & Nord VPN</button></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold text-sm mb-4">Secure Payment Partners</h4>
            <p className="text-xs text-slate-400 mb-3">Pay safely via bKash, Nagad, Rocket, and Visa/Mastercard.</p>
            <div className="flex flex-wrap gap-2 text-xs font-bold">
              <span className="bg-pink-900/40 text-pink-300 px-3 py-1.5 rounded-lg border border-pink-700/50">bKash</span>
              <span className="bg-orange-900/40 text-orange-300 px-3 py-1.5 rounded-lg border border-orange-700/50">Nagad</span>
              <span className="bg-purple-900/40 text-purple-300 px-3 py-1.5 rounded-lg border border-purple-700/50">Rocket</span>
              <span className="bg-blue-900/40 text-blue-300 px-3 py-1.5 rounded-lg border border-blue-700/50">SSLCommerz</span>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto pt-8 border-t border-slate-800 text-center text-xs text-slate-500 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>© 2026 SubStore BD. All rights reserved. Govt Verified Authentic Digital Store.</div>
          <div className="flex items-center gap-4">
            <button onClick={() => setWhatsappOpen(true)} className="hover:text-white transition-colors">24/7 WhatsApp Support</button>
            <span>·</span>
            <span>Privacy Policy</span>
            <span>·</span>
            <span>Terms of Service</span>
          </div>
        </div>
      </footer>

      {/* Modals and Drawers */}
      <ProductDetailModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={handleAddToCart}
        onBuyNow={handleBuyNow}
        onWhatsAppOrder={handleWhatsAppOrder}
      />

      <CartDrawer
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        cartItems={cartItems}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onCheckoutComplete={handleCheckoutComplete}
      />

      <WhatsAppModal
        isOpen={whatsappOpen}
        onClose={() => setWhatsappOpen(false)}
      />

    </div>
  );
};

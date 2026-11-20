import React, { useState, useEffect } from 'react';
import { CATEGORIES, PRODUCTS, REVIEWS } from './data';
import { Product, CartItem, Order } from './types';
import { auth, googleProvider, signInWithPopup, signOut, db, doc, getDoc, setDoc, collection, getDocs, addDoc, query, where } from './firebase';
import { onAuthStateChanged } from 'firebase/auth';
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
import { ShieldCheck, Star, Headphones, Award, Zap, ArrowLeft, LogIn } from 'lucide-react';

export default function App() {
  const [user, setUser] = useState<any>(null);
  const [userProfile, setUserProfile] = useState<{ balance: number; displayName: string; phoneNumber: string; email: string } | null>(null);
  const [showLanding, setShowLanding] = useState<boolean>(true);
  const [currentTab, setCurrentTab] = useState<string>('shop');
  const [selectedCategory, setSelectedCategory] = useState<string>('All Products');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [cartOpen, setCartOpen] = useState<boolean>(false);
  const [whatsappOpen, setWhatsappOpen] = useState<boolean>(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [darkMode, setDarkMode] = useState<boolean>(false);

  // Firebase Auth State Listener & Firestore User & Orders Sync
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        // Fetch or initialize user profile & balance in Firestore
        const userRef = doc(db, 'users', firebaseUser.uid);
        const userSnap = await getDoc(userRef);
        if (userSnap.exists()) {
          const data = userSnap.data();
          setUserProfile({
            balance: data.balance ?? 5000,
            displayName: data.displayName || firebaseUser.displayName || '',
            phoneNumber: data.phoneNumber || '',
            email: data.email || firebaseUser.email || ''
          });
        } else {
          // Initialize new user with ৳5,000 real starting balance
          const initialProfile = {
            uid: firebaseUser.uid,
            email: firebaseUser.email || '',
            displayName: firebaseUser.displayName || 'SubStore Customer',
            phoneNumber: '01712345678',
            balance: 5000,
            createdAt: new Date().toISOString()
          };
          await setDoc(userRef, initialProfile);
          setUserProfile(initialProfile);
        }

        // Fetch user orders from Firestore
        try {
          const ordersQuery = query(collection(db, 'orders'), where('userId', '==', firebaseUser.uid));
          const querySnapshot = await getDocs(ordersQuery);
          const userOrders: Order[] = [];
          querySnapshot.forEach((docSnap) => {
            userOrders.push(docSnap.data() as Order);
          });
          if (userOrders.length > 0) {
            setOrders(userOrders);
          }
        } catch (e) {
          console.error("Error fetching orders:", e);
        }
      } else {
        setUserProfile(null);
        setOrders([]);
      }
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const handleGoogleLogin = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      setShowLanding(false);
    } catch (error) {
      console.error("Google Sign-In Error:", error);
      alert("Google Sign-In failed or was cancelled.");
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      setUser(null);
      setUserProfile(null);
    } catch (error) {
      console.error("Sign Out Error:", error);
    }
  };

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

  const handleCheckoutComplete = async (newOrder: Order) => {
    // Save order to Firestore if user is logged in
    if (user) {
      try {
        await setDoc(doc(db, 'orders', newOrder.id), {
          ...newOrder,
          userId: user.uid
        });

        // Deduct from real user balance in Firestore
        if (userProfile) {
          const newBalance = Math.max(0, userProfile.balance - newOrder.totalAmount);
          await setDoc(doc(db, 'users', user.uid), {
            ...userProfile,
            balance: newBalance
          }, { merge: true });
          setUserProfile({ ...userProfile, balance: newBalance });
        }
      } catch (err) {
        console.error("Error saving order to Firestore:", err);
      }
    }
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
      <div className="relative">
        {/* Top Google Sign-In Floating Bar */}
        <div className="absolute top-4 right-4 z-50 flex items-center gap-3">
          {user ? (
            <div className="flex items-center gap-2 bg-slate-900/80 border border-slate-700 px-4 py-2 rounded-xl text-xs font-semibold backdrop-blur-md">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
              <span>{user.displayName || user.email} (৳{userProfile?.balance?.toLocaleString() || 5000})</span>
              <button onClick={handleLogout} className="text-red-400 hover:underline ml-2">Sign Out</button>
            </div>
          ) : (
            <button
              onClick={handleGoogleLogin}
              className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-xl text-xs font-bold shadow-lg flex items-center gap-2 transition-transform hover:scale-105"
            >
              <LogIn className="w-4 h-4" />
              <span>Sign In with Google</span>
            </button>
          )}
        </div>

        <LandingPage
          onEnterStore={() => setShowLanding(false)}
          onOpenWhatsApp={() => setWhatsappOpen(true)}
        />
      </div>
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

      {/* Back to Landing Page & Real Firebase User Bar */}
      <div className="bg-slate-900 text-slate-300 text-xs py-2 px-4 flex items-center justify-between">
        <button
          onClick={() => setShowLanding(true)}
          className="flex items-center gap-1.5 hover:text-white transition-colors font-medium"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Landing Overview</span>
        </button>

        <div className="flex items-center gap-4">
          {user ? (
            <div className="flex items-center gap-2 text-xs font-semibold">
              <span className="text-emerald-400 font-mono">👤 {user.displayName || user.email}</span>
              <span className="bg-blue-600 text-white px-2.5 py-0.5 rounded-full font-bold">
                Wallet: ৳{userProfile?.balance?.toLocaleString() || 5000}
              </span>
              <button onClick={handleLogout} className="text-red-400 hover:underline ml-2">Sign Out</button>
            </div>
          ) : (
            <button
              onClick={handleGoogleLogin}
              className="bg-blue-600 text-white px-3 py-1 rounded-lg font-semibold flex items-center gap-1.5 shadow"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Sign In with Google</span>
            </button>
          )}
        </div>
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
          <AccountPortal
            user={user}
            userProfile={userProfile}
            orders={orders}
            onShopMore={() => setCurrentTab('shop')}
            onLogin={handleGoogleLogin}
            onLogout={handleLogout}
          />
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

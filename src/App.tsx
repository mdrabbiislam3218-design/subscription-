import React, { useState, useEffect } from 'react';
import { CATEGORIES, PRODUCTS, REVIEWS } from './data';
import { Product, CartItem, Order, DeliveredCredential } from './types';
import {
  auth,
  googleProvider,
  signInWithPopup,
  signOut,
  db,
  doc,
  getDoc,
  setDoc,
  deleteDoc,
  collection,
  getDocsFromServer,
  query,
  where,
  onSnapshot,
  isAdminEmail,
  handleFirestoreError,
  OperationType
} from './firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { Navbar } from './components/Navbar';
import { ProductCard } from './components/ProductCard';
import { ProductDetailModal } from './components/ProductDetailModal';
import { CartDrawer } from './components/CartDrawer';
import { OrdersPortal } from './components/OrdersPortal';
import { ResellerPortal } from './components/ResellerPortal';
import { BlogSection } from './components/BlogSection';
import { AccountPortal } from './components/AccountPortal';
import { AdminPanel } from './components/AdminPanel';
import { WhatsAppModal } from './components/WhatsAppModal';
import { StorefrontBanner } from './components/StorefrontBanner';
import { BrandLogo } from './components/BrandLogo';
import { ShieldCheck, Star, Headphones, Award, Zap, LogIn, User } from 'lucide-react';
import { getOrderTimestampMs } from './utils/dateTime';

function sortOrdersNewest(list: Order[]): Order[] {
  return [...list].sort((a, b) => getOrderTimestampMs(b) - getOrderTimestampMs(a));
}

function normalizeOrder(docId: string, raw: Record<string, any>): Order {
  return {
    id: typeof raw.id === 'string' && raw.id ? raw.id : docId,
    userId: typeof raw.userId === 'string' ? raw.userId : '',
    date: typeof raw.date === 'string' ? raw.date : '',
    createdAt: typeof raw.createdAt === 'string' ? raw.createdAt : '',
    items: Array.isArray(raw.items) ? raw.items : [],
    totalAmount: typeof raw.totalAmount === 'number' ? raw.totalAmount : Number(raw.totalAmount) || 0,
    paymentMethod: typeof raw.paymentMethod === 'string' && raw.paymentMethod ? raw.paymentMethod : 'bKash Personal',
    paymentNumber: typeof raw.paymentNumber === 'string' ? raw.paymentNumber : undefined,
    senderPhone: typeof raw.senderPhone === 'string' ? raw.senderPhone : undefined,
    trxId: typeof raw.trxId === 'string' ? raw.trxId : undefined,
    status:
      raw.status === 'Completed' || raw.status === 'Processing' || raw.status === 'Rejected'
        ? raw.status
        : 'Pending',
    customerName: typeof raw.customerName === 'string' && raw.customerName ? raw.customerName : 'Customer',
    customerPhone: typeof raw.customerPhone === 'string' ? raw.customerPhone : '',
    customerEmail: typeof raw.customerEmail === 'string' ? raw.customerEmail : '',
    licenseKeys: Array.isArray(raw.licenseKeys) ? raw.licenseKeys : []
  };
}

function stripUndefined<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

export default function App() {
  const [user, setUser] = useState<any>(null);
  const [userProfile, setUserProfile] = useState<{
    balance: number;
    displayName: string;
    phoneNumber: string;
    email: string;
  } | null>(null);
  const [currentTab, setCurrentTab] = useState<string>('shop');
  const [selectedCategory, setSelectedCategory] = useState<string>('All Products');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [productsList, setProductsList] = useState<Product[]>(PRODUCTS);
  const [cartOpen, setCartOpen] = useState<boolean>(false);
  const [whatsappOpen, setWhatsappOpen] = useState<boolean>(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [darkMode, setDarkMode] = useState<boolean>(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [firestoreWarning, setFirestoreWarning] = useState<string | null>(null);
  const [usersList, setUsersList] = useState<
    { uid: string; email: string; displayName: string; phoneNumber: string; balance: number; createdAt: string }[]
  >([]);

  const isAdmin = Boolean(user && isAdminEmail(user.email));

  // Auth listener & User Profile sync
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        try {
          const userRef = doc(db, 'users', firebaseUser.uid);
          const userSnap = await getDoc(userRef);
          if (userSnap.exists()) {
            const data = userSnap.data();
            setUserProfile({
              balance: typeof data.balance === 'number' ? data.balance : 0,
              displayName: data.displayName || firebaseUser.displayName || '',
              phoneNumber: data.phoneNumber || '',
              email: data.email || firebaseUser.email || ''
            });
          } else {
            const initialProfile = {
              uid: firebaseUser.uid,
              email: (firebaseUser.email || '').slice(0, 256),
              displayName: (firebaseUser.displayName || 'Net Zen Bd Customer').slice(0, 128),
              phoneNumber: '',
              balance: 0,
              createdAt: new Date().toISOString()
            };
            await setDoc(userRef, initialProfile);
            setUserProfile(initialProfile);
          }
        } catch (err) {
          console.error('Error syncing user profile:', err);
        }
      } else {
        setUserProfile(null);
        setOrders([]);
        setUsersList([]);
      }
    });
    return () => unsubscribe();
  }, []);

  // Orders real-time sync (Admin sees all orders; Customer sees own orders)
  useEffect(() => {
    if (!user) {
      setOrders([]);
      return;
    }

    setFirestoreWarning(null);
    let fallbackUnsubscribe: (() => void) | null = null;

    if (isAdmin) {
      const allOrdersRef = collection(db, 'orders');
      const unsubscribeAll = onSnapshot(
        allOrdersRef,
        (snapshot) => {
          setFirestoreWarning(null);
          const allOrders: Order[] = [];
          snapshot.forEach((docSnap) => {
            allOrders.push(normalizeOrder(docSnap.id, docSnap.data()));
          });
          setOrders(sortOrdersNewest(allOrders));
        },
        (error) => {
          console.error('Admin orders listener error:', error);
          const errCode = (error as { code?: string })?.code || 'permission-denied';
          setFirestoreWarning(
            `Cross-user admin order query blocked (${errCode}) on project main-crawler-wf38q. Currently showing only orders placed by your own signed-in account. Publish the updated firestore.rules in Firebase Console so Admin (${user.email}) can receive all customer orders.`
          );
          const ownQuery = query(collection(db, 'orders'), where('userId', '==', user.uid));
          fallbackUnsubscribe = onSnapshot(
            ownQuery,
            (snap) => {
              const list: Order[] = [];
              snap.forEach((d) => list.push(normalizeOrder(d.id, d.data())));
              setOrders(sortOrdersNewest(list));
            },
            (err2) => {
              console.error('Fallback orders listener error:', err2);
            }
          );
        }
      );

      return () => {
        unsubscribeAll();
        if (fallbackUnsubscribe) fallbackUnsubscribe();
      };
    }

    const ownOrdersQuery = query(collection(db, 'orders'), where('userId', '==', user.uid));
    const unsubscribeOwn = onSnapshot(
      ownOrdersQuery,
      (snapshot) => {
        const userOrders: Order[] = [];
        snapshot.forEach((docSnap) => {
          userOrders.push(normalizeOrder(docSnap.id, docSnap.data()));
        });
        setOrders(sortOrdersNewest(userOrders));
      },
      (error) => {
        console.error('Error listening to user orders:', error);
      }
    );

    return () => unsubscribeOwn();
  }, [user, isAdmin]);

  // Real-time Users list for Admin (and real-time own profile listener)
  useEffect(() => {
    if (!user) return;
    const ownUserRef = doc(db, 'users', user.uid);
    const unsubOwnUser = onSnapshot(
      ownUserRef,
      (docSnap) => {
        if (docSnap.exists()) {
          const data = docSnap.data();
          setUserProfile({
            balance: typeof data.balance === 'number' ? data.balance : 0,
            displayName: data.displayName || user.displayName || '',
            phoneNumber: data.phoneNumber || '',
            email: data.email || user.email || ''
          });
        }
      },
      (err) => {
        console.error('Own user profile listener error:', err);
      }
    );

    let unsubAllUsers: (() => void) | null = null;
    if (isAdmin) {
      unsubAllUsers = onSnapshot(
        collection(db, 'users'),
        (snap) => {
          const list: {
            uid: string;
            email: string;
            displayName: string;
            phoneNumber: string;
            balance: number;
            createdAt: string;
          }[] = [];
          snap.forEach((d) => {
            const data = d.data();
            list.push({
              uid: data.uid || d.id,
              email: data.email || '',
              displayName: data.displayName || 'Customer',
              phoneNumber: data.phoneNumber || '',
              balance: typeof data.balance === 'number' ? data.balance : 0,
              createdAt: data.createdAt || ''
            });
          });
          setUsersList(list);
        },
        () => {
          // Fallback to current user only if remote rules block listing all users
          setUsersList((prev) =>
            prev.length > 0
              ? prev
              : [
                  {
                    uid: user.uid,
                    email: user.email || '',
                    displayName: user.displayName || 'Admin',
                    phoneNumber: userProfile?.phoneNumber || '',
                    balance: userProfile?.balance ?? 0,
                    createdAt: new Date().toISOString()
                  }
                ]
          );
        }
      );
    }

    return () => {
      unsubOwnUser();
      if (unsubAllUsers) unsubAllUsers();
    };
  }, [user, isAdmin]);

  // Products real-time sync from Firestore merged with base catalog
  useEffect(() => {
    const productsRef = collection(db, 'products');
    const unsubscribe = onSnapshot(
      productsRef,
      (snapshot) => {
        if (snapshot.empty) {
          setProductsList(PRODUCTS);
          return;
        }
        const remoteMap = new Map<string, Product>();
        snapshot.forEach((docSnap) => {
          const data = docSnap.data() as Product & { deleted?: boolean };
          if (!data.deleted) {
            remoteMap.set(docSnap.id, data);
          }
        });
        const merged = PRODUCTS.filter((p) => !remoteMap.has(p.id)).concat(
          Array.from(remoteMap.values())
        );
        setProductsList(merged);
      },
      () => {
        setProductsList(PRODUCTS);
      }
    );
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
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error: any) {
      console.error('Google Sign-In Error:', error);
      const code = error?.code || '';
      if (code === 'auth/popup-blocked') {
        setAuthError(
          'Sign-in popup was blocked. Please allow popups or open this link in Chrome/Safari.'
        );
      } else if (code === 'auth/unauthorized-domain') {
        const host = typeof window !== 'undefined' ? window.location.hostname : '';
        setAuthError(
          `Domain "${host}" is not authorized for Google Sign-In in Firebase Console (Authentication > Settings > Authorized domains).`
        );
      } else {
        setAuthError('Google Sign-In failed or was cancelled. Please try again.');
      }
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      setUser(null);
      setUserProfile(null);
    } catch (error) {
      console.error('Sign Out Error:', error);
    }
  };

  const handleAddToCart = (product: Product, quantity = 1) => {
    setCartItems((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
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
    handleAddToCart(product, quantity);
  };

  const handleWhatsAppOrder = (_product: Product) => {
    setWhatsappOpen(true);
  };

  const handleUpdateQuantity = (productId: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((item) => {
          if (item.product.id === productId) {
            const newQty = item.quantity + delta;
            return newQty > 0 ? { ...item, quantity: newQty } : null;
          }
          return item;
        })
        .filter(Boolean) as CartItem[]
    );
  };

  const handleRemoveItem = (productId: string) => {
    setCartItems((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const handleCheckoutComplete = async (newOrder: Order) => {
    if (!user) {
      throw new Error('Authentication required');
    }

    const orderPayload: Order = stripUndefined({
      ...newOrder,
      userId: user.uid,
      status: 'Pending',
      licenseKeys: []
    });

    try {
      await setDoc(doc(db, 'orders', newOrder.id), orderPayload);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `orders/${newOrder.id}`);
    }

    setOrders((prev) => sortOrdersNewest([orderPayload, ...prev.filter((o) => o.id !== orderPayload.id)]));
    setCartItems([]);
  };

  const handleLookupOrderById = async (rawOrderId: string): Promise<Order | null> => {
    if (!user || !isAdmin) return null;
    const clean = rawOrderId.trim().replace(/^#/, '').toUpperCase();
    if (!clean) return null;

    const candidates = clean.startsWith('ORD-') ? [clean] : [clean, `ORD-${clean}`];
    for (const candidateId of candidates) {
      try {
        const snap = await getDoc(doc(db, 'orders', candidateId));
        if (snap.exists()) {
          const found = normalizeOrder(snap.id, snap.data());
          setOrders((prev) =>
            sortOrdersNewest([found, ...prev.filter((o) => o.id !== found.id)])
          );
          return found;
        }
      } catch (err) {
        console.warn(`Order lookup failed for ${candidateId}:`, err);
      }
    }
    return null;
  };

  const handleRefreshOrders = async (): Promise<{ count: number; restricted: boolean }> => {
    if (!user) return { count: 0, restricted: false };
    setFirestoreWarning(null);
    if (isAdmin) {
      try {
        const snap = await getDocsFromServer(collection(db, 'orders'));
        const allOrders: Order[] = [];
        snap.forEach((docSnap) => {
          allOrders.push(normalizeOrder(docSnap.id, docSnap.data()));
        });
        setOrders(sortOrdersNewest(allOrders));
        return { count: allOrders.length, restricted: false };
      } catch (err) {
        console.error('Manual admin orders refresh error:', err);
        const errCode = (err as { code?: string })?.code || 'permission-denied';
        setFirestoreWarning(
          `Cross-user admin order query blocked (${errCode}) on project main-crawler-wf38q. Currently showing only orders placed by your own signed-in account. Publish the updated firestore.rules in Firebase Console so Admin (${user.email}) can receive all customer orders.`
        );
        try {
          const ownSnap = await getDocsFromServer(
            query(collection(db, 'orders'), where('userId', '==', user.uid))
          );
          const ownList: Order[] = [];
          ownSnap.forEach((d) => ownList.push(normalizeOrder(d.id, d.data())));
          setOrders(sortOrdersNewest(ownList));
          return { count: ownList.length, restricted: true };
        } catch {
          return { count: 0, restricted: true };
        }
      }
    }
    const ownSnap = await getDocsFromServer(
      query(collection(db, 'orders'), where('userId', '==', user.uid))
    );
    const list: Order[] = [];
    ownSnap.forEach((d) => list.push(normalizeOrder(d.id, d.data())));
    setOrders(sortOrdersNewest(list));
    return { count: list.length, restricted: false };
  };

  const handleUpdateOrderStatus = async (orderId: string, newStatus: Order['status']) => {
    try {
      await setDoc(doc(db, 'orders', orderId), { status: newStatus }, { merge: true });
      setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o)));
    } catch (e) {
      handleFirestoreError(e, OperationType.UPDATE, `orders/${orderId}`);
    }
  };

  const handleDeliverOrder = async (
    orderId: string,
    credentials: DeliveredCredential[],
    status: Order['status']
  ) => {
    try {
      const cleanCreds = stripUndefined(credentials);
      await setDoc(
        doc(db, 'orders', orderId),
        {
          licenseKeys: cleanCreds,
          status
        },
        { merge: true }
      );
      setOrders((prev) =>
        prev.map((o) =>
          o.id === orderId ? { ...o, licenseKeys: cleanCreds, status } : o
        )
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `orders/${orderId}`);
    }
  };

  const handleUpdateUserBalance = async (targetUid: string, newBalance: number) => {
    if (!isAdmin) return;
    const sanitizedBalance = Math.max(0, Math.round(Number(newBalance) || 0));
    try {
      await setDoc(doc(db, 'users', targetUid), { balance: sanitizedBalance }, { merge: true });
      setUsersList((prev) =>
        prev.map((u) => (u.uid === targetUid ? { ...u, balance: sanitizedBalance } : u))
      );
      if (user && targetUid === user.uid && userProfile) {
        setUserProfile({ ...userProfile, balance: sanitizedBalance });
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `users/${targetUid}`);
    }
  };

  const handleAddProduct = async (newProduct: Product) => {
    const cleanProd = stripUndefined(newProduct);
    setProductsList((prev) => [cleanProd, ...prev]);
    try {
      await setDoc(doc(db, 'products', cleanProd.id), cleanProd);
    } catch (err) {
      console.warn('Product saved locally (Firestore sync skipped):', err);
    }
  };

  const handleEditProduct = async (updatedProduct: Product) => {
    const cleanProd = stripUndefined(updatedProduct);
    setProductsList((prev) => prev.map((p) => (p.id === cleanProd.id ? cleanProd : p)));
    try {
      await setDoc(doc(db, 'products', cleanProd.id), cleanProd, { merge: true });
    } catch (err) {
      console.warn('Product updated locally (Firestore sync skipped):', err);
    }
  };

  const handleDeleteProduct = async (productId: string) => {
    setProductsList((prev) => prev.filter((p) => p.id !== productId));
    try {
      await deleteDoc(doc(db, 'products', productId));
    } catch (err) {
      console.warn('Product deleted locally (Firestore sync skipped):', err);
    }
  };

  const filteredProducts = productsList.filter((prod) => {
    const matchesCategory =
      selectedCategory === 'All Products' || prod.category === selectedCategory;
    const matchesSearch =
      prod.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      prod.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      prod.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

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
        isAdmin={isAdmin}
      />

      {/* User Account Status Bar */}
      <div className="bg-slate-900 text-slate-300 text-xs py-2 px-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 font-medium text-slate-300">
          <span>Net Zen Bd · bKash Personal (01307789447) Verified Delivery</span>
        </div>

        <div className="flex items-center gap-3">
          {authError && <span className="text-red-400">{authError}</span>}
          {user ? (
            <div className="flex items-center gap-3 text-xs font-semibold">
              <button
                onClick={() => setCurrentTab('account')}
                className="text-emerald-400 hover:text-emerald-300 flex items-center gap-1.5"
              >
                <User className="w-3.5 h-3.5" />
                <span>{user.displayName || user.email}</span>
              </button>
              <span className="text-slate-500">·</span>
              <button
                onClick={() => setCurrentTab('account')}
                className="text-blue-400 hover:underline tabular-nums"
              >
                My Account ({orders.filter((o) => o.status === 'Completed').length} Active)
              </button>
              <button onClick={handleLogout} className="text-red-400 hover:underline ml-1">
                Sign Out
              </button>
            </div>
          ) : (
            <button
              onClick={handleGoogleLogin}
              className="bg-blue-600 hover:bg-blue-500 text-white px-3 py-1 rounded-lg font-semibold flex items-center gap-1.5 shadow transition-colors"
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
            {/* Full-Width Animated Hero, Best Sellers, Product Marquee & Shop by Category */}
            <StorefrontBanner
              products={productsList}
              selectedCategory={selectedCategory}
              onSelectCategory={setSelectedCategory}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              onSelectProduct={setSelectedProduct}
              onOpenWhatsApp={() => setWhatsappOpen(true)}
              onScrollToCatalog={() =>
                document.getElementById('product-catalog')?.scrollIntoView({ behavior: 'smooth' })
              }
            />

            <div id="product-catalog" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 pt-8">
              {/* Category Filter Controls */}
              <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-5 py-2.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                      selectedCategory === cat
                        ? 'bg-[#f26522] text-white shadow-md shadow-orange-500/20'
                        : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-[#f26522]'
                    }`}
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
                    Showing {filteredProducts.length} verified digital products delivered to your account after bKash verification
                  </p>
                </div>
              </div>

              {filteredProducts.length === 0 ? (
                <div className="bg-white dark:bg-slate-900 rounded-3xl p-16 text-center border border-slate-200 dark:border-slate-800 space-y-3">
                  <p className="text-base font-bold text-slate-700 dark:text-slate-300">
                    No products found matching your search.
                  </p>
                  <button
                    onClick={() => {
                      setSearchQuery('');
                      setSelectedCategory('All Products');
                    }}
                    className="bg-blue-600 text-white text-xs font-semibold px-5 py-2 rounded-xl"
                  >
                    Reset Filters
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                  {filteredProducts.map((product) => (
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
                  <p className="text-xs text-slate-500">Official Microsoft &amp; OEM retail licenses</p>
                </div>
              </div>

              <div className="flex items-center gap-4 p-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                <div className="w-12 h-12 bg-pink-50 dark:bg-pink-950 text-[#E2136E] rounded-xl flex items-center justify-center shrink-0">
                  <Zap className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-bold text-sm text-slate-900 dark:text-white">
                    bKash Verified Delivery
                  </h4>
                  <p className="text-xs text-slate-500">
                    Keys &amp; credentials sent directly to your account
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4 p-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                <div className="w-12 h-12 bg-amber-50 dark:bg-amber-950 text-amber-600 rounded-xl flex items-center justify-center shrink-0">
                  <Award className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-bold text-sm text-slate-900 dark:text-white">
                    Lifetime Warranty
                  </h4>
                  <p className="text-xs text-slate-500">Free replacement on activation issues</p>
                </div>
              </div>

              <div className="flex items-center gap-4 p-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                <div className="w-12 h-12 bg-purple-50 dark:bg-purple-950 text-purple-600 rounded-xl flex items-center justify-center shrink-0">
                  <Headphones className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-bold text-sm text-slate-900 dark:text-white">24/7 Support</h4>
                  <p className="text-xs text-slate-500">WhatsApp support: 01307789447</p>
                </div>
              </div>
            </div>

            {/* Customer Reviews Section */}
            <div className="space-y-6 pb-8">
              <div className="text-center space-y-1 max-w-xl mx-auto">
                <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white">
                  What Our Customers Say
                </h3>
                <p className="text-xs text-slate-500">
                  Rated 4.9/5 stars by over 10,000+ satisfied customers across Bangladesh
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {REVIEWS.map((rev) => (
                  <div
                    key={rev.id}
                    className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-3xl space-y-4 shadow-sm flex flex-col justify-between"
                  >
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
                      <span className="text-[11px] text-slate-500">{rev.date}</span>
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

        {currentTab === 'blog' && <BlogSection />}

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

        {currentTab === 'admin' && (
          <AdminPanel
            user={user}
            orders={orders}
            products={productsList}
            usersList={usersList}
            onUpdateOrderStatus={handleUpdateOrderStatus}
            onDeliverOrder={handleDeliverOrder}
            onUpdateUserBalance={handleUpdateUserBalance}
            onAddProduct={handleAddProduct}
            onEditProduct={handleEditProduct}
            onDeleteProduct={handleDeleteProduct}
            onLookupOrderById={handleLookupOrderById}
            onRefreshOrders={handleRefreshOrders}
            firestoreWarning={firestoreWarning}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 py-12 px-4 sm:px-6 lg:px-8 border-t border-slate-800">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          <div className="space-y-4">
            <div className="flex items-center gap-2.5 text-white font-bold text-lg">
              <BrandLogo size="md" />
              <span>Net Zen Bd</span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Bangladesh’s trusted platform for genuine digital software licenses, Windows keys, AI subscriptions, and premium accounts.
            </p>
          </div>

          <div>
            <h4 className="text-white font-semibold text-sm mb-4">Quick Links</h4>
            <ul className="space-y-2 text-xs">
              <li>
                <button
                  onClick={() => setCurrentTab('shop')}
                  className="hover:text-white transition-colors"
                >
                  Home Storefront
                </button>
              </li>
              <li>
                <button
                  onClick={() => setCurrentTab('reseller')}
                  className="hover:text-white transition-colors"
                >
                  B2B Reseller Portal
                </button>
              </li>
              <li>
                <button
                  onClick={() => setCurrentTab('blog')}
                  className="hover:text-white transition-colors"
                >
                  Activation Guides &amp; Blog
                </button>
              </li>
              <li>
                <button
                  onClick={() => setCurrentTab('orders')}
                  className="hover:text-white transition-colors"
                >
                  My License Keys
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold text-sm mb-4">Popular Categories</h4>
            <ul className="space-y-2 text-xs">
              <li>
                <button
                  onClick={() => {
                    setCurrentTab('shop');
                    setSelectedCategory('Windows');
                  }}
                  className="hover:text-white transition-colors"
                >
                  Windows 11 Pro Keys
                </button>
              </li>
              <li>
                <button
                  onClick={() => {
                    setCurrentTab('shop');
                    setSelectedCategory('Microsoft Office');
                  }}
                  className="hover:text-white transition-colors"
                >
                  Microsoft Office 2021
                </button>
              </li>
              <li>
                <button
                  onClick={() => {
                    setCurrentTab('shop');
                    setSelectedCategory('AI Subscriptions');
                  }}
                  className="hover:text-white transition-colors"
                >
                  ChatGPT Plus &amp; Gemini
                </button>
              </li>
              <li>
                <button
                  onClick={() => {
                    setCurrentTab('shop');
                    setSelectedCategory('VPN & Security');
                  }}
                  className="hover:text-white transition-colors"
                >
                  Proton &amp; Nord VPN
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold text-sm mb-4">Payment Partner</h4>
            <p className="text-xs text-slate-400 mb-3">
              Manual bKash Personal Send Money: <strong className="text-white font-mono">01307789447</strong>
            </p>
            <div className="flex flex-wrap gap-2 text-xs font-bold">
              <span className="bg-[#E2136E]/20 text-pink-300 px-3 py-1.5 rounded-lg border border-[#E2136E]/40">
                bKash Personal · 01307789447
              </span>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto pt-8 border-t border-slate-800 text-center text-xs text-slate-500 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>© 2026 Net Zen Bd. All rights reserved. Govt Verified Authentic Digital Store.</div>
          <div className="flex items-center gap-4">
            <button
              onClick={() => setWhatsappOpen(true)}
              className="hover:text-white transition-colors"
            >
              24/7 WhatsApp Support (01307789447)
            </button>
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
        user={user}
        authError={authError}
        onLogin={handleGoogleLogin}
        onGoToAccount={() => setCurrentTab('account')}
      />

      <WhatsAppModal isOpen={whatsappOpen} onClose={() => setWhatsappOpen(false)} />
    </div>
  );
}

import React, { Suspense, lazy, useState, useEffect } from 'react';
import { CATEGORIES, PRODUCTS, REVIEWS } from './data';
import { Product, CartItem, Order, DeliveredCredential, MaintenanceConfig, ResellerRequest } from './types';
import {
  auth,
  googleProvider,
  signInWithPopup,
  signOut,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  updateProfile,
  db,
  doc,
  getDoc,
  getDocFromServer,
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
const AdminPanel = lazy(() =>
  import('./components/AdminPanel').then((mod) => ({ default: mod.AdminPanel }))
);
import { WhatsAppModal } from './components/WhatsAppModal';
import { StorefrontBanner } from './components/StorefrontBanner';
import { MaintenanceScreen } from './components/MaintenanceScreen';
import { OrderReceiptModal } from './components/OrderReceiptModal';
import { BrandLogo } from './components/BrandLogo';
import { LampLoginPage } from './components/LampLoginPage';
import { DevPackageDownloader } from './components/DevPackageDownloader';
import {
  ShieldCheck,
  Star,
  Headphones,
  Award,
  Zap,
  LogIn,
  User,
  Power,
  Eye,
  CheckCircle2,
  AlertCircle,
  Download,
  Receipt
} from 'lucide-react';
import { getOrderTimestampMs } from './utils/dateTime';
import {
  DEFAULT_MAINTENANCE_CONFIG,
  MAINTENANCE_PRODUCT_CATEGORY,
  MAINTENANCE_PRODUCT_DOC_ID,
  MAINTENANCE_STORAGE_KEY,
  getCountdownParts,
  isMaintenanceCurrentlyActive,
  isMaintenanceExpired,
  maintenanceToProductPayload,
  productPayloadToMaintenance
} from './utils/maintenance';
import {
  clearPendingCheckout,
  loadPendingCheckout,
  verifyEmonPayPayment,
  createEmonPayCheckout,
  savePendingResellerApp,
  loadPendingResellerApp,
  clearPendingResellerApp,
  PendingResellerApp
} from './utils/emonpay';
import { downloadReceiptImage } from './utils/receiptGenerator';

function sortOrdersNewest(list: Order[]): Order[] {
  return [...list].sort((a, b) => getOrderTimestampMs(b) - getOrderTimestampMs(a));
}

function normalizeOrder(docId: string, raw: Record<string, any>): Order {
  const paymentMethod =
    typeof raw.paymentMethod === 'string' && raw.paymentMethod ? raw.paymentMethod : 'bKash Personal';
  const paymentNumber = typeof raw.paymentNumber === 'string' ? raw.paymentNumber : undefined;
  const isGatewayVerified =
    paymentNumber === 'EmonPay Verified' ||
    paymentNumber === 'RupantorPay Verified' ||
    paymentMethod.startsWith('EmonPay') ||
    paymentMethod.startsWith('RupantorPay');

  let status: Order['status'] = 'Pending';
  if (raw.status === 'Completed' || raw.status === 'Rejected') {
    status = raw.status;
  } else if (raw.status === 'Processing' || isGatewayVerified) {
    status = 'Processing';
  }

  return {
    id: typeof raw.id === 'string' && raw.id ? raw.id : docId,
    userId: typeof raw.userId === 'string' ? raw.userId : '',
    date: typeof raw.date === 'string' ? raw.date : '',
    createdAt: typeof raw.createdAt === 'string' ? raw.createdAt : '',
    items: Array.isArray(raw.items) ? raw.items : [],
    totalAmount: typeof raw.totalAmount === 'number' ? raw.totalAmount : Number(raw.totalAmount) || 0,
    paymentMethod,
    paymentNumber,
    senderPhone: typeof raw.senderPhone === 'string' ? raw.senderPhone : undefined,
    trxId: typeof raw.trxId === 'string' ? raw.trxId : undefined,
    status,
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
    isReseller?: boolean;
    shopName?: string;
  } | null>(null);
  const [resellerRequests, setResellerRequests] = useState<ResellerRequest[]>(() => {
    try {
      const saved = localStorage.getItem('netzenbd_reseller_requests');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [resellerDiscountPercent, setResellerDiscountPercent] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('netzenbd_reseller_discount');
      return saved ? Number(saved) || 15 : 15;
    } catch {
      return 15;
    }
  });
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
    {
      uid: string;
      email: string;
      displayName: string;
      phoneNumber: string;
      balance: number;
      createdAt: string;
      isReseller?: boolean;
      shopName?: string;
    }[]
  >([]);
  const [maintenanceConfig, setMaintenanceConfig] = useState<MaintenanceConfig>(() => {
    try {
      const saved = localStorage.getItem(MAINTENANCE_STORAGE_KEY);
      if (saved) {
        return { ...DEFAULT_MAINTENANCE_CONFIG, ...JSON.parse(saved) };
      }
    } catch {
      // Ignore storage read error
    }
    return DEFAULT_MAINTENANCE_CONFIG;
  });
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [previewMaintenance, setPreviewMaintenance] = useState<boolean>(false);
  const [maintenanceChecked, setMaintenanceChecked] = useState<boolean>(false);
  const [authReady, setAuthReady] = useState<boolean>(false);
  const [verifyingPayment, setVerifyingPayment] = useState<boolean>(false);
  const [paymentNotice, setPaymentNotice] = useState<{
    type: 'success' | 'error' | 'info';
    text: string;
  } | null>(null);
  const [verifiedOrderPopup, setVerifiedOrderPopup] = useState<Order | null>(null);
  const [receiptOrder, setReceiptOrder] = useState<Order | null>(null);

  const isAdmin = Boolean(user && isAdminEmail(user.email));

  // Auth listener & User Profile sync
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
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
              email: data.email || firebaseUser.email || '',
              isReseller: Boolean(data.isReseller),
              shopName: data.shopName || ''
            });
          } else {
            const fallbackName =
              firebaseUser.displayName ||
              (firebaseUser.email ? firebaseUser.email.split('@')[0] : 'Net Zen Bd Customer');
            const initialProfile = {
              uid: firebaseUser.uid,
              email: (firebaseUser.email || '').slice(0, 256),
              displayName: fallbackName.slice(0, 128),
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
        () => {
          setFirestoreWarning(
            'Cross-user admin order sync is currently restricted by server permissions. Showing only orders from your signed-in account.'
          );
          const ownQuery = query(collection(db, 'orders'), where('userId', '==', user.uid));
          fallbackUnsubscribe = onSnapshot(
            ownQuery,
            (snap) => {
              const list: Order[] = [];
              snap.forEach((d) => list.push(normalizeOrder(d.id, d.data())));
              setOrders(sortOrdersNewest(list));
            },
            () => {
              // Silent fallback error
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
            email: data.email || user.email || '',
            isReseller: Boolean(data.isReseller),
            shopName: data.shopName || ''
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
            isReseller?: boolean;
            shopName?: string;
          }[] = [];
          snap.forEach((d) => {
            const data = d.data();
            list.push({
              uid: data.uid || d.id,
              email: data.email || '',
              displayName: data.displayName || 'Customer',
              phoneNumber: data.phoneNumber || '',
              balance: typeof data.balance === 'number' ? data.balance : 0,
              createdAt: data.createdAt || '',
              isReseller: Boolean(data.isReseller),
              shopName: data.shopName || ''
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
                    createdAt: new Date().toISOString(),
                    isReseller: Boolean(userProfile?.isReseller),
                    shopName: userProfile?.shopName || ''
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

  // Products real-time sync from Firestore merged with base catalog (filtering out internal maintenance doc)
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
          if (
            docSnap.id === MAINTENANCE_PRODUCT_DOC_ID ||
            data.category === MAINTENANCE_PRODUCT_CATEGORY
          ) {
            return;
          }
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

  // Reseller requests real-time sync
  useEffect(() => {
    if (!user) {
      return;
    }
    const resellerCol = collection(db, 'resellerRequests');
    let unsub: (() => void) | null = null;

    if (isAdmin) {
      unsub = onSnapshot(
        resellerCol,
        (snap) => {
          const list: ResellerRequest[] = [];
          snap.forEach((d) => {
            const data = d.data();
            list.push({
              id: d.id,
              uid: data.uid || '',
              name: data.name || '',
              shopName: data.shopName || '',
              phone: data.phone || '',
              volume: data.volume || '',
              amount: typeof data.amount === 'number' ? data.amount : 15,
              status: data.status || 'Pending',
              createdAt: data.createdAt || '',
              trxId: data.trxId
            });
          });
          setResellerRequests(list);
          try {
            localStorage.setItem('netzenbd_reseller_requests', JSON.stringify(list));
          } catch {
            // ignore
          }
        },
        () => {
          const ownQ = query(resellerCol, where('uid', '==', user.uid));
          unsub = onSnapshot(ownQ, (snap) => {
            const list: ResellerRequest[] = [];
            snap.forEach((d) => {
              const data = d.data();
              list.push({
                id: d.id,
                uid: data.uid || '',
                name: data.name || '',
                shopName: data.shopName || '',
                phone: data.phone || '',
                volume: data.volume || '',
                amount: typeof data.amount === 'number' ? data.amount : 15,
                status: data.status || 'Pending',
                createdAt: data.createdAt || '',
                trxId: data.trxId
              });
            });
            setResellerRequests(list);
          });
        }
      );
    } else {
      const ownQ = query(resellerCol, where('uid', '==', user.uid));
      unsub = onSnapshot(
        ownQ,
        (snap) => {
          const list: ResellerRequest[] = [];
          snap.forEach((d) => {
            const data = d.data();
            list.push({
              id: d.id,
              uid: data.uid || '',
              name: data.name || '',
              shopName: data.shopName || '',
              phone: data.phone || '',
              volume: data.volume || '',
              amount: typeof data.amount === 'number' ? data.amount : 15,
              status: data.status || 'Pending',
              createdAt: data.createdAt || '',
              trxId: data.trxId
            });
          });
          setResellerRequests((prev) => {
            const merged = [...list];
            prev.forEach((p) => {
              if (!merged.some((m) => m.id === p.id)) merged.push(p);
            });
            return merged;
          });
        },
        () => {}
      );
    }

    return () => {
      if (unsub) unsub();
    };
  }, [user, isAdmin]);

  // Reseller wholesale discount settings real-time sync
  useEffect(() => {
    const unsub = onSnapshot(
      doc(db, 'settings', 'reseller'),
      (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          if (typeof data.discountPercent === 'number' && data.discountPercent >= 0) {
            setResellerDiscountPercent(data.discountPercent);
            try {
              localStorage.setItem('netzenbd_reseller_discount', String(data.discountPercent));
            } catch {
              // ignore
            }
          }
        }
      },
      () => {
        // Fallback to localStorage or default
      }
    );
    return () => unsub();
  }, []);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  // Real-time Site Maintenance / Terminate config sync across ALL devices
  useEffect(() => {
    const applyMaintenance = (merged: MaintenanceConfig) => {
      setMaintenanceConfig(merged);
      setMaintenanceChecked(true);
      try {
        localStorage.setItem(MAINTENANCE_STORAGE_KEY, JSON.stringify(merged));
      } catch {
        // Ignore storage write error
      }
    };

    const productMaintRef = doc(db, 'products', MAINTENANCE_PRODUCT_DOC_ID);
    const settingsMaintRef = doc(db, 'settings', 'maintenance');

    // Immediate server check on startup so new/incognito devices never flash the live site
    const fallbackTimer = window.setTimeout(() => {
      setMaintenanceChecked(true);
    }, 1500);

    getDocFromServer(productMaintRef)
      .then((snap) => {
        if (snap.exists()) {
          applyMaintenance(productPayloadToMaintenance(snap.data()));
        } else {
          setMaintenanceChecked(true);
        }
      })
      .catch(() => {
        // Fallback to settings/maintenance if available
        getDocFromServer(settingsMaintRef)
          .then((snap) => {
            if (snap.exists()) {
              applyMaintenance({
                ...DEFAULT_MAINTENANCE_CONFIG,
                ...(snap.data() as Partial<MaintenanceConfig>)
              });
            }
          })
          .catch(() => {
            // Silent fallback
          })
          .finally(() => {
            setMaintenanceChecked(true);
          });
      })
      .finally(() => {
        window.clearTimeout(fallbackTimer);
      });

    // Live listener on products/site-maintenance-config (publicly readable by all devices)
    const unsubProductMaint = onSnapshot(
      productMaintRef,
      (docSnap) => {
        if (docSnap.exists()) {
          applyMaintenance(productPayloadToMaintenance(docSnap.data()));
        } else {
          setMaintenanceChecked(true);
        }
      },
      () => {
        setMaintenanceChecked(true);
      }
    );

    // Secondary listener on settings/maintenance (for future rules deployments)
    const unsubSettingsMaint = onSnapshot(
      settingsMaintRef,
      (docSnap) => {
        if (docSnap.exists()) {
          applyMaintenance({
            ...DEFAULT_MAINTENANCE_CONFIG,
            ...(docSnap.data() as Partial<MaintenanceConfig>)
          });
        }
      },
      () => {
        // Ignore if settings collection rule is not yet deployed
      }
    );

    return () => {
      window.clearTimeout(fallbackTimer);
      unsubProductMaint();
      unsubSettingsMaint();
    };
  }, []);

  // 1-second live tick for maintenance countdown and automatic site resumption
  useEffect(() => {
    if (!maintenanceConfig.enabled && !previewMaintenance) return;
    setNowMs(Date.now());
    const timer = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(timer);
  }, [maintenanceConfig.enabled, previewMaintenance]);

  // Automatically re-open website as soon as the countdown reaches zero
  useEffect(() => {
    if (!isMaintenanceExpired(maintenanceConfig, nowMs)) return;

    const resumedConfig: MaintenanceConfig = {
      ...maintenanceConfig,
      enabled: false,
      updatedAt: new Date().toISOString()
    };
    setMaintenanceConfig(resumedConfig);
    setPreviewMaintenance(false);
    try {
      localStorage.setItem(MAINTENANCE_STORAGE_KEY, JSON.stringify(resumedConfig));
    } catch {
      // Ignore storage write error
    }

    if (isAdmin) {
      setDoc(
        doc(db, 'products', MAINTENANCE_PRODUCT_DOC_ID),
        stripUndefined(maintenanceToProductPayload(resumedConfig))
      ).catch(() => {
        // Silent fallback
      });
      setDoc(doc(db, 'settings', 'maintenance'), stripUndefined(resumedConfig)).catch(() => {
        // Silent fallback if settings rule is not deployed
      });
    }
  }, [maintenanceConfig, nowMs, isAdmin]);

  // Handle RupantorPay return callback (?payment_status=success&transaction_id=... or cancelled)
  useEffect(() => {
    if (!authReady) return;
    const params = new URLSearchParams(window.location.search);
    const paymentStatus = (params.get('payment_status') || params.get('status') || '').toLowerCase();
    const txId = (
      params.get('transaction_id') ||
      params.get('transactionId') ||
      params.get('trxID') ||
      params.get('trx_id') ||
      ''
    ).trim();

    if (!paymentStatus && !txId) return;

    const cleanUrl = () => {
      window.history.replaceState({}, '', window.location.pathname);
    };

    if (paymentStatus === 'cancelled' || paymentStatus === 'cancel' || paymentStatus === 'failed') {
      const pendingReseller = loadPendingResellerApp();
      if (pendingReseller) {
        clearPendingResellerApp();
        setPaymentNotice({
          type: 'info',
          text: 'রিসেলার আবেদনের ফি (৳১৫) পেমেন্ট বাতিল করা হয়েছে।'
        });
        setCurrentTab('reseller');
        cleanUrl();
        return;
      }

      const draft = loadPendingCheckout();
      if (draft && draft.items.length > 0) {
        setCartItems(draft.items);
      }
      setPaymentNotice({
        type: 'info',
        text: 'পেমেন্ট বাতিল করা হয়েছে। আপনার কার্টের প্রোডাক্টগুলো সংরক্ষিত আছে—চাইলে আবার চেষ্টা করতে পারেন।'
      });
      cleanUrl();
      return;
    }

    if (!txId) {
      cleanUrl();
      return;
    }

    let cancelled = false;
    setVerifyingPayment(true);
    setPaymentNotice(null);

    (async () => {
      try {
        const result = await verifyEmonPayPayment(txId);
        if (cancelled) return;

        if (!result.verified) {
          setPaymentNotice({
            type: 'error',
            text: `পেমেন্ট এখনো সম্পন্ন হিসেবে ভেরিফাই হয়নি (Transaction ID: ${txId})। পেমেন্ট কেটে থাকলে WhatsApp-এ (01307789447) যোগাযোগ করুন।`
          });
          cleanUrl();
          return;
        }

        const pendingReseller = loadPendingResellerApp();
        if (pendingReseller) {
          const req: ResellerRequest = {
            id: pendingReseller.id,
            uid: user?.uid || pendingReseller.uid,
            name: pendingReseller.name,
            shopName: pendingReseller.shopName,
            phone: pendingReseller.phone,
            volume: pendingReseller.volume,
            amount: 15,
            status: 'Pending',
            createdAt: pendingReseller.createdAt || new Date().toISOString(),
            trxId: (result.transaction_id || txId).slice(0, 64)
          };

          try {
            await setDoc(doc(db, 'resellerRequests', req.id), stripUndefined(req));
          } catch (err) {
            console.error('Error saving reseller request:', err);
          }

          setResellerRequests((prev) => [req, ...prev.filter((r) => r.id !== req.id)]);
          try {
            const cur = JSON.parse(localStorage.getItem('netzenbd_reseller_requests') || '[]');
            localStorage.setItem(
              'netzenbd_reseller_requests',
              JSON.stringify([req, ...cur.filter((r: any) => r.id !== req.id)])
            );
          } catch {}

          clearPendingResellerApp();
          setCurrentTab('reseller');
          setPaymentNotice({
            type: 'success',
            text: `৳১৫ আবেদন ফি সফলভাবে ভেরিফাই হয়েছে! (TrxID: ${result.transaction_id || txId})। আপনার রিসেলার আবেদনটি পর্যালোচনার জন্য জমা দেওয়া হয়েছে।`
          });
          cleanUrl();
          return;
        }

        const draft = loadPendingCheckout();
        const activeUserId = user?.uid || draft?.userId;
        if (!draft || !activeUserId) {
          setPaymentNotice({
            type: 'success',
            text: `পেমেন্ট ভেরিফাই সম্পন্ন হয়েছে (TrxID: ${result.transaction_id})। আপনার অ্যাকাউন্ট থেকে অর্ডার দেখুন।`
          });
          cleanUrl();
          return;
        }

        if (result.amount > 0 && Math.round(result.amount) + 1 < Math.round(draft.totalAmount)) {
          setPaymentNotice({
            type: 'error',
            text: `পেমেন্টের পরিমাণ (৳${result.amount}) অর্ডারের মূল্যের (৳${draft.totalAmount}) সাথে মেলেনি। WhatsApp-এ (01307789447) যোগাযোগ করুন।`
          });
          cleanUrl();
          return;
        }

        const verifiedOrder: Order = stripUndefined({
          id: draft.orderId,
          userId: activeUserId,
          date: draft.date,
          createdAt: draft.createdAt,
          items: draft.items,
          totalAmount: draft.totalAmount,
          paymentMethod: `EmonPay (${result.payment_method || 'Auto Gateway'})`,
          paymentNumber: 'EmonPay Verified',
          senderPhone: result.sender_number || draft.customerPhone,
          trxId: (result.transaction_id || txId).slice(0, 64),
          status: 'Processing',
          customerName: draft.customerName,
          customerPhone: draft.customerPhone,
          customerEmail: draft.customerEmail,
          licenseKeys: []
        });

        try {
          await setDoc(doc(db, 'orders', verifiedOrder.id), verifiedOrder);
        } catch (err) {
          // Compatibility fallback if remote Firestore create rules only allow 'Pending' initially;
          // normalizeOrder() promotes RupantorPay Verified orders to 'Processing' in Customer & Admin views.
          try {
            await setDoc(doc(db, 'orders', verifiedOrder.id), {
              ...verifiedOrder,
              status: 'Pending'
            });
          } catch (fallbackErr) {
            console.error('Error saving verified order:', err, fallbackErr);
          }
        }

        setOrders((prev) =>
          sortOrdersNewest([verifiedOrder, ...prev.filter((o) => o.id !== verifiedOrder.id)])
        );
        setCartItems([]);
        clearPendingCheckout();
        setVerifiedOrderPopup(verifiedOrder);
        setPaymentNotice({
          type: 'success',
          text: `পেমেন্ট সফলভাবে ভেরিফাই হয়েছে! অর্ডার #${verifiedOrder.id} এখন Processing অবস্থায় এডমিনের কাছে পাঠানো হয়েছে।`
        });
        cleanUrl();
      } finally {
        if (!cancelled) {
          setVerifyingPayment(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [authReady, user]);

  const handleGoogleLogin = async () => {
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error: any) {
      const code = error?.code || '';
      if (code === 'auth/popup-blocked') {
        setAuthError(
          'Sign-in popup was blocked. Please allow popups or open this link in Chrome/Safari.'
        );
      } else if (
        code === 'auth/popup-closed-by-user' ||
        code === 'auth/cancelled-popup-request'
      ) {
        setAuthError('Sign-in was cancelled. Please try again.');
      } else if (code === 'auth/network-request-failed') {
        setAuthError('Network error during sign-in. Please check your internet connection.');
      } else {
        setAuthError(
          'Unable to complete sign-in right now. Please try again or contact WhatsApp support (01307789447).'
        );
      }
    }
  };

  const handleEmailSignIn = async (email: string, password: string): Promise<boolean> => {
    setAuthError(null);
    const cleanEmail = email.trim();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setAuthError('অনুগ্রহ করে আপনার সঠিক Gmail / Email ঠিকানা লিখুন।');
      return false;
    }
    if (!password || password.length < 6) {
      setAuthError('পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।');
      return false;
    }
    try {
      await signInWithEmailAndPassword(auth, cleanEmail, password);
      return true;
    } catch (error: any) {
      const code = error?.code || '';
      if (
        code === 'auth/invalid-credential' ||
        code === 'auth/wrong-password' ||
        code === 'auth/user-not-found'
      ) {
        setAuthError('ইমেইল বা পাসওয়ার্ড সঠিক নয়। নতুন অ্যাকাউন্ট খুলতে Sign Up ট্যাবে যান।');
      } else if (code === 'auth/invalid-email') {
        setAuthError('ইমেইল ঠিকানাটি সঠিক নয়। অনুগ্রহ করে সঠিক Gmail দিন।');
      } else if (code === 'auth/too-many-requests') {
        setAuthError('অনেকবার ভুল চেষ্টা করা হয়েছে। কিছুক্ষণ পর আবার চেষ্টা করুন।');
      } else if (code === 'auth/operation-not-allowed') {
        setAuthError(
          'Firebase Console-এ Email/Password লগইন এখনো চালু করা হয়নি। Authentication > Sign-in method থেকে Email/Password Enable করুন।'
        );
      } else if (code === 'auth/network-request-failed') {
        setAuthError('ইন্টারনেট সংযোগে সমস্যা হচ্ছে। নেটওয়ার্ক চেক করে আবার চেষ্টা করুন।');
      } else {
        setAuthError('সাইন ইন করা যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন বা Google ব্যবহার করুন।');
      }
      return false;
    }
  };

  const handleEmailSignUp = async (email: string, password: string): Promise<boolean> => {
    setAuthError(null);
    const cleanEmail = email.trim();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setAuthError('অনুগ্রহ করে আপনার সঠিক Gmail / Email ঠিকানা লিখুন।');
      return false;
    }
    if (!password || password.length < 6) {
      setAuthError('নতুন অ্যাকাউন্টের পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।');
      return false;
    }
    try {
      const cred = await createUserWithEmailAndPassword(auth, cleanEmail, password);
      const defaultName = cleanEmail.split('@')[0] || 'Net Zen Bd Customer';
      await updateProfile(cred.user, { displayName: defaultName.slice(0, 128) }).catch(() => {});
      return true;
    } catch (error: any) {
      const code = error?.code || '';
      if (code === 'auth/email-already-in-use') {
        setAuthError('এই জিমেইল দিয়ে আগেই অ্যাকাউন্ট খোলা আছে। Sign In ট্যাব থেকে লগইন করুন।');
      } else if (code === 'auth/weak-password') {
        setAuthError('পাসওয়ার্ডটি খুবই দুর্বল। কমপক্ষে ৬ অক্ষরের শক্তিশালী পাসওয়ার্ড দিন।');
      } else if (code === 'auth/invalid-email') {
        setAuthError('ইমেইল ঠিকানাটি সঠিক নয়। অনুগ্রহ করে সঠিক Gmail দিন।');
      } else if (code === 'auth/operation-not-allowed') {
        setAuthError(
          'Firebase Console-এ Email/Password সাইনআপ এখনো চালু করা হয়নি। Authentication > Sign-in method থেকে Email/Password Enable করুন।'
        );
      } else if (code === 'auth/network-request-failed') {
        setAuthError('ইন্টারনেট সংযোগে সমস্যা হচ্ছে। নেটওয়ার্ক চেক করে আবার চেষ্টা করুন।');
      } else {
        setAuthError('অ্যাকাউন্ট তৈরি করা যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন বা Google ব্যবহার করুন।');
      }
      return false;
    }
  };

  const handlePasswordReset = async (email: string): Promise<boolean> => {
    setAuthError(null);
    const cleanEmail = email.trim();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setAuthError('পাসওয়ার্ড রিসেট করতে প্রথমে উপরের ঘরে আপনার Gmail ঠিকানা লিখুন।');
      return false;
    }
    try {
      await sendPasswordResetEmail(auth, cleanEmail);
      return true;
    } catch (error: any) {
      const code = error?.code || '';
      if (code === 'auth/user-not-found') {
        setAuthError('এই ইমেইলে কোনো অ্যাকাউন্ট পাওয়া যায়নি।');
      } else if (code === 'auth/invalid-email') {
        setAuthError('সঠিক Gmail ঠিকানা লিখুন।');
      } else {
        setAuthError('পাসওয়ার্ড রিসেট ইমেইল পাঠানো যায়নি। কিছুক্ষণ পর আবার চেষ্টা করুন।');
      }
      return false;
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      setUser(null);
      setUserProfile(null);
      setCurrentTab('shop');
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
      } catch {
        setFirestoreWarning(
          'Cross-user admin order sync is currently restricted by server permissions. Showing only orders from your signed-in account.'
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

  const handleSubmitResellerApplication = async (payload: {
    shopName: string;
    phone: string;
    volume: string;
  }) => {
    if (!user) {
      await handleGoogleLogin();
      throw new Error('রিসেলার হিসেবে আবেদন করতে প্রথমে Google দিয়ে সাইন-ইন করুন।');
    }

    const appId = `reseller-${Date.now()}`;
    const draft: PendingResellerApp = {
      id: appId,
      uid: user.uid,
      name: userProfile?.displayName || user.displayName || 'Reseller Applicant',
      shopName: payload.shopName,
      phone: payload.phone,
      volume: payload.volume,
      amount: 15,
      createdAt: new Date().toISOString()
    };

    savePendingResellerApp(draft);

    const checkout = await createEmonPayCheckout({
      fullname: draft.name,
      email: user.email || 'reseller@netzenbd.shop',
      amount: 15,
      orderId: appId,
      customerPhone: payload.phone,
      userId: user.uid
    });

    if (checkout.payment_url) {
      window.location.href = checkout.payment_url;
    } else {
      throw new Error('পেমেন্ট গেটওয়েতে যেতে সমস্যা হচ্ছে। অনুগ্রহ করে আবার চেষ্টা করুন।');
    }
  };

  const handleUpdateResellerDiscount = async (percent: number) => {
    const clamped = Math.min(90, Math.max(0, Math.round(percent)));
    setResellerDiscountPercent(clamped);
    try {
      localStorage.setItem('netzenbd_reseller_discount', String(clamped));
    } catch {
      // ignore
    }

    try {
      await setDoc(doc(db, 'settings', 'reseller'), {
        discountPercent: clamped,
        updatedAt: new Date().toISOString(),
        updatedBy: user?.email || 'admin'
      });
    } catch (err) {
      console.warn('Could not save reseller discount to Firestore settings/reseller:', err);
    }
  };

  const handleUpdateResellerStatus = async (
    requestId: string,
    status: 'Approved' | 'Rejected',
    targetUid: string,
    shopName: string
  ) => {
    try {
      await setDoc(
        doc(db, 'resellerRequests', requestId),
        { status, updatedAt: new Date().toISOString() },
        { merge: true }
      );
    } catch (err) {
      console.warn('Could not update resellerRequests in Firestore:', err);
    }

    if (status === 'Approved' && targetUid) {
      try {
        await setDoc(
          doc(db, 'users', targetUid),
          { isReseller: true, shopName: shopName || 'Wholesale Partner' },
          { merge: true }
        );
      } catch (err) {
        console.warn('Could not update target user isReseller in Firestore:', err);
      }
      if (user && user.uid === targetUid) {
        setUserProfile((prev) => (prev ? { ...prev, isReseller: true, shopName } : prev));
      }
    } else if (status === 'Rejected' && targetUid) {
      try {
        await setDoc(
          doc(db, 'users', targetUid),
          { isReseller: false },
          { merge: true }
        );
      } catch (err) {
        console.warn('Could not reset target user isReseller in Firestore:', err);
      }
      if (user && user.uid === targetUid) {
        setUserProfile((prev) => (prev ? { ...prev, isReseller: false } : prev));
      }
    }

    setResellerRequests((prev) => {
      const updated = prev.map((r) => (r.id === requestId ? { ...r, status } : r));
      try {
        localStorage.setItem('netzenbd_reseller_requests', JSON.stringify(updated));
      } catch {
        // ignore
      }
      return updated;
    });
  };

  const handleToggleUserReseller = async (
    targetUid: string,
    isReseller: boolean,
    shopName = ''
  ) => {
    if (!isAdmin) return;
    const finalShopName = isReseller
      ? (shopName.trim() || 'Net Zen Wholesale Partner')
      : '';

    // 1. Update user document in Firestore users/{targetUid}
    try {
      await setDoc(
        doc(db, 'users', targetUid),
        { isReseller, shopName: finalShopName },
        { merge: true }
      );
    } catch (err) {
      console.warn('Could not update user reseller status in Firestore:', err);
    }

    // 2. Check if user has an existing reseller request
    const existing = resellerRequests.find((r) => r.uid === targetUid);
    if (existing) {
      try {
        await setDoc(
          doc(db, 'resellerRequests', existing.id),
          {
            status: isReseller ? 'Approved' : 'Rejected',
            shopName: isReseller ? finalShopName : existing.shopName,
            updatedAt: new Date().toISOString()
          },
          { merge: true }
        );
      } catch (err) {
        console.warn('Could not update resellerRequests in Firestore:', err);
      }

      setResellerRequests((prev) => {
        const updated = prev.map((r) =>
          r.uid === targetUid
            ? {
                ...r,
                status: (isReseller ? 'Approved' : 'Rejected') as ResellerRequest['status'],
                shopName: isReseller ? finalShopName : r.shopName
              }
            : r
        );
        try {
          localStorage.setItem('netzenbd_reseller_requests', JSON.stringify(updated));
        } catch {}
        return updated;
      });
    } else if (isReseller) {
      // Create an approved record for tracking
      const targetUser = usersList.find((u) => u.uid === targetUid);
      const directReq: ResellerRequest = {
        id: `reseller-direct-${Date.now()}`,
        uid: targetUid,
        name: targetUser?.displayName || 'Direct Admin Grant',
        shopName: finalShopName,
        phone: targetUser?.phoneNumber || 'Admin Assigned',
        volume: 'Direct VIP Partner',
        amount: 0,
        status: 'Approved',
        createdAt: new Date().toISOString()
      };

      try {
        await setDoc(doc(db, 'resellerRequests', directReq.id), stripUndefined(directReq));
      } catch (err) {
        console.warn('Could not create direct reseller request in Firestore:', err);
      }

      setResellerRequests((prev) => {
        const updated = [directReq, ...prev.filter((r) => r.uid !== targetUid)];
        try {
          localStorage.setItem('netzenbd_reseller_requests', JSON.stringify(updated));
        } catch {}
        return updated;
      });
    }

    // 3. Update local usersList state
    setUsersList((prev) =>
      prev.map((u) =>
        u.uid === targetUid ? { ...u, isReseller, shopName: finalShopName } : u
      )
    );

    // 4. Update own userProfile if Admin granted it to their own account
    if (user && user.uid === targetUid) {
      setUserProfile((prev) =>
        prev ? { ...prev, isReseller, shopName: finalShopName } : prev
      );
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

  const handleSaveMaintenance = async (
    nextConfig: MaintenanceConfig
  ): Promise<{ syncedRemote: boolean }> => {
    const cleanConfig = stripUndefined(nextConfig);
    setMaintenanceConfig(cleanConfig);
    setMaintenanceChecked(true);
    setNowMs(Date.now());
    if (!cleanConfig.enabled) {
      setPreviewMaintenance(false);
    }
    try {
      localStorage.setItem(MAINTENANCE_STORAGE_KEY, JSON.stringify(cleanConfig));
    } catch {
      // Ignore storage write error
    }

    let syncedRemote = false;
    try {
      await setDoc(
        doc(db, 'products', MAINTENANCE_PRODUCT_DOC_ID),
        stripUndefined(maintenanceToProductPayload(cleanConfig))
      );
      syncedRemote = true;
    } catch {
      // Check fallback settings doc below
    }

    try {
      await setDoc(doc(db, 'settings', 'maintenance'), cleanConfig);
      syncedRemote = true;
    } catch {
      // Keep syncedRemote status from primary doc
    }

    return { syncedRemote };
  };

  const maintenanceActive = isMaintenanceCurrentlyActive(maintenanceConfig, nowMs);
  const adminCountdown = getCountdownParts(
    maintenanceConfig.startsAt,
    maintenanceConfig.endsAt,
    nowMs
  );

  if ((!maintenanceChecked && !isAdmin) || !authReady) {
    return (
      <div className="min-h-screen bg-[#0b0e14] text-white flex flex-col items-center justify-center gap-4 px-4">
        <BrandLogo size="lg" />
        <div className="text-sm font-bold text-slate-300">Net Zen Bd লোড হচ্ছে...</div>
      </div>
    );
  }

  if ((maintenanceActive && !isAdmin) || (previewMaintenance && isAdmin)) {
    return (
      <>
        <MaintenanceScreen
          config={maintenanceConfig}
          nowMs={nowMs}
          user={user}
          isAdmin={isAdmin}
          onOpenWhatsApp={() => setWhatsappOpen(true)}
          onAdminLogin={handleGoogleLogin}
          onLogout={handleLogout}
          onEnterAdmin={() => {
            setPreviewMaintenance(false);
            setCurrentTab('admin');
          }}
          onDisableMaintenance={() => {
            handleSaveMaintenance({
              ...maintenanceConfig,
              enabled: false,
              updatedAt: new Date().toISOString(),
              updatedBy: user?.email || 'Admin'
            });
          }}
        />
        <WhatsAppModal isOpen={whatsappOpen} onClose={() => setWhatsappOpen(false)} />
      </>
    );
  }

  if (!user) {
    return (
      <>
        <LampLoginPage
          onGoogleLogin={handleGoogleLogin}
          onEmailSignIn={handleEmailSignIn}
          onEmailSignUp={handleEmailSignUp}
          onPasswordReset={handlePasswordReset}
          authError={authError}
          onClearAuthError={() => setAuthError(null)}
        />
        <DevPackageDownloader />
      </>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 transition-colors">
      {/* Admin-only Maintenance Active Status Strip */}
      {maintenanceActive && isAdmin && (
        <div className="bg-red-600 text-white text-xs py-2 px-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 font-bold">
            <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
            <span>
              ওয়েবসাইট টারমিনেট (মেইনটেন্যান্স মোড) চালু আছে — সাধারণ ভিজিটররা মেইনটেন্যান্স পেজ দেখছে
            </span>
            {adminCountdown.hasCountdown && (
              <span className="font-mono bg-black/20 px-2 py-0.5 rounded-md tabular-nums">
                {String(adminCountdown.hours + adminCountdown.days * 24).padStart(2, '0')}:
                {String(adminCountdown.minutes).padStart(2, '0')}:
                {String(adminCountdown.seconds).padStart(2, '0')}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPreviewMaintenance(true)}
              className="bg-white/15 hover:bg-white/25 text-white font-bold px-3 py-1 rounded-lg inline-flex items-center gap-1 transition-colors"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>প্রিভিউ</span>
            </button>
            <button
              type="button"
              onClick={() =>
                handleSaveMaintenance({
                  ...maintenanceConfig,
                  enabled: false,
                  updatedAt: new Date().toISOString(),
                  updatedBy: user?.email || 'Admin'
                })
              }
              className="bg-white text-red-700 hover:bg-red-50 font-extrabold px-3 py-1 rounded-lg inline-flex items-center gap-1 transition-colors"
            >
              <Power className="w-3.5 h-3.5" />
              <span>এখনই চালু করুন</span>
            </button>
          </div>
        </div>
      )}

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
        userProfile={userProfile}
      />

      {/* User Account Status Bar */}
      <div className="bg-slate-900 text-slate-300 text-xs py-2 px-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 font-medium text-slate-300">
          <span>Net Zen Bd · Instant Auto Checkout (bKash · Nagad · Rocket · Cards)</span>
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
                {userProfile?.isReseller && (
                  <span className="inline-flex items-center gap-1 bg-gradient-to-r from-amber-500 to-orange-500 text-white text-[10px] font-extrabold px-2 py-0.5 rounded-full shadow-xs">
                    <Award className="w-3 h-3 text-amber-200" />
                    VIP Reseller
                  </span>
                )}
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

      {/* RupantorPay Verification / Status Notice Banner */}
      {(verifyingPayment || paymentNotice) && (
        <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-4">
          <div
            className={`p-4 rounded-2xl border text-xs font-semibold flex items-center justify-between gap-3 shadow-sm ${
              verifyingPayment
                ? 'bg-blue-50 dark:bg-blue-950/40 border-blue-200 dark:border-blue-800 text-blue-800 dark:text-blue-200'
                : paymentNotice?.type === 'success'
                  ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200'
                  : paymentNotice?.type === 'error'
                    ? 'bg-red-50 dark:bg-red-950/40 border-red-200 dark:border-red-800 text-red-800 dark:text-red-200'
                    : 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-200'
            }`}
          >
            <div className="flex items-center gap-2">
              {paymentNotice?.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0" />
              )}
              <span>
                {verifyingPayment
                  ? 'নিরাপদ গেটওয়ে থেকে আপনার পেমেন্ট ভেরিফাই করা হচ্ছে, অনুগ্রহ করে একটু অপেক্ষা করুন...'
                  : paymentNotice?.text}
              </span>
            </div>
            {!verifyingPayment && paymentNotice && (
              <button
                type="button"
                onClick={() => setPaymentNotice(null)}
                className="underline shrink-0"
              >
                Dismiss
              </button>
            )}
          </div>
        </div>
      )}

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
                    Showing {filteredProducts.length} verified digital products with instant automated checkout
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
                <div className="w-12 h-12 bg-orange-50 dark:bg-orange-950 text-[#f26522] rounded-xl flex items-center justify-center shrink-0">
                  <Zap className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-bold text-sm text-slate-900 dark:text-white">
                    Secure Auto Pay
                  </h4>
                  <p className="text-xs text-slate-500">
                    bKash, Nagad, Rocket &amp; Cards instant payment verification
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
          <ResellerPortal
            user={user}
            userProfile={userProfile}
            resellerRequests={resellerRequests}
            products={productsList}
            resellerDiscountPercent={resellerDiscountPercent}
            onLogin={handleGoogleLogin}
            onOpenWhatsApp={() => setWhatsappOpen(true)}
            onSubmitResellerApplication={handleSubmitResellerApplication}
            onAddToCart={handleAddToCart}
            onBuyNow={handleBuyNow}
            onViewDetails={setSelectedProduct}
            onWhatsAppOrder={handleWhatsAppOrder}
          />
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

        {currentTab === 'admin' && isAdmin && (
          <Suspense
            fallback={
              <div className="max-w-7xl mx-auto px-4 py-16 text-center text-xs text-slate-500">
                Loading Admin Panel...
              </div>
            }
          >
            <AdminPanel
              user={user}
              orders={orders}
              products={productsList}
              usersList={usersList}
              resellerRequests={resellerRequests}
              resellerDiscountPercent={resellerDiscountPercent}
              onUpdateOrderStatus={handleUpdateOrderStatus}
              onDeliverOrder={handleDeliverOrder}
              onUpdateUserBalance={handleUpdateUserBalance}
              onUpdateResellerDiscount={handleUpdateResellerDiscount}
              onUpdateResellerStatus={handleUpdateResellerStatus}
              onToggleUserReseller={handleToggleUserReseller}
              onAddProduct={handleAddProduct}
              onEditProduct={handleEditProduct}
              onDeleteProduct={handleDeleteProduct}
              onLookupOrderById={handleLookupOrderById}
              onRefreshOrders={handleRefreshOrders}
              firestoreWarning={firestoreWarning}
              maintenanceConfig={maintenanceConfig}
              nowMs={nowMs}
              onSaveMaintenance={handleSaveMaintenance}
              onPreviewMaintenance={() => setPreviewMaintenance(true)}
            />
          </Suspense>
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
            <h4 className="text-white font-semibold text-sm mb-4">Payment Gateway</h4>
            <p className="text-xs text-slate-400 mb-3">
              Automated online checkout powered by secure digital payment (bKash, Nagad, Rocket, Upay &amp; Cards).
            </p>
            <div className="flex flex-wrap gap-2 text-xs font-bold">
              <span className="bg-[#f26522]/20 text-orange-300 px-3 py-1.5 rounded-lg border border-[#f26522]/40">
                Secure Auto Gateway
              </span>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto pt-8 border-t border-slate-800 text-center text-xs text-slate-500 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>© 2026 Net Zen Bd. All rights reserved. Authentic Digital Store.</div>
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
        user={user}
        authError={authError}
        onLogin={handleGoogleLogin}
        onGoToAccount={() => setCurrentTab('account')}
      />

      {/* Verified RupantorPay Payment Confirmation Modal */}
      {verifiedOrderPopup && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-md w-full p-6 sm:p-7 space-y-5 shadow-2xl text-center">
            <div className="w-16 h-16 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 rounded-full flex items-center justify-center mx-auto border border-emerald-200 dark:border-emerald-800">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <div className="space-y-1.5">
              <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">
                পেমেন্ট সফল হয়েছে!
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                নিরাপদ পেমেন্ট গেটওয়ের মাধ্যমে আপনার পেমেন্ট সফলভাবে ভেরিফাই হয়েছে। আপনার অর্ডারটি এখন <strong className="text-blue-600 dark:text-blue-400">Processing</strong> অবস্থায় আছে—এডমিন শীঘ্রই আপনার অ্যাকাউন্টে প্রোডাক্ট ডেলিভারি করবেন।
              </p>
            </div>

            <div className="bg-slate-50 dark:bg-slate-800/60 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 text-left space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Order ID</span>
                <span className="font-mono font-bold text-slate-900 dark:text-white">
                  {verifiedOrderPopup.id}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Order Status</span>
                <span className="font-bold text-blue-600 dark:text-blue-400">
                  Processing (Paid)
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Gateway</span>
                <span className="font-semibold text-[#f26522]">
                  {verifiedOrderPopup.paymentMethod}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Transaction ID</span>
                <span className="font-mono font-bold text-slate-900 dark:text-white">
                  {verifiedOrderPopup.trxId}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Paid Amount</span>
                <span className="font-extrabold text-emerald-600 dark:text-emerald-400 tabular-nums">
                  ৳{verifiedOrderPopup.totalAmount.toLocaleString()}
                </span>
              </div>
            </div>

            <div className="space-y-2.5">
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setReceiptOrder(verifiedOrderPopup)}
                  className="bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 text-white font-semibold py-3 rounded-xl text-xs flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Receipt className="w-4 h-4 text-[#f26522]" />
                  <span>View Cash Memo</span>
                </button>
                <button
                  type="button"
                  onClick={() => downloadReceiptImage(verifiedOrderPopup)}
                  className="bg-[#f26522] hover:bg-[#dc5516] text-white font-bold py-3 rounded-xl text-xs shadow-md flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Download className="w-4 h-4" />
                  <span>Download Receipt</span>
                </button>
              </div>
              <button
                type="button"
                onClick={() => {
                  setVerifiedOrderPopup(null);
                  setCurrentTab('account');
                }}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-xl text-xs transition-colors"
              >
                Track Order in My Account
              </button>
              <button
                type="button"
                onClick={() => setVerifiedOrderPopup(null)}
                className="w-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold py-2.5 rounded-xl text-xs"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      <OrderReceiptModal
        order={receiptOrder}
        onClose={() => setReceiptOrder(null)}
      />

      <WhatsAppModal isOpen={whatsappOpen} onClose={() => setWhatsappOpen(false)} />
      <DevPackageDownloader />
    </div>
  );
}

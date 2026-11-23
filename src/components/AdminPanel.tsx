import React, { useEffect, useState } from 'react';
import { DeliveredCredential, Order, Product, ProductDeliveryFormat } from '../types';
import {
  ShieldCheck,
  Package,
  Plus,
  Trash2,
  Edit,
  TrendingUp,
  DollarSign,
  CheckCircle,
  Clock,
  Key,
  Lock,
  Send,
  Copy,
  Check,
  Sparkles,
  AlertTriangle,
  XCircle,
  Users,
  Wallet,
  BarChart3,
  Search,
  X,
  ArrowRight,
  RefreshCw
} from 'lucide-react';
import { isAdminEmail } from '../firebase';
import { OrderPerformanceChart } from './OrderPerformanceChart';
import { formatOrderDateTime } from '../utils/dateTime';
import firestoreRulesText from '../../firestore.rules?raw';

const FIREBASE_RULES_CONSOLE_URL =
  'https://console.firebase.google.com/project/main-crawler-wf38q/firestore/databases/ai-studio-substorebddigita-c3d4c19d-6ff2-4987-9ed4-e401b1c82907/rules';

export interface AdminUserRecord {
  uid: string;
  email: string;
  displayName: string;
  phoneNumber: string;
  balance: number;
  createdAt: string;
}

interface AdminPanelProps {
  user: any;
  orders: Order[];
  products: Product[];
  usersList: AdminUserRecord[];
  onUpdateOrderStatus: (orderId: string, newStatus: Order['status']) => Promise<void> | void;
  onDeliverOrder: (
    orderId: string,
    credentials: DeliveredCredential[],
    status: Order['status']
  ) => Promise<void> | void;
  onUpdateUserBalance: (targetUid: string, newBalance: number) => Promise<void> | void;
  onAddProduct: (product: Product) => Promise<void> | void;
  onEditProduct: (product: Product) => Promise<void> | void;
  onDeleteProduct: (productId: string) => Promise<void> | void;
  onLookupOrderById?: (orderId: string) => Promise<Order | null>;
  onRefreshOrders?: () => Promise<{ count: number; restricted: boolean }>;
  firestoreWarning?: string | null;
}

interface DraftItemCredential {
  productId: string;
  productName: string;
  quantity: number;
  deliveryFormat: ProductDeliveryFormat;
  key: string;
  accountEmail: string;
  accountPassword: string;
  note: string;
}

function inferDefaultFormat(item: Order['items'][number], catalog: Product[]): ProductDeliveryFormat {
  const matched = catalog.find((p) => p.id === item.product.id);
  const configured = item.product.productType || matched?.productType;
  if (configured) return configured;

  const cat = (item.product.category || '').toLowerCase();
  const name = (item.product.name || '').toLowerCase();
  if (
    cat.includes('ai') ||
    cat.includes('vpn') ||
    name.includes('chatgpt') ||
    name.includes('adobe') ||
    name.includes('nordvpn') ||
    name.includes('proton') ||
    name.includes('account')
  ) {
    return 'credentials';
  }
  if (
    name.includes('canva') ||
    name.includes('telegram') ||
    name.includes('linkedin') ||
    name.includes('google one') ||
    name.includes('365')
  ) {
    return 'note';
  }
  return 'key';
}

function createRandomLicenseKey(): string {
  const block = () => Math.random().toString(36).substring(2, 7).toUpperCase();
  return `${block()}-${block()}-${block()}-${block()}`;
}

function createRandomPassword(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$';
  let out = '';
  for (let i = 0; i < 12; i++) {
    out += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return out;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({
  user,
  orders,
  products,
  usersList,
  onUpdateOrderStatus,
  onDeliverOrder,
  onUpdateUserBalance,
  onAddProduct,
  onEditProduct,
  onDeleteProduct,
  onLookupOrderById,
  onRefreshOrders,
  firestoreWarning
}) => {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'orders' | 'users' | 'products' | 'add-product'>('dashboard');
  const [orderFilter, setOrderFilter] = useState<'All' | Order['status']>('All');
  const [orderSearch, setOrderSearch] = useState<string>('');
  const [trackQuery, setTrackQuery] = useState<string>('');
  const [trackedOrder, setTrackedOrder] = useState<Order | null>(null);
  const [trackingLoading, setTrackingLoading] = useState<boolean>(false);
  const [trackNotFound, setTrackNotFound] = useState<boolean>(false);
  const [refreshingOrders, setRefreshingOrders] = useState<boolean>(false);
  const [drafts, setDrafts] = useState<Record<string, DraftItemCredential[]>>({});
  const [editingDeliveryOrderId, setEditingDeliveryOrderId] = useState<string | null>(null);
  const [copiedTrxId, setCopiedTrxId] = useState<string | null>(null);
  const [deliveringOrderId, setDeliveringOrderId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [balanceInputs, setBalanceInputs] = useState<Record<string, string>>({});
  const [updatingUid, setUpdatingUid] = useState<string | null>(null);
  const [copiedRules, setCopiedRules] = useState<boolean>(false);
  const [statusBanner, setStatusBanner] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // New/Edit Product Form State
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Windows');
  const [price, setPrice] = useState('');
  const [originalPrice, setOriginalPrice] = useState('');
  const [warranty, setWarranty] = useState('Lifetime Warranty');
  const [deliveryType, setDeliveryType] = useState<'Instant Automated' | 'Within 15 Mins' | 'Manual Verification'>('Manual Verification');
  const [productType, setProductType] = useState<ProductDeliveryFormat>('key');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState('/assets/products/win-11-pro.webp');
  const [badge, setBadge] = useState('Best Seller');

  const isAdmin = Boolean(user && isAdminEmail(user.email));

  // Initialize and keep delivery drafts synced for incoming/updated orders
  useEffect(() => {
    setDrafts((prev) => {
      const next = { ...prev };
      for (const order of orders) {
        const existingDraft = next[order.id];
        const hasRemoteDelivery = Boolean(order.licenseKeys && order.licenseKeys.length > 0);
        const draftIsBlank =
          !existingDraft ||
          existingDraft.every(
            (d) => !d.key.trim() && !d.accountEmail.trim() && !d.accountPassword.trim()
          );
        if (!existingDraft || (editingDeliveryOrderId !== order.id && hasRemoteDelivery && draftIsBlank)) {
          const items = order.items || [];
          next[order.id] = items.map((item, idx) => {
            const existingDelivered = order.licenseKeys?.[idx];
            return {
              productId: item.product.id,
              productName: item.product.name,
              quantity: item.quantity,
              deliveryFormat: existingDelivered?.deliveryFormat || inferDefaultFormat(item, products),
              key: existingDelivered?.key || '',
              accountEmail: existingDelivered?.accountEmail || '',
              accountPassword: existingDelivered?.accountPassword || '',
              note: existingDelivered?.note || ''
            };
          });
        }
      }
      return next;
    });
  }, [orders, products, editingDeliveryOrderId]);

  const activeTrackedOrder = trackedOrder
    ? orders.find((o) => o.id === trackedOrder.id) || trackedOrder
    : null;

  if (!isAdmin) {
    return (
      <div className="max-w-md mx-auto px-4 py-24 text-center space-y-4">
        <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto">
          <ShieldCheck className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Access Denied</h2>
        <p className="text-xs text-slate-500">
          This Control Panel is restricted to administrators only. You are signed in as{' '}
          <span className="font-semibold text-slate-700 dark:text-slate-300">
            {user ? user.email : 'Guest'}
          </span>.
        </p>
      </div>
    );
  }

  const totalSales = orders
    .filter((o) => o.status !== 'Rejected')
    .reduce((acc, o) => acc + o.totalAmount, 0);
  const pendingCount = orders.filter((o) => o.status === 'Pending').length;
  const completedCount = orders.filter((o) => o.status === 'Completed').length;

  const filteredOrders = orders.filter((o) => {
    const matchesStatus = orderFilter === 'All' || o.status === orderFilter;
    const q = orderSearch.trim().replace(/^#/, '').toLowerCase();
    if (!q) return matchesStatus;
    return (
      matchesStatus &&
      ((o.id || '').toLowerCase().includes(q) ||
        (o.trxId || '').toLowerCase().includes(q) ||
        (o.senderPhone || '').toLowerCase().includes(q) ||
        (o.customerPhone || '').toLowerCase().includes(q) ||
        (o.customerName || '').toLowerCase().includes(q) ||
        (o.customerEmail || '').toLowerCase().includes(q) ||
        (o.items || []).some((it) => (it.product?.name || '').toLowerCase().includes(q)))
    );
  });

  const handleTrackOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    const raw = trackQuery.trim().replace(/^#/, '');
    if (!raw) {
      setTrackedOrder(null);
      setTrackNotFound(false);
      return;
    }

    const q = raw.toLowerCase();
    const localMatch =
      orders.find((o) => (o.id || '').toLowerCase() === q) ||
      orders.find((o) => (o.id || '').toLowerCase() === `ord-${q}`) ||
      orders.find((o) => (o.trxId || '').toLowerCase() === q) ||
      orders.find(
        (o) =>
          (o.id || '').toLowerCase().includes(q) ||
          (o.trxId || '').toLowerCase().includes(q) ||
          (o.customerPhone || '').toLowerCase().includes(q) ||
          (o.senderPhone || '').toLowerCase().includes(q)
      );

    if (localMatch) {
      setTrackedOrder(localMatch);
      setTrackNotFound(false);
      return;
    }

    if (onLookupOrderById) {
      setTrackingLoading(true);
      try {
        const remoteMatch = await onLookupOrderById(raw);
        if (remoteMatch) {
          setTrackedOrder(remoteMatch);
          setTrackNotFound(false);
          return;
        }
      } finally {
        setTrackingLoading(false);
      }
    }

    setTrackedOrder(null);
    setTrackNotFound(true);
  };

  const updateDraftItem = (
    orderId: string,
    index: number,
    patch: Partial<DraftItemCredential>
  ) => {
    setDrafts((prev) => {
      const current = prev[orderId] || [];
      const updated = current.map((item, i) => (i === index ? { ...item, ...patch } : item));
      return { ...prev, [orderId]: updated };
    });
  };

  const handleCopyTrx = (trx: string) => {
    navigator.clipboard.writeText(trx);
    setCopiedTrxId(trx);
    setTimeout(() => setCopiedTrxId(null), 1800);
  };

  const handleSendDelivery = async (order: Order) => {
    setStatusBanner(null);
    const itemsDraft = drafts[order.id] || [];
    if (itemsDraft.length === 0) {
      setStatusBanner({ type: 'error', text: 'No order items found to deliver.' });
      return;
    }

    const credentials: DeliveredCredential[] = [];
    for (const item of itemsDraft) {
      if (item.deliveryFormat === 'credentials') {
        if (!item.accountEmail.trim() || !item.accountPassword.trim()) {
          setStatusBanner({
            type: 'error',
            text: `Please enter both Account Email and Password for "${item.productName}".`
          });
          return;
        }
        credentials.push({
          productId: item.productId,
          productName: item.productName,
          deliveryFormat: 'credentials',
          key: `Email: ${item.accountEmail.trim()} | Password: ${item.accountPassword.trim()}`,
          accountEmail: item.accountEmail.trim(),
          accountPassword: item.accountPassword.trim(),
          note: item.note.trim() || undefined,
          deliveredAt: new Date().toISOString()
        });
      } else if (item.deliveryFormat === 'key') {
        if (!item.key.trim()) {
          setStatusBanner({
            type: 'error',
            text: `Please enter or generate a License Key for "${item.productName}".`
          });
          return;
        }
        credentials.push({
          productId: item.productId,
          productName: item.productName,
          deliveryFormat: 'key',
          key: item.key.trim(),
          note: item.note.trim() || undefined,
          deliveredAt: new Date().toISOString()
        });
      } else {
        if (!item.key.trim() && !item.note.trim()) {
          setStatusBanner({
            type: 'error',
            text: `Please enter the invite link or delivery details for "${item.productName}".`
          });
          return;
        }
        credentials.push({
          productId: item.productId,
          productName: item.productName,
          deliveryFormat: 'note',
          key: item.key.trim() || item.note.trim(),
          note: item.note.trim() || undefined,
          deliveredAt: new Date().toISOString()
        });
      }
    }

    setDeliveringOrderId(order.id);
    try {
      await onDeliverOrder(order.id, credentials, 'Completed');
      setEditingDeliveryOrderId(null);
      setStatusBanner({
        type: 'success',
        text: `Delivered to ${order.customerName} (${order.id}). Keys/credentials are now live in the customer's account.`
      });
    } catch (err) {
      console.error('Delivery failed:', err);
      setStatusBanner({
        type: 'error',
        text: 'Could not save delivery to Firestore. Check Firestore rules/permissions.'
      });
    } finally {
      setDeliveringOrderId(null);
    }
  };

  const handleStartEdit = (product: Product) => {
    setEditingProductId(product.id);
    setName(product.name);
    setCategory(product.category);
    setPrice(product.price.toString());
    setOriginalPrice(product.originalPrice.toString());
    setWarranty(product.warranty);
    setDeliveryType(product.deliveryType);
    setProductType(product.productType || 'key');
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
    setDeliveryType('Manual Verification');
    setProductType('key');
    setDescription('');
    setImage('/assets/products/win-11-pro.webp');
    setBadge('Best Seller');
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusBanner(null);

    if (!name.trim() || !price) {
      setStatusBanner({ type: 'error', text: 'Please fill in product name and selling price.' });
      return;
    }

    const baseFeatures =
      productType === 'credentials'
        ? ['Private Email & Password Credentials', 'Verified Admin Delivery', 'Full Replacement Support']
        : productType === 'note'
          ? ['Direct Invite / Activation Link', 'Verified Admin Delivery', 'Full Replacement Support']
          : ['100% Genuine Retail Key', 'Official Online Activation', 'Delivered After bKash Verification'];

    try {
      if (editingProductId) {
        const existingProd = products.find((p) => p.id === editingProductId);
        const updatedProd: Product = {
          id: editingProductId,
          name: name.trim(),
          category,
          price: Number(price),
          originalPrice: Number(originalPrice) || Math.round(Number(price) * 1.3),
          rating: existingProd?.rating ?? 5.0,
          reviewsCount: existingProd?.reviewsCount ?? 10,
          soldCount: existingProd?.soldCount ?? 50,
          image: image.trim(),
          description: description.trim(),
          badge: badge.trim() || 'Best Seller',
          features: existingProd?.features || baseFeatures,
          inStock: true,
          warranty: warranty.trim(),
          deliveryType,
          productType
        };
        await onEditProduct(updatedProd);
        setStatusBanner({ type: 'success', text: `Product "${updatedProd.name}" updated.` });
      } else {
        const newProd: Product = {
          id: 'prod-' + Date.now(),
          name: name.trim(),
          category,
          price: Number(price),
          originalPrice: Number(originalPrice) || Math.round(Number(price) * 1.3),
          rating: 5.0,
          reviewsCount: 1,
          soldCount: 0,
          image: image.trim(),
          description: description.trim(),
          badge: badge.trim() || 'New',
          features: baseFeatures,
          inStock: true,
          warranty: warranty.trim(),
          deliveryType,
          productType
        };
        await onAddProduct(newProd);
        setStatusBanner({ type: 'success', text: `Product "${newProd.name}" published.` });
      }
      handleResetForm();
      setActiveTab('products');
    } catch (err) {
      console.error('Error saving product:', err);
      setStatusBanner({ type: 'error', text: 'Failed to save product to catalog.' });
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-10 space-y-8">
      {/* Admin Header */}
      <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 text-white rounded-3xl p-7 sm:p-8 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 text-blue-300 text-xs font-semibold">
            <ShieldCheck className="w-4 h-4 text-blue-400" />
            <span>Net Zen Bd Admin Control Panel</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
            Order Verification &amp; Fulfillment
          </h1>
          <p className="text-xs text-slate-300">
            Verify bKash Send Money (01307789447) TrxIDs, send Account Passwords or License Keys, and manage your catalog.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs">
          <div className="bg-white/10 px-3.5 py-2 rounded-xl font-mono text-slate-200">
            {user.email}
          </div>
          {onRefreshOrders && (
            <button
              type="button"
              disabled={refreshingOrders}
              onClick={async () => {
                setRefreshingOrders(true);
                setStatusBanner(null);
                try {
                  const res = await onRefreshOrders();
                  setStatusBanner({
                    type: res.restricted ? 'error' : 'success',
                    text: res.restricted
                      ? `Synced ${res.count} own-account orders (remote Firestore rules blocked cross-user admin list).`
                      : `Synced ${res.count} live orders from Firestore.`
                  });
                } finally {
                  setRefreshingOrders(false);
                }
              }}
              className="bg-white/15 hover:bg-white/25 disabled:opacity-60 text-white font-bold px-3.5 py-2 rounded-xl transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${refreshingOrders ? 'animate-spin' : ''}`} />
              <span>{refreshingOrders ? 'Syncing...' : 'Sync Orders'}</span>
            </button>
          )}
          {pendingCount > 0 && (
            <button
              onClick={() => {
                setActiveTab('orders');
                setOrderFilter('Pending');
              }}
              className="bg-[#E2136E] hover:bg-[#C40E5D] text-white font-bold px-3.5 py-2 rounded-xl transition-colors tabular-nums"
            >
              {pendingCount} Pending Verification
            </button>
          )}
        </div>
      </div>

      {/* Firestore Warning if cross-user admin reads are blocked by remote rules */}
      {firestoreWarning && (
        <div className="p-5 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border-2 border-amber-300 dark:border-amber-700 text-xs text-amber-950 dark:text-amber-100 space-y-3 shadow-sm">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <div className="font-extrabold text-sm">
                অন্য অ্যাকাউন্টের অর্ডার দেখতে Firebase Firestore Rules Publish করতে হবে
              </div>
              <p className="text-amber-900 dark:text-amber-200 leading-relaxed">
                {firestoreWarning}
              </p>
              <p className="text-amber-800 dark:text-amber-300 leading-relaxed">
                ১) নিচের <strong>Copy Firestore Rules</strong> বাটনে ক্লিক করুন → ২) <strong>Open Firebase Rules Console</strong> খুলে সব মুছে পেস্ট করে <strong>Publish</strong> দিন → ৩) এরপর <strong>Sync Orders</strong> চাপুন।
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pl-7">
            <button
              type="button"
              onClick={() => {
                navigator.clipboard.writeText(firestoreRulesText);
                setCopiedRules(true);
                setTimeout(() => setCopiedRules(false), 2500);
              }}
              className="bg-amber-600 hover:bg-amber-700 text-white font-bold px-4 py-2 rounded-xl inline-flex items-center gap-1.5 transition-colors shadow-xs"
            >
              {copiedRules ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedRules ? 'Rules Copied!' : 'Copy Firestore Rules'}</span>
            </button>

            <a
              href={FIREBASE_RULES_CONSOLE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold px-4 py-2 rounded-xl inline-flex items-center gap-1.5 hover:opacity-90 transition-opacity"
            >
              <span>Open Firebase Rules Console</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>

            {onRefreshOrders && (
              <button
                type="button"
                disabled={refreshingOrders}
                onClick={async () => {
                  setRefreshingOrders(true);
                  setStatusBanner(null);
                  try {
                    const res = await onRefreshOrders();
                    setStatusBanner({
                      type: res.restricted ? 'error' : 'success',
                      text: res.restricted
                        ? `Still blocked by remote Firestore rules (${res.count} own-account orders). Make sure you clicked Publish in Firebase Rules Console.`
                        : `Synced ${res.count} live orders across all customer accounts!`
                    });
                  } finally {
                    setRefreshingOrders(false);
                  }
                }}
                className="bg-white dark:bg-slate-800 border border-amber-300 dark:border-amber-700 text-amber-900 dark:text-amber-200 font-bold px-4 py-2 rounded-xl inline-flex items-center gap-1.5 hover:bg-amber-100/60 dark:hover:bg-slate-700 transition-colors"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${refreshingOrders ? 'animate-spin' : ''}`} />
                <span>{refreshingOrders ? 'Checking...' : 'Re-check Sync Orders'}</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Status Banner */}
      {statusBanner && (
        <div
          className={`p-4 rounded-2xl border text-xs font-medium flex items-center justify-between gap-3 ${
            statusBanner.type === 'success'
              ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200'
              : 'bg-red-50 dark:bg-red-950/40 border-red-200 dark:border-red-800 text-red-800 dark:text-red-200'
          }`}
        >
          <span>{statusBanner.text}</span>
          <button
            onClick={() => setStatusBanner(null)}
            className="text-xs font-bold underline shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Order Number Tracking & Instant Lookup Bar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-0.5">
            <h2 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <Search className="w-4 h-4 text-blue-600" />
              <span>Track Order by Order Number</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Enter an Order ID (e.g. <span className="font-mono font-semibold">ORD-123456</span>), bKash TrxID, or customer phone number to track status &amp; open delivery.
            </p>
          </div>

          <form onSubmit={handleTrackOrder} className="flex items-center gap-2 w-full md:w-auto">
            <div className="relative flex-1 md:w-72">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                value={trackQuery}
                onChange={(e) => {
                  setTrackQuery(e.target.value);
                  if (!e.target.value.trim()) {
                    setTrackedOrder(null);
                    setTrackNotFound(false);
                  }
                }}
                placeholder="Order Number (ORD-...) or TrxID"
                className="w-full bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white pl-10 pr-8 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-mono font-semibold outline-none focus:border-blue-500"
              />
              {trackQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setTrackQuery('');
                    setTrackedOrder(null);
                    setTrackNotFound(false);
                  }}
                  aria-label="Clear order tracking query"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
            <button
              type="submit"
              disabled={trackingLoading}
              className="bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white px-4 py-2.5 rounded-xl text-xs font-bold transition-colors whitespace-nowrap shrink-0"
            >
              {trackingLoading ? 'Checking...' : 'Track Order'}
            </button>
          </form>
        </div>

        {trackNotFound && (
          <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300 flex items-center justify-between gap-3">
            <span>
              No order found matching <strong className="font-mono">{trackQuery}</strong>. Double-check the Order ID or bKash TrxID.
            </span>
          </div>
        )}

        {activeTrackedOrder && (
          <div className="p-5 rounded-2xl bg-blue-50/60 dark:bg-slate-800/70 border border-blue-200 dark:border-slate-700 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-blue-200/60 dark:border-slate-700">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="font-mono font-extrabold text-base text-slate-900 dark:text-white">
                    {activeTrackedOrder.id}
                  </span>
                  <span className="text-slate-400">·</span>
                  <span
                    className={`text-xs font-bold ${
                      activeTrackedOrder.status === 'Completed'
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : activeTrackedOrder.status === 'Rejected'
                          ? 'text-red-600 dark:text-red-400'
                          : activeTrackedOrder.status === 'Processing'
                            ? 'text-blue-600 dark:text-blue-400'
                            : 'text-amber-600 dark:text-amber-400'
                    }`}
                  >
                    {activeTrackedOrder.status}
                  </span>
                  <span className="text-slate-400">·</span>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    {formatOrderDateTime(activeTrackedOrder)}
                  </span>
                </div>
                <div className="text-xs text-slate-600 dark:text-slate-300">
                  Customer: <strong>{activeTrackedOrder.customerName}</strong> · {activeTrackedOrder.customerPhone} · {activeTrackedOrder.customerEmail}
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="text-left sm:text-right">
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">Total</div>
                  <div className="text-lg font-extrabold text-[#E2136E] dark:text-pink-400 tabular-nums">
                    ৳{activeTrackedOrder.totalAmount.toLocaleString()}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('orders');
                    setOrderFilter('All');
                    setOrderSearch(activeTrackedOrder.id);
                  }}
                  className="bg-slate-900 dark:bg-blue-600 hover:bg-slate-800 dark:hover:bg-blue-700 text-white px-4 py-2.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
                >
                  <span>Open in Orders</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* 4-Step Live Status Pipeline */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
              {[
                { label: '1. Order Placed', done: true },
                { label: `2. TrxID (${activeTrackedOrder.trxId || 'N/A'})`, done: Boolean(activeTrackedOrder.trxId) },
                {
                  label: '3. Admin Review',
                  done:
                    activeTrackedOrder.status === 'Processing' ||
                    activeTrackedOrder.status === 'Completed' ||
                    activeTrackedOrder.status === 'Rejected'
                },
                {
                  label:
                    activeTrackedOrder.status === 'Rejected'
                      ? '4. Payment Rejected'
                      : '4. Keys / Account Sent',
                  done: activeTrackedOrder.status === 'Completed'
                }
              ].map((st, idx) => (
                <div
                  key={idx}
                  className={`px-3 py-2 rounded-xl border font-semibold truncate ${
                    activeTrackedOrder.status === 'Rejected' && idx === 3
                      ? 'bg-red-50 dark:bg-red-950/40 border-red-200 dark:border-red-900 text-red-700 dark:text-red-300'
                      : st.done
                        ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {st.label}
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-700 dark:text-slate-300">
              <div>
                Items:{' '}
                <strong>
                  {(activeTrackedOrder.items || [])
                    .map((i) => `${i.product?.name} × ${i.quantity}`)
                    .join(', ')}
                </strong>
              </div>
              {activeTrackedOrder.trxId && (
                <button
                  type="button"
                  onClick={() => handleCopyTrx(activeTrackedOrder.trxId!)}
                  className="inline-flex items-center gap-1.5 font-mono font-bold text-[#E2136E] dark:text-pink-400 hover:underline"
                >
                  <span>Copy TrxID: {activeTrackedOrder.trxId}</span>
                  {copiedTrxId === activeTrackedOrder.trxId ? (
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Admin Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto border-b border-slate-200 dark:border-slate-800 pb-2">
        <button
          onClick={() => setActiveTab('dashboard')}
          className={`px-5 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 transition-all flex items-center gap-1.5 ${
            activeTab === 'dashboard'
              ? 'bg-blue-600 text-white shadow'
              : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800'
          }`}
        >
          <BarChart3 className="w-3.5 h-3.5" />
          <span>Dashboard Analytics</span>
        </button>
        <button
          onClick={() => setActiveTab('orders')}
          className={`px-5 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 transition-all ${
            activeTab === 'orders'
              ? 'bg-blue-600 text-white shadow'
              : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800'
          }`}
        >
          Orders &amp; Delivery ({orders.length})
        </button>
        <button
          onClick={() => setActiveTab('users')}
          className={`px-5 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 transition-all flex items-center gap-1.5 ${
            activeTab === 'users'
              ? 'bg-blue-600 text-white shadow'
              : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800'
          }`}
        >
          <Users className="w-3.5 h-3.5" />
          <span>Users &amp; Verified Balance ({usersList.length})</span>
        </button>
        <button
          onClick={() => setActiveTab('products')}
          className={`px-5 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 transition-all ${
            activeTab === 'products'
              ? 'bg-blue-600 text-white shadow'
              : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800'
          }`}
        >
          Product Catalog ({products.length})
        </button>
        <button
          onClick={() => {
            handleResetForm();
            setActiveTab('add-product');
          }}
          className={`px-5 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 transition-all flex items-center gap-1.5 ${
            activeTab === 'add-product'
              ? 'bg-emerald-600 text-white shadow'
              : 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-900'
          }`}
        >
          <Plus className="w-4 h-4" />
          <span>Add New Product</span>
        </button>
      </div>

      {/* Tab 1: Dashboard */}
      {activeTab === 'dashboard' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-3xl shadow-sm space-y-2">
              <div className="flex items-center justify-between text-slate-400">
                <span className="text-xs font-semibold uppercase tracking-wider">Verified &amp; Pending Volume</span>
                <DollarSign className="w-5 h-5 text-emerald-500" />
              </div>
              <div className="text-3xl font-extrabold text-slate-900 dark:text-white tabular-nums">
                ৳{totalSales.toLocaleString()}
              </div>
              <div className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                {completedCount} completed · {pendingCount} pending review
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-3xl shadow-sm space-y-2">
              <div className="flex items-center justify-between text-slate-400">
                <span className="text-xs font-semibold uppercase tracking-wider">Total Orders</span>
                <Package className="w-5 h-5 text-blue-500" />
              </div>
              <div className="text-3xl font-extrabold text-slate-900 dark:text-white tabular-nums">
                {orders.length}
              </div>
              <div className="text-xs text-blue-600 dark:text-blue-400 font-medium">
                Manual bKash payment orders
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-3xl shadow-sm space-y-2">
              <div className="flex items-center justify-between text-slate-400">
                <span className="text-xs font-semibold uppercase tracking-wider">Active Products</span>
                <TrendingUp className="w-5 h-5 text-purple-500" />
              </div>
              <div className="text-3xl font-extrabold text-slate-900 dark:text-white tabular-nums">
                {products.length}
              </div>
              <div className="text-xs text-purple-600 dark:text-purple-400 font-medium">
                Key &amp; Account Password listings
              </div>
            </div>
          </div>

          <OrderPerformanceChart
            orders={orders}
            onViewOrders={() => setActiveTab('orders')}
          />
        </div>
      )}

      {/* Tab 2: Orders Management & Delivery */}
      {activeTab === 'orders' && (
        <div className="space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                Customer Orders &amp; Manual Delivery
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Verify customer bKash TranID / TrxID and send either a License Key (or click Generate Key) or Email &amp; Password credentials.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
              <div className="relative">
                <input
                  type="text"
                  value={orderSearch}
                  onChange={(e) => setOrderSearch(e.target.value)}
                  placeholder="Order ID, TrxID, Phone, Email..."
                  className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white pl-3.5 pr-8 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs outline-none focus:border-blue-500 min-w-[230px] w-full"
                />
                {orderSearch && (
                  <button
                    type="button"
                    onClick={() => setOrderSearch('')}
                    aria-label="Clear orders filter"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl overflow-x-auto">
                {(['All', 'Pending', 'Processing', 'Completed', 'Rejected'] as const).map((status) => (
                  <button
                    key={status}
                    onClick={() => setOrderFilter(status)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                      orderFilter === status
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                    }`}
                  >
                    {status}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {filteredOrders.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-12 text-center text-slate-500 text-sm">
              No orders in "{orderFilter}" status.
            </div>
          ) : (
            <div className="space-y-6">
              {filteredOrders.map((order) => {
                const itemsDraft = drafts[order.id] || [];
                const isCompleted = order.status === 'Completed';
                const showComposer = !isCompleted || editingDeliveryOrderId === order.id;

                return (
                  <div
                    key={order.id}
                    className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 space-y-5 shadow-sm"
                  >
                    {/* Order Top Bar */}
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-3">
                          <span className="font-mono font-bold text-slate-900 dark:text-white text-base">
                            {order.id}
                          </span>
                          <span className="text-xs font-semibold text-slate-500">·</span>
                          <span
                            className={`text-xs font-bold flex items-center gap-1 ${
                              order.status === 'Completed'
                                ? 'text-emerald-600 dark:text-emerald-400'
                                : order.status === 'Rejected'
                                  ? 'text-red-600 dark:text-red-400'
                                  : order.status === 'Processing'
                                    ? 'text-blue-600 dark:text-blue-400'
                                    : 'text-amber-600 dark:text-amber-400'
                            }`}
                          >
                            {order.status === 'Completed' && <CheckCircle className="w-3.5 h-3.5" />}
                            {order.status === 'Pending' && <Clock className="w-3.5 h-3.5" />}
                            {order.status === 'Rejected' && <XCircle className="w-3.5 h-3.5" />}
                            <span>{order.status}</span>
                          </span>
                          <span className="text-xs text-slate-400">· {formatOrderDateTime(order)}</span>
                        </div>
                        <div className="text-xs text-slate-600 dark:text-slate-400">
                          Customer: <strong className="text-slate-900 dark:text-white">{order.customerName}</strong> ·{' '}
                          {order.customerPhone} · {order.customerEmail}
                        </div>
                      </div>

                      <div className="text-left lg:text-right">
                        <div className="text-[11px] text-slate-500">Order Total</div>
                        <div className="text-xl font-extrabold text-[#E2136E] dark:text-pink-400 tabular-nums">
                          ৳{order.totalAmount.toLocaleString()}
                        </div>
                      </div>
                    </div>

                    {/* bKash Payment Verification Strip */}
                    <div className="p-4 rounded-2xl bg-pink-50/70 dark:bg-[#E2136E]/10 border border-pink-200/80 dark:border-pink-900/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                      <div className="space-y-1">
                        <div className="font-bold text-[#E2136E] dark:text-pink-400">
                          {order.paymentMethod || 'bKash Personal'} ({order.paymentNumber || '01307789447'})
                        </div>
                        <div className="text-slate-700 dark:text-slate-300">
                          Sender Number: <strong className="font-mono">{order.senderPhone || order.customerPhone}</strong>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="text-slate-500 dark:text-slate-400 font-semibold">
                          bKash TranID / TrxID:
                        </span>
                        <code className="font-mono font-extrabold text-sm text-slate-900 dark:text-white bg-white dark:bg-slate-900 px-3 py-1.5 rounded-lg border border-pink-200 dark:border-pink-800 select-all">
                          {order.trxId || 'Not Provided'}
                        </code>
                        {order.trxId && (
                          <button
                            type="button"
                            onClick={() => handleCopyTrx(order.trxId!)}
                            className="p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-[#E2136E]"
                            title="Copy TrxID"
                          >
                            {copiedTrxId === order.trxId ? (
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Delivered Credentials View (when Completed and not editing) */}
                    {isCompleted && !showComposer && (
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                            Delivered Products to Customer Account
                          </span>
                          <button
                            type="button"
                            onClick={() => setEditingDeliveryOrderId(order.id)}
                            className="text-xs font-semibold text-blue-600 hover:underline flex items-center gap-1"
                          >
                            <Edit className="w-3.5 h-3.5" />
                            <span>Edit / Resend</span>
                          </button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {(order.licenseKeys || []).map((lk, idx) => (
                            <div
                              key={idx}
                              className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs space-y-1.5"
                            >
                              <div className="font-bold text-slate-900 dark:text-white">
                                {lk.productName}
                              </div>
                              {lk.deliveryFormat === 'credentials' || lk.accountEmail || lk.accountPassword ? (
                                <div className="space-y-1 font-mono text-slate-700 dark:text-slate-200">
                                  <div>Email: <span className="font-bold">{lk.accountEmail}</span></div>
                                  <div>Password: <span className="font-bold">{lk.accountPassword}</span></div>
                                </div>
                              ) : (
                                <div className="font-mono font-bold text-blue-600 dark:text-blue-400 break-all">
                                  {lk.key}
                                </div>
                              )}
                              {lk.note && (
                                <div className="text-[11px] text-slate-500">Note: {lk.note}</div>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Fulfillment Composer */}
                    {showComposer && (
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                            Prepare &amp; Send Product Credentials / Keys
                          </span>
                          {editingDeliveryOrderId === order.id && (
                            <button
                              type="button"
                              onClick={() => setEditingDeliveryOrderId(null)}
                              className="text-xs text-slate-500 hover:text-slate-800"
                            >
                              Cancel Edit
                            </button>
                          )}
                        </div>

                        <div className="space-y-4">
                          {itemsDraft.map((draft, idx) => (
                            <div
                              key={idx}
                              className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 space-y-3"
                            >
                              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                <div className="text-sm font-bold text-slate-900 dark:text-white">
                                  {draft.productName}{' '}
                                  <span className="text-xs font-medium text-slate-500">
                                    (Qty: {draft.quantity})
                                  </span>
                                </div>

                                {/* Delivery Mode Switcher */}
                                <div className="flex items-center gap-1 p-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      updateDraftItem(order.id, idx, { deliveryFormat: 'key' })
                                    }
                                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold flex items-center gap-1 transition-colors ${
                                      draft.deliveryFormat === 'key'
                                        ? 'bg-blue-600 text-white'
                                        : 'text-slate-600 dark:text-slate-400'
                                    }`}
                                  >
                                    <Key className="w-3 h-3" />
                                    <span>License Key</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      updateDraftItem(order.id, idx, { deliveryFormat: 'credentials' })
                                    }
                                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold flex items-center gap-1 transition-colors ${
                                      draft.deliveryFormat === 'credentials'
                                        ? 'bg-blue-600 text-white'
                                        : 'text-slate-600 dark:text-slate-400'
                                    }`}
                                  >
                                    <Lock className="w-3 h-3" />
                                    <span>Email &amp; Password</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      updateDraftItem(order.id, idx, { deliveryFormat: 'note' })
                                    }
                                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors ${
                                      draft.deliveryFormat === 'note'
                                        ? 'bg-blue-600 text-white'
                                        : 'text-slate-600 dark:text-slate-400'
                                    }`}
                                  >
                                    Link / Note
                                  </button>
                                </div>
                              </div>

                              {/* Mode 1: License Key */}
                              {draft.deliveryFormat === 'key' && (
                                <div className="space-y-2.5">
                                  <div className="flex flex-col sm:flex-row gap-2">
                                    <input
                                      type="text"
                                      value={draft.key}
                                      onChange={(e) =>
                                        updateDraftItem(order.id, idx, { key: e.target.value })
                                      }
                                      placeholder="Enter license key or click Generate Key"
                                      className="flex-1 bg-white dark:bg-slate-900 text-slate-900 dark:text-white px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-mono font-bold outline-none focus:border-blue-500"
                                    />
                                    <button
                                      type="button"
                                      onClick={() =>
                                        updateDraftItem(order.id, idx, {
                                          key: createRandomLicenseKey()
                                        })
                                      }
                                      className="bg-slate-900 dark:bg-slate-700 hover:bg-slate-800 text-white px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 shrink-0"
                                    >
                                      <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                                      <span>Generate Key</span>
                                    </button>
                                  </div>
                                  <input
                                    type="text"
                                    value={draft.note}
                                    onChange={(e) =>
                                      updateDraftItem(order.id, idx, { note: e.target.value })
                                    }
                                    placeholder="Optional activation note (e.g. Redeem in Settings > Activation)"
                                    className="w-full bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs outline-none focus:border-blue-500"
                                  />
                                </div>
                              )}

                              {/* Mode 2: Email & Password (Password-type product) */}
                              {draft.deliveryFormat === 'credentials' && (
                                <div className="space-y-2.5">
                                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                    <input
                                      type="text"
                                      value={draft.accountEmail}
                                      onChange={(e) =>
                                        updateDraftItem(order.id, idx, {
                                          accountEmail: e.target.value
                                        })
                                      }
                                      placeholder="Account Email / Username"
                                      className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-mono outline-none focus:border-blue-500"
                                    />
                                    <div className="flex gap-2">
                                      <input
                                        type="text"
                                        value={draft.accountPassword}
                                        onChange={(e) =>
                                          updateDraftItem(order.id, idx, {
                                            accountPassword: e.target.value
                                          })
                                        }
                                        placeholder="Account Password"
                                        className="flex-1 bg-white dark:bg-slate-900 text-slate-900 dark:text-white px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-mono font-bold outline-none focus:border-blue-500"
                                      />
                                      <button
                                        type="button"
                                        onClick={() =>
                                          updateDraftItem(order.id, idx, {
                                            accountPassword: createRandomPassword()
                                          })
                                        }
                                        className="bg-slate-900 dark:bg-slate-700 hover:bg-slate-800 text-white px-3 py-2.5 rounded-xl text-[11px] font-semibold shrink-0"
                                        title="Generate strong password"
                                      >
                                        Gen
                                      </button>
                                    </div>
                                  </div>
                                  <input
                                    type="text"
                                    value={draft.note}
                                    onChange={(e) =>
                                      updateDraftItem(order.id, idx, { note: e.target.value })
                                    }
                                    placeholder="Optional account note (e.g. Private account · Do not change password)"
                                    className="w-full bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs outline-none focus:border-blue-500"
                                  />
                                </div>
                              )}

                              {/* Mode 3: Invite Link / Custom Note */}
                              {draft.deliveryFormat === 'note' && (
                                <div className="space-y-2.5">
                                  <input
                                    type="text"
                                    value={draft.key}
                                    onChange={(e) =>
                                      updateDraftItem(order.id, idx, { key: e.target.value })
                                    }
                                    placeholder="Enter invite link, gift URL, or activation code"
                                    className="w-full bg-white dark:bg-slate-900 text-slate-900 dark:text-white px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-mono outline-none focus:border-blue-500"
                                  />
                                  <input
                                    type="text"
                                    value={draft.note}
                                    onChange={(e) =>
                                      updateDraftItem(order.id, idx, { note: e.target.value })
                                    }
                                    placeholder="Instructions for customer"
                                    className="w-full bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs outline-none focus:border-blue-500"
                                  />
                                </div>
                              )}
                            </div>
                          ))}
                        </div>

                        {/* Order Fulfillment Action Bar */}
                        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                          <div className="flex items-center gap-2">
                            {order.status !== 'Processing' && (
                              <button
                                type="button"
                                onClick={async () => {
                                  setStatusBanner(null);
                                  try {
                                    await onUpdateOrderStatus(order.id, 'Processing');
                                    setStatusBanner({
                                      type: 'success',
                                      text: `Order ${order.id} marked as Processing.`
                                    });
                                  } catch {
                                    setStatusBanner({
                                      type: 'error',
                                      text: `Could not update status for ${order.id}. Check Firestore permissions.`
                                    });
                                  }
                                }}
                                className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 hover:bg-blue-100"
                              >
                                Mark Processing
                              </button>
                            )}
                            {order.status !== 'Rejected' && (
                              <button
                                type="button"
                                onClick={async () => {
                                  setStatusBanner(null);
                                  try {
                                    await onUpdateOrderStatus(order.id, 'Rejected');
                                    setStatusBanner({
                                      type: 'success',
                                      text: `Order ${order.id} marked as Rejected.`
                                    });
                                  } catch {
                                    setStatusBanner({
                                      type: 'error',
                                      text: `Could not reject ${order.id}. Check Firestore permissions.`
                                    });
                                  }
                                }}
                                className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-900 hover:bg-red-100"
                              >
                                Reject Payment
                              </button>
                            )}
                          </div>

                          <button
                            type="button"
                            disabled={deliveringOrderId === order.id}
                            onClick={() => handleSendDelivery(order)}
                            className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white px-5 py-2.5 rounded-xl text-xs font-bold shadow flex items-center gap-2 transition-colors"
                          >
                            <Send className="w-4 h-4" />
                            <span>
                              {deliveringOrderId === order.id
                                ? 'Sending...'
                                : 'Send to User & Mark Completed'}
                            </span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Tab: Users & Admin-Verified Balance */}
      {activeTab === 'users' && (
        <div className="space-y-6">
          <div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">
              Registered Users &amp; Verified Balance Control
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              All new user accounts start with ৳0 balance. Only Admin can credit or reset a user&apos;s balance after payment verification.
            </p>
          </div>

          {usersList.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-12 text-center text-slate-500 text-sm">
              No registered user profiles loaded yet.
            </div>
          ) : (
            <div className="space-y-3">
              {usersList.map((u) => {
                const draftVal = balanceInputs[u.uid] ?? String(u.balance);
                return (
                  <div
                    key={u.uid}
                    className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm"
                  >
                    <div className="space-y-1">
                      <div className="font-bold text-sm text-slate-900 dark:text-white">
                        {u.displayName || 'Net Zen Bd User'}
                      </div>
                      <div className="text-xs text-slate-500 font-mono">
                        {u.email} · UID: {u.uid.slice(0, 10)}...
                      </div>
                      <div className="text-xs font-semibold text-blue-600 dark:text-blue-400 flex items-center gap-1.5 pt-1 tabular-nums">
                        <Wallet className="w-3.5 h-3.5" />
                        <span>Current Verified Balance: ৳{u.balance.toLocaleString()}</span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        type="number"
                        min={0}
                        value={draftVal}
                        onChange={(e) =>
                          setBalanceInputs((prev) => ({ ...prev, [u.uid]: e.target.value }))
                        }
                        className="w-32 bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-mono font-bold outline-none focus:border-blue-500"
                        placeholder="Amount ৳"
                      />
                      <button
                        type="button"
                        disabled={updatingUid === u.uid}
                        onClick={async () => {
                          setStatusBanner(null);
                          setUpdatingUid(u.uid);
                          try {
                            const amount = Math.max(0, Number(draftVal) || 0);
                            await onUpdateUserBalance(u.uid, amount);
                            setStatusBanner({
                              type: 'success',
                              text: `Updated verified balance for ${u.email || u.displayName} to ৳${amount.toLocaleString()}.`
                            });
                          } catch {
                            setStatusBanner({
                              type: 'error',
                              text: 'Failed to update user balance in Firestore.'
                            });
                          } finally {
                            setUpdatingUid(null);
                          }
                        }}
                        className="bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white px-4 py-2 rounded-xl text-xs font-bold transition-colors"
                      >
                        {updatingUid === u.uid ? 'Saving...' : 'Set Balance'}
                      </button>
                      {u.balance > 0 && (
                        <button
                          type="button"
                          disabled={updatingUid === u.uid}
                          onClick={async () => {
                            setStatusBanner(null);
                            setUpdatingUid(u.uid);
                            try {
                              await onUpdateUserBalance(u.uid, 0);
                              setBalanceInputs((prev) => ({ ...prev, [u.uid]: '0' }));
                              setStatusBanner({
                                type: 'success',
                                text: `Reset balance for ${u.email || u.displayName} to ৳0.`
                              });
                            } finally {
                              setUpdatingUid(null);
                            }
                          }}
                          className="bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-900 px-3 py-2 rounded-xl text-xs font-semibold hover:bg-red-100"
                        >
                          Reset ৳0
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Products Management */}
      {activeTab === 'products' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">
              Store Product Catalog ({products.length})
            </h3>
            <button
              onClick={() => {
                handleResetForm();
                setActiveTab('add-product');
              }}
              className="bg-blue-600 text-white px-4 py-2 rounded-xl text-xs font-semibold shadow flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Add Product</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {products.map((product) => (
              <div
                key={product.id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-sm flex flex-col justify-between"
              >
                <div>
                  <div className="aspect-square bg-slate-100 dark:bg-slate-800 relative flex items-center justify-center">
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-full h-full object-contain"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <div className="p-5 space-y-2">
                    <div className="flex items-center gap-2 text-[11px] text-slate-500">
                      <span>{product.category}</span>
                      <span>·</span>
                      <span className="font-semibold text-blue-600 dark:text-blue-400">
                        {product.productType === 'credentials'
                          ? 'Email & Password'
                          : product.productType === 'note'
                            ? 'Link / Note'
                            : 'License Key'}
                      </span>
                    </div>
                    <h4 className="font-bold text-slate-900 dark:text-white text-sm line-clamp-2">
                      {product.name}
                    </h4>
                    <div className="text-xs text-slate-500">{product.warranty}</div>
                    <div className="text-lg font-extrabold text-blue-600 tabular-nums">
                      ৳{product.price.toLocaleString()}
                    </div>
                  </div>
                </div>

                <div className="p-5 pt-0 space-y-2">
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => handleStartEdit(product)}
                      className="bg-blue-50 dark:bg-blue-950/40 hover:bg-blue-100 text-blue-600 dark:text-blue-400 font-semibold py-2.5 rounded-xl text-xs transition-colors flex items-center justify-center gap-1.5 border border-blue-200 dark:border-blue-900"
                    >
                      <Edit className="w-4 h-4" />
                      <span>Edit</span>
                    </button>

                    <button
                      onClick={() => setConfirmDeleteId(product.id)}
                      className="bg-red-50 dark:bg-red-950/40 hover:bg-red-100 text-red-600 dark:text-red-400 font-semibold py-2.5 rounded-xl text-xs transition-colors flex items-center justify-center gap-1.5 border border-red-200 dark:border-red-900"
                    >
                      <Trash2 className="w-4 h-4" />
                      <span>Delete</span>
                    </button>
                  </div>

                  {confirmDeleteId === product.id && (
                    <div className="p-2.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 flex items-center justify-between text-xs">
                      <span className="text-red-700 dark:text-red-300 font-semibold">Confirm delete?</span>
                      <div className="flex gap-2">
                        <button
                          onClick={() => setConfirmDeleteId(null)}
                          className="text-slate-600 dark:text-slate-400 font-semibold"
                        >
                          Cancel
                        </button>
                        <button
                          onClick={() => {
                            onDeleteProduct(product.id);
                            setConfirmDeleteId(null);
                          }}
                          className="text-red-600 font-bold"
                        >
                          Yes, Delete
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 4: Add / Edit Product Form */}
      {activeTab === 'add-product' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 sm:p-10 shadow-sm max-w-2xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-2xl font-bold text-slate-900 dark:text-white">
                {editingProductId ? 'Edit Digital Product' : 'Add New Digital Product'}
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Configure whether this product delivers as a License Key or Email &amp; Password credentials.
              </p>
            </div>
            <button
              onClick={() => {
                handleResetForm();
                setActiveTab('products');
              }}
              className="text-xs text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
            >
              Cancel
            </button>
          </div>

          <form onSubmit={handleSaveProduct} className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Product Title
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. ChatGPT Plus 1 Month Private Account"
                className="w-full bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-3.5 py-2.5 rounded-xl text-sm border border-transparent focus:border-blue-500 outline-none"
              />
            </div>

            {/* Delivery Format Selector (Key vs Password vs Link) */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Product Delivery Format (When Sending to Customer)
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setProductType('key')}
                  className={`p-3 rounded-xl border text-left transition-all ${
                    productType === 'key'
                      ? 'bg-blue-50 dark:bg-blue-950/50 border-blue-600 text-blue-700 dark:text-blue-300'
                      : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <div className="text-xs font-bold flex items-center gap-1.5">
                    <Key className="w-3.5 h-3.5" />
                    <span>License Key</span>
                  </div>
                  <div className="text-[11px] opacity-75 mt-0.5">Serial or generated key</div>
                </button>

                <button
                  type="button"
                  onClick={() => setProductType('credentials')}
                  className={`p-3 rounded-xl border text-left transition-all ${
                    productType === 'credentials'
                      ? 'bg-blue-50 dark:bg-blue-950/50 border-blue-600 text-blue-700 dark:text-blue-300'
                      : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <div className="text-xs font-bold flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5" />
                    <span>Email &amp; Password</span>
                  </div>
                  <div className="text-[11px] opacity-75 mt-0.5">Account login delivery</div>
                </button>

                <button
                  type="button"
                  onClick={() => setProductType('note')}
                  className={`p-3 rounded-xl border text-left transition-all ${
                    productType === 'note'
                      ? 'bg-blue-50 dark:bg-blue-950/50 border-blue-600 text-blue-700 dark:text-blue-300'
                      : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <div className="text-xs font-bold">Gift Link / Note</div>
                  <div className="text-[11px] opacity-75 mt-0.5">Invite link or custom</div>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-3.5 py-2.5 rounded-xl text-sm border border-transparent focus:border-blue-500 outline-none"
                >
                  <option>Windows</option>
                  <option>Microsoft Office</option>
                  <option>AI Subscriptions</option>
                  <option>VPN &amp; Security</option>
                  <option>Streaming &amp; Social</option>
                  <option>Productivity</option>
                  <option>Professional</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Warranty
                </label>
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
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Selling Price (৳)
                </label>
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
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Original Price (৳)
                </label>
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
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Image URL
              </label>
              <input
                type="text"
                value={image}
                onChange={(e) => setImage(e.target.value)}
                placeholder="https://images.unsplash.com/..."
                className="w-full bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-3.5 py-2.5 rounded-xl text-sm border border-transparent focus:border-blue-500 outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Product Description
              </label>
              <textarea
                rows={3}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Genuine digital product delivered to your account after bKash verification..."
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

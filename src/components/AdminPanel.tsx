import React, { useEffect, useState } from 'react';
import { DeliveredCredential, Order, Product, ProductDeliveryFormat, ResellerRequest } from '../types';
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
  RefreshCw,
  Power,
  Wrench,
  Eye,
  Briefcase,
  Percent,
  Store,
  Award
} from 'lucide-react';
import { MaintenanceConfig } from '../types';
import { isAdminEmail } from '../firebase';
import { OrderPerformanceChart } from './OrderPerformanceChart';
import { formatOrderDateTime } from '../utils/dateTime';
import {
  DEFAULT_MAINTENANCE_CONFIG,
  MAINTENANCE_REASON_PRESETS,
  formatBengaliDateTime,
  formatDurationLabel,
  getCountdownParts,
  isMaintenanceCurrentlyActive,
  toLocalDateTimeInputValue
} from '../utils/maintenance';

export interface AdminUserRecord {
  uid: string;
  email: string;
  displayName: string;
  phoneNumber: string;
  balance: number;
  createdAt: string;
  isReseller?: boolean;
  shopName?: string;
}

interface AdminPanelProps {
  user: any;
  orders: Order[];
  products: Product[];
  usersList: AdminUserRecord[];
  resellerRequests: ResellerRequest[];
  resellerDiscountPercent: number;
  onUpdateOrderStatus: (orderId: string, newStatus: Order['status']) => Promise<void> | void;
  onDeliverOrder: (
    orderId: string,
    credentials: DeliveredCredential[],
    status: Order['status']
  ) => Promise<void> | void;
  onUpdateUserBalance: (targetUid: string, newBalance: number) => Promise<void> | void;
  onUpdateResellerDiscount: (percent: number) => Promise<void> | void;
  onUpdateResellerStatus: (requestId: string, status: 'Approved' | 'Rejected', uid: string, shopName: string) => Promise<void> | void;
  onToggleUserReseller?: (targetUid: string, isReseller: boolean, shopName?: string) => Promise<void> | void;
  onAddProduct: (product: Product) => Promise<void> | void;
  onEditProduct: (product: Product) => Promise<void> | void;
  onDeleteProduct: (productId: string) => Promise<void> | Promise<string> | void;
  onLookupOrderById?: (orderId: string) => Promise<Order | null>;
  onRefreshOrders?: () => Promise<{ count: number; restricted: boolean }>;
  firestoreWarning?: string | null;
  maintenanceConfig?: MaintenanceConfig;
  nowMs?: number;
  onSaveMaintenance?: (config: MaintenanceConfig) => Promise<{ syncedRemote: boolean }>;
  onPreviewMaintenance?: () => void;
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
  resellerRequests,
  resellerDiscountPercent,
  onUpdateOrderStatus,
  onDeliverOrder,
  onUpdateUserBalance,
  onUpdateResellerDiscount,
  onUpdateResellerStatus,
  onToggleUserReseller,
  onAddProduct,
  onEditProduct,
  onDeleteProduct,
  onLookupOrderById,
  onRefreshOrders,
  firestoreWarning,
  maintenanceConfig,
  nowMs = Date.now(),
  onSaveMaintenance,
  onPreviewMaintenance
}) => {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'orders' | 'users' | 'products' | 'add-product' | 'maintenance' | 'resellers'>('dashboard');
  const [discountInput, setDiscountInput] = useState<string>(String(resellerDiscountPercent || 15));
  const [updatingResellerId, setUpdatingResellerId] = useState<string | null>(null);
  const [directResellerUid, setDirectResellerUid] = useState<string>('');
  const [directShopName, setDirectShopName] = useState<string>('');
  const [grantModalUser, setGrantModalUser] = useState<AdminUserRecord | null>(null);
  const [grantModalShopName, setGrantModalShopName] = useState<string>('');
  const [processingResellerUid, setProcessingResellerUid] = useState<string | null>(null);
  const [userSearchQuery, setUserSearchQuery] = useState<string>('');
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
  const [statusBanner, setStatusBanner] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Website Terminate / Maintenance Mode form state
  const [maintTag, setMaintTag] = useState<string>(maintenanceConfig?.reasonTag || DEFAULT_MAINTENANCE_CONFIG.reasonTag);
  const [maintTitle, setMaintTitle] = useState<string>(maintenanceConfig?.title || DEFAULT_MAINTENANCE_CONFIG.title);
  const [maintMessage, setMaintMessage] = useState<string>(maintenanceConfig?.message || DEFAULT_MAINTENANCE_CONFIG.message);
  const [maintDurationMins, setMaintDurationMins] = useState<number>(maintenanceConfig?.durationMinutes || 60);
  const [maintStartInput, setMaintStartInput] = useState<string>(() =>
    maintenanceConfig?.startsAt ? toLocalDateTimeInputValue(maintenanceConfig.startsAt) : toLocalDateTimeInputValue(new Date())
  );
  const [maintEndInput, setMaintEndInput] = useState<string>(() =>
    maintenanceConfig?.endsAt
      ? toLocalDateTimeInputValue(maintenanceConfig.endsAt)
      : toLocalDateTimeInputValue(new Date(Date.now() + 60 * 60000))
  );
  const [savingMaint, setSavingMaint] = useState<boolean>(false);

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

  useEffect(() => {
    if (!maintenanceConfig) return;
    setMaintTag(maintenanceConfig.reasonTag || DEFAULT_MAINTENANCE_CONFIG.reasonTag);
    setMaintTitle(maintenanceConfig.title || DEFAULT_MAINTENANCE_CONFIG.title);
    setMaintMessage(maintenanceConfig.message || DEFAULT_MAINTENANCE_CONFIG.message);
    if (typeof maintenanceConfig.durationMinutes === 'number' && maintenanceConfig.durationMinutes > 0) {
      setMaintDurationMins(maintenanceConfig.durationMinutes);
    }
    if (maintenanceConfig.startsAt) {
      setMaintStartInput(toLocalDateTimeInputValue(maintenanceConfig.startsAt));
    }
    if (maintenanceConfig.endsAt) {
      setMaintEndInput(toLocalDateTimeInputValue(maintenanceConfig.endsAt));
    }
  }, [maintenanceConfig]);

  const maintenanceIsLive = isMaintenanceCurrentlyActive(maintenanceConfig, nowMs);
  const liveCountdown = maintenanceConfig
    ? getCountdownParts(maintenanceConfig.startsAt, maintenanceConfig.endsAt, nowMs)
    : getCountdownParts('', '', nowMs);

  const applyDurationPreset = (minutes: number) => {
    const start = new Date();
    const end = new Date(start.getTime() + minutes * 60000);
    setMaintDurationMins(minutes);
    setMaintStartInput(toLocalDateTimeInputValue(start));
    setMaintEndInput(toLocalDateTimeInputValue(end));
  };

  const handleToggleMaintenance = async (enableSiteTermination: boolean) => {
    if (!onSaveMaintenance) return;
    setStatusBanner(null);

    const startDate = maintStartInput ? new Date(maintStartInput) : new Date();
    let endDate = maintEndInput ? new Date(maintEndInput) : new Date(startDate.getTime() + (maintDurationMins || 60) * 60000);

    if (enableSiteTermination && (Number.isNaN(endDate.getTime()) || endDate.getTime() <= Date.now())) {
      const freshStart = new Date();
      const mins = Math.max(1, maintDurationMins || 60);
      endDate = new Date(freshStart.getTime() + mins * 60000);
      setMaintStartInput(toLocalDateTimeInputValue(freshStart));
      setMaintEndInput(toLocalDateTimeInputValue(endDate));
    }

    const computedMinutes =
      !Number.isNaN(startDate.getTime()) && !Number.isNaN(endDate.getTime()) && endDate.getTime() > startDate.getTime()
        ? Math.round((endDate.getTime() - startDate.getTime()) / 60000)
        : Math.max(0, maintDurationMins || 0);

    const payload: MaintenanceConfig = {
      enabled: enableSiteTermination,
      title: (maintTitle.trim() || DEFAULT_MAINTENANCE_CONFIG.title).slice(0, 200),
      message: (maintMessage.trim() || DEFAULT_MAINTENANCE_CONFIG.message).slice(0, 1000),
      reasonTag: (maintTag.trim() || DEFAULT_MAINTENANCE_CONFIG.reasonTag).slice(0, 100),
      startsAt: Number.isNaN(startDate.getTime()) ? new Date().toISOString() : startDate.toISOString(),
      endsAt: Number.isNaN(endDate.getTime()) ? '' : endDate.toISOString(),
      durationMinutes: Math.min(43200, Math.max(0, computedMinutes)),
      updatedAt: new Date().toISOString(),
      updatedBy: (user?.email || 'Admin').slice(0, 256)
    };

    setSavingMaint(true);
    try {
      const res = await onSaveMaintenance(payload);
      if (!res.syncedRemote) {
        setStatusBanner({
          type: 'error',
          text: 'সার্ভারে গ্লোবাল সিঙ্ক করা যায়নি (অন্য ডিভাইসে কাজ করবে না)। অনুগ্রহ করে অনুমোদিত এডমিন Gmail দিয়ে পুনরায় লগইন করে আবার চেষ্টা করুন।'
        });
      } else {
        setStatusBanner({
          type: 'success',
          text: enableSiteTermination
            ? `ওয়েবসাইট টারমিনেট এখন সব ডিভাইসে চালু হয়েছে! এডমিন ছাড়া কেউ সাইট দেখতে পাবে না; কাউন্টডাউন শেষ হলে (${formatBengaliDateTime(payload.endsAt)}) সাইট অটোমেটিক চালু হবে।`
            : 'ওয়েবসাইট এখন সব ডিভাইসে সম্পূর্ণ চালু আছে! সব ভিজিটর আবার স্টোর দেখতে পাচ্ছে।'
        });
      }
    } catch {
      setStatusBanner({
        type: 'error',
        text: 'মেইনটেন্যান্স সেটিংস সেভ করা যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।'
      });
    } finally {
      setSavingMaint(false);
    }
  };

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
  const processingCount = orders.filter((o) => o.status === 'Processing').length;
  const pendingCount = orders.filter((o) => o.status === 'Pending').length;
  const awaitingDeliveryCount = processingCount + pendingCount;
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
    } catch {
      setStatusBanner({
        type: 'error',
        text: 'Could not save delivery right now. Please check your permissions and try again.'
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
          : ['100% Genuine Retail Key', 'Official Online Activation', 'Delivered After Payment Verification'];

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
            Deliver License Keys or Account Credentials for EmonPay-verified Processing orders and manage your catalog.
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
                      ? `Synced ${res.count} own-account orders (cross-user sync is currently restricted).`
                      : `Synced ${res.count} live orders.`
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
          <button
            type="button"
            onClick={() => setActiveTab('maintenance')}
            className={`font-bold px-3.5 py-2 rounded-xl transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
              maintenanceIsLive
                ? 'bg-red-600 hover:bg-red-700 text-white shadow-lg shadow-red-600/30'
                : 'bg-orange-500/20 hover:bg-orange-500/30 text-orange-200 border border-orange-400/30'
            }`}
          >
            <Power className={`w-3.5 h-3.5 ${maintenanceIsLive ? 'animate-pulse' : ''}`} />
            <span>
              {maintenanceIsLive ? 'ওয়েবসাইট টারমিনেটেড (চালু করুন)' : 'ওয়েবসাইট টারমিনেট'}
            </span>
          </button>
          {awaitingDeliveryCount > 0 && (
            <button
              onClick={() => {
                setActiveTab('orders');
                setOrderFilter(processingCount > 0 ? 'Processing' : 'Pending');
              }}
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-3.5 py-2 rounded-xl transition-colors tabular-nums"
            >
              {awaitingDeliveryCount} Ready for Delivery
            </button>
          )}
        </div>
      </div>

      {/* Warning if cross-user admin reads are restricted */}
      {firestoreWarning && (
        <div className="p-5 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border-2 border-amber-300 dark:border-amber-700 text-xs text-amber-950 dark:text-amber-100 space-y-3 shadow-sm">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <div className="font-extrabold text-sm">
                Cross-User Order Sync Restricted
              </div>
              <p className="text-amber-900 dark:text-amber-200 leading-relaxed">
                {firestoreWarning}
              </p>
            </div>
          </div>

          {onRefreshOrders && (
            <div className="flex flex-wrap items-center gap-2.5 pl-7">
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
                        ? `Cross-user sync still restricted (${res.count} own-account orders).`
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
            </div>
          )}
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
              Enter an Order ID (e.g. <span className="font-mono font-semibold">ORD-123456</span>), Transaction ID, or customer phone number to track status &amp; open delivery.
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
              No order found matching <strong className="font-mono">{trackQuery}</strong>. Double-check the Order ID or Transaction ID.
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
                { label: `2. Payment (${activeTrackedOrder.trxId || 'N/A'})`, done: Boolean(activeTrackedOrder.trxId) },
                {
                  label:
                    activeTrackedOrder.status === 'Processing'
                      ? '3. Processing Delivery'
                      : '3. Admin Review',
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
        <button
          onClick={() => setActiveTab('maintenance')}
          className={`px-5 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 transition-all flex items-center gap-1.5 ${
            activeTab === 'maintenance'
              ? 'bg-red-600 text-white shadow'
              : maintenanceIsLive
                ? 'bg-red-50 dark:bg-red-950/50 text-red-600 dark:text-red-300 border border-red-300 dark:border-red-800'
                : 'bg-orange-50 dark:bg-orange-950/40 text-orange-700 dark:text-orange-300 border border-orange-200 dark:border-orange-900'
          }`}
        >
          <Power className="w-3.5 h-3.5" />
          <span>ওয়েবসাইট টারমিনেট</span>
          {maintenanceIsLive && <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />}
        </button>
        <button
          onClick={() => setActiveTab('resellers')}
          className={`px-5 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 transition-all flex items-center gap-1.5 ${
            activeTab === 'resellers'
              ? 'bg-blue-600 text-white shadow'
              : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800'
          }`}
        >
          <Briefcase className="w-3.5 h-3.5" />
          <span>Reseller Requests ({resellerRequests.filter((r) => r.status === 'Pending').length})</span>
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
                {completedCount} completed · {processingCount} processing · {pendingCount} pending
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
                EmonPay Auto &amp; Legacy Orders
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
                Customer Orders &amp; Delivery
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                EmonPay-verified orders arrive as <strong className="text-blue-600 dark:text-blue-400">Processing</strong>. Send a License Key (or click Generate Key) or Email &amp; Password credentials to complete delivery.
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
                {(['All', 'Processing', 'Pending', 'Completed', 'Rejected'] as const).map((status) => (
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
                    {status === 'Processing' && processingCount > 0 ? ` (${processingCount})` : ''}
                    {status === 'Pending' && pendingCount > 0 ? ` (${pendingCount})` : ''}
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
                            {order.status === 'Processing' && <RefreshCw className="w-3.5 h-3.5" />}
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
                        <div className="text-xl font-extrabold text-[#f26522] dark:text-orange-400 tabular-nums">
                          ৳{order.totalAmount.toLocaleString()}
                        </div>
                      </div>
                    </div>

                    {/* Payment Verification Strip */}
                    {order.paymentNumber === 'EmonPay Verified' ||
                    order.paymentNumber === 'RupantorPay Verified' ||
                    (order.paymentMethod || '').startsWith('EmonPay') ||
                    (order.paymentMethod || '').startsWith('RupantorPay') ? (
                      <div className="p-4 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/25 border border-emerald-200/80 dark:border-emerald-900/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                        <div className="space-y-1">
                          <div className="font-bold text-emerald-700 dark:text-emerald-300 flex items-center gap-1.5">
                            <CheckCircle className="w-4 h-4 shrink-0" />
                            <span>{order.paymentMethod} — Payment Auto-Verified</span>
                          </div>
                          <div className="text-slate-700 dark:text-slate-300">
                            Customer / Sender Phone:{' '}
                            <strong className="font-mono">{order.senderPhone || order.customerPhone}</strong>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="text-slate-500 dark:text-slate-400 font-semibold">
                            Transaction ID:
                          </span>
                          <code className="font-mono font-extrabold text-sm text-slate-900 dark:text-white bg-white dark:bg-slate-900 px-3 py-1.5 rounded-lg border border-emerald-200 dark:border-emerald-800 select-all">
                            {order.trxId || 'Verified'}
                          </code>
                          {order.trxId && (
                            <button
                              type="button"
                              onClick={() => handleCopyTrx(order.trxId!)}
                              className="p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-emerald-600"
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
                    ) : (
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
                            TranID / TrxID:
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
                    )}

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
                                      text: `Could not update status for ${order.id}. Please check permissions.`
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
                                      text: `Could not reject ${order.id}. Please check permissions.`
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
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                Registered Users, VIP Reseller &amp; Balance Control
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Manage registered user accounts, grant direct VIP reseller access without fee, and credit/reset wallet balance.
              </p>
            </div>

            {/* Quick Search Bar */}
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={userSearchQuery}
                onChange={(e) => setUserSearchQuery(e.target.value)}
                placeholder="Search name, email, phone..."
                className="w-full bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white pl-9 pr-3.5 py-2 rounded-xl text-xs outline-none border border-transparent focus:border-blue-500"
              />
            </div>
          </div>

          {usersList.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-12 text-center text-slate-500 text-sm">
              No registered user profiles loaded yet.
            </div>
          ) : (
            <div className="space-y-3">
              {usersList
                .filter((u) => {
                  const q = userSearchQuery.trim().toLowerCase();
                  if (!q) return true;
                  return (
                    (u.displayName || '').toLowerCase().includes(q) ||
                    (u.email || '').toLowerCase().includes(q) ||
                    (u.phoneNumber || '').toLowerCase().includes(q) ||
                    (u.shopName || '').toLowerCase().includes(q) ||
                    u.uid.toLowerCase().includes(q)
                  );
                })
                .map((u) => {
                  const draftVal = balanceInputs[u.uid] ?? String(u.balance);
                  return (
                    <div
                      key={u.uid}
                      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-sm"
                    >
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-bold text-sm text-slate-900 dark:text-white">
                            {u.displayName || 'Net Zen Bd User'}
                          </span>
                          {u.isReseller ? (
                            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-gradient-to-r from-amber-500/20 to-orange-500/20 text-amber-700 dark:text-amber-300 border border-amber-400/40 inline-flex items-center gap-1 shadow-xs">
                              <Award className="w-3 h-3 text-amber-500 shrink-0" />
                              VIP Reseller Partner ({u.shopName || 'Wholesale'})
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-500">
                              Regular Customer
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-slate-500 font-mono">
                          {u.email} {u.phoneNumber ? `· 📞 ${u.phoneNumber}` : ''} · UID: {u.uid.slice(0, 10)}...
                        </div>
                        <div className="text-xs font-semibold text-blue-600 dark:text-blue-400 flex items-center gap-1.5 tabular-nums">
                          <Wallet className="w-3.5 h-3.5" />
                          <span>Current Verified Balance: ৳{u.balance.toLocaleString()}</span>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {/* Direct Reseller Grant / Revoke Buttons */}
                        {u.isReseller ? (
                          <button
                            type="button"
                            disabled={processingResellerUid === u.uid}
                            onClick={async () => {
                              if (!window.confirm(`Are you sure you want to remove VIP Reseller access from ${u.displayName || u.email}?`)) return;
                              setProcessingResellerUid(u.uid);
                              setStatusBanner(null);
                              try {
                                if (onToggleUserReseller) {
                                  await onToggleUserReseller(u.uid, false);
                                }
                                setStatusBanner({
                                  type: 'success',
                                  text: `${u.displayName || u.email}-এর রিসেলার এক্সেস বাতিল করা হয়েছে।`
                                });
                              } finally {
                                setProcessingResellerUid(null);
                              }
                            }}
                            className="bg-amber-50 hover:bg-amber-100 dark:bg-amber-950/40 dark:hover:bg-amber-900/60 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-800 px-3 py-2 rounded-xl text-xs font-bold transition-colors"
                            title="রিসেলার বাতিল করুন"
                          >
                            {processingResellerUid === u.uid ? 'Updating...' : 'রিসেলার বাতিল'}
                          </button>
                        ) : (
                          <button
                            type="button"
                            disabled={processingResellerUid === u.uid}
                            onClick={() => {
                              setGrantModalUser(u);
                              setGrantModalShopName(`${u.displayName || 'VIP'}'s Store`);
                            }}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-2 rounded-xl text-xs font-bold shadow-xs inline-flex items-center gap-1.5 transition-colors"
                            title="এই ইউজারকে আবেদন ছাড়াই সরাসরি রিসেলার বানান"
                          >
                            <Award className="w-3.5 h-3.5" />
                            <span>রিসেলার বানান</span>
                          </button>
                        )}

                        {/* Balance Controls */}
                        <input
                          type="number"
                          min={0}
                          value={draftVal}
                          onChange={(e) =>
                            setBalanceInputs((prev) => ({ ...prev, [u.uid]: e.target.value }))
                          }
                          className="w-28 bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-mono font-bold outline-none focus:border-blue-500"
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
                                text: 'Failed to update user balance. Please try again.'
                              });
                            } finally {
                              setUpdatingUid(null);
                            }
                          }}
                          className="bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white px-3.5 py-2 rounded-xl text-xs font-bold transition-colors"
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

      {/* Tab 5: Website Terminate / Maintenance Mode */}
      {activeTab === 'maintenance' && (
        <div className="space-y-6">
          {/* Live Status Banner Card */}
          <div
            className={`rounded-3xl p-6 sm:p-8 border-2 flex flex-col lg:flex-row lg:items-center justify-between gap-6 ${
              maintenanceIsLive
                ? 'bg-red-50/90 dark:bg-red-950/30 border-red-300 dark:border-red-800'
                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
            }`}
          >
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 text-xs font-bold">
                <span
                  className={`w-2.5 h-2.5 rounded-full ${
                    maintenanceIsLive ? 'bg-red-600 animate-pulse' : 'bg-emerald-500'
                  }`}
                />
                <span className={maintenanceIsLive ? 'text-red-700 dark:text-red-300' : 'text-emerald-600 dark:text-emerald-400'}>
                  {maintenanceIsLive
                    ? 'ওয়েবসাইট বর্তমানে টারমিনেট (মেইনটেন্যান্স মোড চালু) অবস্থায় আছে'
                    : 'ওয়েবসাইট বর্তমানে স্বাভাবিকভাবে চালু (LIVE) আছে'}
                </span>
              </div>

              <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
                ওয়েবসাইট টারমিনেট ও মেইনটেন্যান্স কন্ট্রোল
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed">
                ওয়েবসাইট আপডেট বা মেইনটেন্যান্স করার সময় এটি চালু করলে সাধারণ ভিজিটররা স্টোরের কোনো পেজ দেখবে না—শুধু বাংলা মেসেজ, সময়সূচি ও লাইভ কাউন্টডাউন দেখতে পাবে। নির্ধারিত কাউন্টডাউন শেষ হলে ওয়েবসাইট <strong>অটোমেটিক চালু</strong> হয়ে যাবে।
              </p>

              {maintenanceIsLive && liveCountdown.hasCountdown && (
                <div className="inline-flex flex-wrap items-center gap-3 pt-1 text-xs font-bold text-red-700 dark:text-red-300">
                  <span className="inline-flex items-center gap-1.5 bg-white dark:bg-slate-900 px-3 py-1.5 rounded-xl border border-red-200 dark:border-red-800 font-mono tabular-nums">
                    <Clock className="w-3.5 h-3.5" />
                    <span>
                      বাকি সময়: {String(liveCountdown.hours + liveCountdown.days * 24).padStart(2, '0')}:
                      {String(liveCountdown.minutes).padStart(2, '0')}:
                      {String(liveCountdown.seconds).padStart(2, '0')}
                    </span>
                  </span>
                  <span>চালু হবে: {formatBengaliDateTime(maintenanceConfig?.endsAt || '')}</span>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              {onPreviewMaintenance && (
                <button
                  type="button"
                  onClick={onPreviewMaintenance}
                  className="bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 text-white text-xs font-bold px-4 py-3 rounded-xl inline-flex items-center gap-2 transition-colors"
                >
                  <Eye className="w-4 h-4" />
                  <span>পেজ প্রিভিউ দেখুন</span>
                </button>
              )}

              {maintenanceIsLive ? (
                <button
                  type="button"
                  disabled={savingMaint}
                  onClick={() => handleToggleMaintenance(false)}
                  className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-xs sm:text-sm font-extrabold px-5 py-3 rounded-xl shadow-lg shadow-emerald-600/20 inline-flex items-center gap-2 transition-colors"
                >
                  <Power className="w-4 h-4" />
                  <span>{savingMaint ? 'চালু হচ্ছে...' : 'এখনই ওয়েবসাইট চালু করুন'}</span>
                </button>
              ) : (
                <button
                  type="button"
                  disabled={savingMaint}
                  onClick={() => handleToggleMaintenance(true)}
                  className="bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white text-xs sm:text-sm font-extrabold px-5 py-3 rounded-xl shadow-lg shadow-red-600/25 inline-flex items-center gap-2 transition-colors"
                >
                  <Power className="w-4 h-4" />
                  <span>{savingMaint ? 'টারমিনেট হচ্ছে...' : 'ওয়েবসাইট টারমিনেট চালু করুন'}</span>
                </button>
              )}
            </div>
          </div>

          {/* Configuration Form */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left 2 Cols: Bengali Message + Time Settings */}
            <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6 shadow-sm">
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-200 block">
                  কাজের ধরন সিলেক্ট করুন (বাংলা টেমপ্লেট)
                </label>
                <div className="flex flex-wrap gap-2">
                  {MAINTENANCE_REASON_PRESETS.map((preset) => (
                    <button
                      key={preset.tag}
                      type="button"
                      onClick={() => {
                        setMaintTag(preset.tag);
                        setMaintTitle(preset.title);
                        setMaintMessage(preset.message);
                      }}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
                        maintTag === preset.tag
                          ? 'bg-[#f26522] text-white border-[#f26522]'
                          : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-[#f26522]'
                      }`}
                    >
                      {preset.tag}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    ব্যাজ / কাজের নাম (Tag)
                  </label>
                  <input
                    type="text"
                    maxLength={100}
                    value={maintTag}
                    onChange={(e) => setMaintTag(e.target.value)}
                    placeholder="যেমন: সিস্টেম আপডেট"
                    className="w-full bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white px-3.5 py-2.5 rounded-xl text-sm border border-transparent focus:border-[#f26522] outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    কাস্টম মেইনটেন্যান্স সময়কাল (মিনিট)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={43200}
                    value={maintDurationMins}
                    onChange={(e) => {
                      const val = Math.max(1, Math.min(43200, Number(e.target.value) || 1));
                      applyDurationPreset(val);
                    }}
                    className="w-full bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white px-3.5 py-2.5 rounded-xl text-sm font-mono font-bold border border-transparent focus:border-[#f26522] outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  মেইনটেন্যান্স শিরোনাম (বাংলায়)
                </label>
                <input
                  type="text"
                  maxLength={200}
                  value={maintTitle}
                  onChange={(e) => setMaintTitle(e.target.value)}
                  placeholder="ওয়েবসাইট আপডেট ও রক্ষণাবেক্ষণের কাজ চলছে"
                  className="w-full bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white px-3.5 py-2.5 rounded-xl text-sm font-semibold border border-transparent focus:border-[#f26522] outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  ওয়েবসাইটে কী কাজ করা হচ্ছে (ভিজিটরদের জন্য মেসেজ)
                </label>
                <textarea
                  rows={3}
                  maxLength={1000}
                  value={maintMessage}
                  onChange={(e) => setMaintMessage(e.target.value)}
                  placeholder="গ্রাহকদের আরও ভালো সেবা দেওয়ার জন্য ওয়েবসাইটে আপডেটের কাজ চলছে..."
                  className="w-full bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white p-3.5 rounded-xl text-sm border border-transparent focus:border-[#f26522] outline-none resize-none"
                />
              </div>

              {/* Quick Duration Buttons */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-200 block">
                  কতক্ষণ বন্ধ থাকবে? (দ্রুত সময় সেট করুন)
                </label>
                <div className="flex flex-wrap gap-2">
                  {[
                    { label: '১৫ মিনিট', mins: 15 },
                    { label: '৩০ মিনিট', mins: 30 },
                    { label: '১ ঘণ্টা', mins: 60 },
                    { label: '২ ঘণ্টা', mins: 120 },
                    { label: '৬ ঘণ্টা', mins: 360 },
                    { label: '১২ ঘণ্টা', mins: 720 },
                    { label: '২৪ ঘণ্টা', mins: 1440 }
                  ].map((d) => (
                    <button
                      key={d.mins}
                      type="button"
                      onClick={() => applyDurationPreset(d.mins)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors ${
                        maintDurationMins === d.mins
                          ? 'bg-blue-600 text-white border-blue-600'
                          : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-blue-500'
                      }`}
                    >
                      {d.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Exact Start & End Date-Time Pickers */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    কয়টা থেকে বন্ধ হবে (শুরুর সময়)
                  </label>
                  <input
                    type="datetime-local"
                    value={maintStartInput}
                    onChange={(e) => setMaintStartInput(e.target.value)}
                    className="w-full bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white px-3.5 py-2.5 rounded-xl text-xs font-mono font-semibold border border-transparent focus:border-blue-500 outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    কয়টা পর্যন্ত বন্ধ থাকবে (অটো চালুর সময়)
                  </label>
                  <input
                    type="datetime-local"
                    value={maintEndInput}
                    onChange={(e) => {
                      setMaintEndInput(e.target.value);
                      if (maintStartInput && e.target.value) {
                        const diffMins = Math.round(
                          (new Date(e.target.value).getTime() - new Date(maintStartInput).getTime()) / 60000
                        );
                        if (diffMins > 0) setMaintDurationMins(diffMins);
                      }
                    }}
                    className="w-full bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white px-3.5 py-2.5 rounded-xl text-xs font-mono font-semibold border border-transparent focus:border-blue-500 outline-none"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  disabled={savingMaint}
                  onClick={() => handleToggleMaintenance(true)}
                  className="bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white font-extrabold text-xs sm:text-sm px-6 py-3.5 rounded-xl shadow-lg shadow-red-600/20 inline-flex items-center gap-2 transition-colors"
                >
                  <Wrench className="w-4 h-4" />
                  <span>
                    {maintenanceIsLive ? 'আপডেট ও কাউন্টডাউন সেভ করুন' : 'টারমিনেট চালু করুন ও কাউন্টডাউন শুরু করুন'}
                  </span>
                </button>

                {maintenanceIsLive && (
                  <button
                    type="button"
                    disabled={savingMaint}
                    onClick={() => handleToggleMaintenance(false)}
                    className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-extrabold text-xs sm:text-sm px-6 py-3.5 rounded-xl inline-flex items-center gap-2 transition-colors"
                  >
                    <Power className="w-4 h-4" />
                    <span>মেইনটেন্যান্স বন্ধ করে সাইট চালু করুন</span>
                  </button>
                )}
              </div>
            </div>

            {/* Right Col: Live Card Preview */}
            <div className="bg-[#0b0e14] text-white border border-slate-800 rounded-3xl p-6 space-y-5 flex flex-col justify-between">
              <div className="space-y-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400 font-semibold">লাইভ কাস্টমার ভিউ প্রিভিউ</span>
                  <span className="px-2.5 py-1 rounded-lg bg-[#f26522]/15 text-[#ff8b54] font-bold">
                    {maintTag || 'সিস্টেম আপডেট'}
                  </span>
                </div>

                <div className="p-4 rounded-2xl bg-[#121722] border border-white/10 space-y-2.5">
                  <div className="text-base font-extrabold text-white leading-snug">
                    {maintTitle || DEFAULT_MAINTENANCE_CONFIG.title}
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {maintMessage || DEFAULT_MAINTENANCE_CONFIG.message}
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-[#121722] border border-white/10 space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">শুরু:</span>
                    <span className="font-bold text-white">
                      {maintStartInput ? formatBengaliDateTime(new Date(maintStartInput).toISOString()) : 'এখন থেকে'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">অটো চালু হবে:</span>
                    <span className="font-bold text-emerald-400">
                      {maintEndInput ? formatBengaliDateTime(new Date(maintEndInput).toISOString()) : 'নির্ধারিত নয়'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">মোট সময়কাল:</span>
                    <span className="font-bold text-orange-300">
                      {formatDurationLabel(maintDurationMins)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-300 leading-relaxed">
                <strong>অটোমেটিক চালু সুবিধা:</strong> নির্ধারিত কাউন্টডাউন শেষ হওয়ার সাথে সাথে কোনো বাটনে চাপ দেওয়া ছাড়াই ওয়েবসাইট অটোমেটিক সবার জন্য খুলে যাবে। এডমিনরা যেকোনো সময় এডমিন প্যানেলে প্রবেশ করতে পারবেন।
              </div>
            </div>
          </div>
        </div>
      )}
      {activeTab === 'resellers' && (
        <div className="space-y-8">
          {/* Top Controls: Discount & Direct Grant */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Card 1: Wholesale Discount % */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6 flex flex-col justify-between">
              <div className="space-y-1.5">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 text-xs font-bold mb-1">
                  <Percent className="w-3.5 h-3.5" />
                  <span>Wholesale Pricing Tier</span>
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  Reseller Wholesale Discount Percentage
                </h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  অনুমোদিত সব ভিআইপি রিসেলাররা রিটেইল মূল্যের চেয়ে কত শতাংশ (%) কমে পণ্য কিনবে তা এখান থেকে সেট করুন।
                </p>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <div className="relative">
                  <input
                    type="number"
                    min={0}
                    max={90}
                    value={discountInput}
                    onChange={(e) => setDiscountInput(e.target.value)}
                    className="w-32 bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-bold font-mono outline-none"
                    placeholder="15"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">%</span>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    setStatusBanner(null);
                    await onUpdateResellerDiscount(Number(discountInput) || 15);
                    setStatusBanner({ type: 'success', text: `রিসেলার ডিসকাউন্ট সফলভাবে ${discountInput}% সেট করা হয়েছে!` });
                  }}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-5 py-2.5 rounded-xl text-xs transition-colors shadow-sm"
                >
                  Save Discount %
                </button>
              </div>
            </div>

            {/* Card 2: Direct Reseller Grant (No Application Required) */}
            <div className="bg-gradient-to-br from-emerald-950/30 via-slate-900 to-slate-900 border border-emerald-500/30 rounded-3xl p-6 sm:p-8 shadow-sm space-y-5">
              <div className="space-y-1.5">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold mb-1">
                  <Store className="w-3.5 h-3.5" />
                  <span>Direct Admin Grant</span>
                </div>
                <h3 className="text-lg font-bold text-white">
                  সরাসরি রিসেলার বানান (আবেদন ছাড়া)
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  যেকোনো সাধারণ গ্রাহককে আবেদন ফি বা রিকোয়েস্ট ছাড়াই সরাসরি ভিআইপি রিসেলার স্ট্যাটাস দিন।
                </p>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">
                    ইউজার সিলেক্ট করুন ({usersList.filter((u) => !u.isReseller).length} জন সাধারণ গ্রাহক উপলব্ধ)
                  </label>
                  <select
                    value={directResellerUid}
                    onChange={(e) => {
                      setDirectResellerUid(e.target.value);
                      const target = usersList.find((u) => u.uid === e.target.value);
                      if (target) {
                        setDirectShopName(`${target.displayName || 'VIP'}'s Store`);
                      }
                    }}
                    className="w-full bg-slate-800 text-white px-3.5 py-2.5 rounded-xl border border-slate-700 text-xs outline-none focus:border-emerald-500"
                  >
                    <option value="">-- ইউজার বেছে নিন --</option>
                    {usersList
                      .filter((u) => !u.isReseller)
                      .map((u) => (
                        <option key={u.uid} value={u.uid}>
                          {u.displayName || 'User'} ({u.email})
                        </option>
                      ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">
                    দোকান বা পেজের নাম (Shop Name)
                  </label>
                  <input
                    type="text"
                    value={directShopName}
                    onChange={(e) => setDirectShopName(e.target.value)}
                    placeholder="যেমন: Dhaka Digital Tech Store"
                    className="w-full bg-slate-800 text-white px-3.5 py-2.5 rounded-xl border border-slate-700 text-xs outline-none focus:border-emerald-500 placeholder-slate-500"
                  />
                </div>

                <button
                  type="button"
                  disabled={!directResellerUid || processingResellerUid === directResellerUid}
                  onClick={async () => {
                    if (!directResellerUid) return;
                    setProcessingResellerUid(directResellerUid);
                    setStatusBanner(null);
                    try {
                      if (onToggleUserReseller) {
                        await onToggleUserReseller(
                          directResellerUid,
                          true,
                          directShopName || 'VIP Wholesale Partner'
                        );
                      }
                      const matched = usersList.find((u) => u.uid === directResellerUid);
                      setStatusBanner({
                        type: 'success',
                        text: `${matched?.displayName || matched?.email || 'ইউজার'}-কে সফলভাবে আবেদন ছাড়া সরাসরি ভিআইপি রিসেলার বানানো হয়েছে!`
                      });
                      setDirectResellerUid('');
                      setDirectShopName('');
                    } finally {
                      setProcessingResellerUid(null);
                    }
                  }}
                  className="w-full bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-bold py-2.5 rounded-xl text-xs shadow-md transition-colors flex items-center justify-center gap-2"
                >
                  <Award className="w-4 h-4" />
                  <span>
                    {processingResellerUid === directResellerUid
                      ? 'Updating...'
                      : 'সরাসরি VIP রিসেলার অনুমোদন দিন'}
                  </span>
                </button>
              </div>
            </div>
          </div>

          {/* Active VIP Resellers Directory */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Award className="w-5 h-5 text-amber-500" />
                  <span>সক্রিয় ভিআইপি রিসেলার তালিকা ({usersList.filter((u) => u.isReseller).length})</span>
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  যাদের বর্তমানে রিসেলার ড্যাশবোর্ড এবং {resellerDiscountPercent}% পাইকারি ডিসকাউন্ট চালু আছে
                </p>
              </div>
            </div>

            {usersList.filter((u) => u.isReseller).length === 0 ? (
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-10 text-center text-slate-500 text-sm space-y-2">
                <Store className="w-10 h-10 text-slate-400 mx-auto opacity-40" />
                <p>বর্তমানে কোনো সক্রিয় রিসেলার নেই।</p>
                <p className="text-xs text-slate-400">
                  উপরের ফর্ম থেকে অথবা ইউজার তালিকা থেকে যেকোনো গ্রাহককে সরাসরি রিসেলার বানাতে পারেন।
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {usersList
                  .filter((u) => u.isReseller)
                  .map((r) => (
                    <div
                      key={r.uid}
                      className="bg-white dark:bg-slate-900 border border-amber-500/30 rounded-2xl p-5 shadow-sm space-y-4 flex flex-col justify-between"
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-300 border border-amber-400/30 text-xs font-bold">
                            <Award className="w-3.5 h-3.5 text-amber-500" />
                            VIP Reseller
                          </span>
                          <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                            {resellerDiscountPercent}% OFF
                          </span>
                        </div>

                        <div>
                          <h4 className="font-bold text-base text-slate-900 dark:text-white">
                            {r.shopName || 'Wholesale Store'}
                          </h4>
                          <p className="text-xs text-slate-500">{r.displayName || 'Partner'}</p>
                        </div>

                        <div className="text-xs text-slate-500 space-y-0.5 font-mono pt-1">
                          <div>✉️ {r.email}</div>
                          {r.phoneNumber && <div>📞 {r.phoneNumber}</div>}
                          <div>💰 ব্যালেন্স: ৳{r.balance.toLocaleString()}</div>
                        </div>
                      </div>

                      <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                        <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1">
                          <CheckCircle className="w-3.5 h-3.5" /> একটিভ পার্টনার
                        </span>
                        <button
                          type="button"
                          disabled={processingResellerUid === r.uid}
                          onClick={async () => {
                            if (!window.confirm(`Are you sure you want to revoke VIP Reseller status from ${r.displayName || r.email}?`)) return;
                            setProcessingResellerUid(r.uid);
                            setStatusBanner(null);
                            try {
                              if (onToggleUserReseller) {
                                await onToggleUserReseller(r.uid, false);
                              }
                              setStatusBanner({
                                type: 'success',
                                text: `${r.displayName || r.email}-এর রিসেলার সুবিধা বাতিল করা হয়েছে।`
                              });
                            } finally {
                              setProcessingResellerUid(null);
                            }
                          }}
                          className="bg-red-50 hover:bg-red-100 dark:bg-red-950/40 dark:hover:bg-red-900/60 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-900 px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors"
                        >
                          {processingResellerUid === r.uid ? 'Revoking...' : 'রিসেলার বাতিল'}
                        </button>
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </div>

          {/* B2B Reseller Applications (from payment fee) */}
          <div className="space-y-4">
            <div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                B2B Reseller Fee Applications ({resellerRequests.length})
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                যেসব গ্রাহক ওয়েবসাইট থেকে ৳১৫ ফি দিয়ে আবেদন করেছেন তাদের রিকোয়েস্ট
              </p>
            </div>

            {resellerRequests.length === 0 ? (
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-10 text-center text-slate-500 text-sm">
                ফি দিয়ে জমা দেওয়া কোনো নতুন আবেদন নেই।
              </div>
            ) : (
              <div className="space-y-3">
                {resellerRequests.map((req) => (
                  <div
                    key={req.id}
                    className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm"
                  >
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="font-bold text-sm text-slate-900 dark:text-white">
                          {req.name} ({req.shopName})
                        </span>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                            req.status === 'Approved'
                              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                              : req.status === 'Rejected'
                                ? 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300'
                                : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                          }`}
                        >
                          {req.status}
                        </span>
                      </div>
                      <div className="text-xs text-slate-500 font-mono">
                        Phone: {req.phone} · Volume: {req.volume} · Fee: ৳{req.amount} · TrxID: {req.trxId || 'N/A'}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {req.status !== 'Approved' && (
                        <button
                          type="button"
                          disabled={updatingResellerId === req.id}
                          onClick={async () => {
                            setUpdatingResellerId(req.id);
                            setStatusBanner(null);
                            try {
                              await onUpdateResellerStatus(req.id, 'Approved', req.uid, req.shopName);
                              setStatusBanner({ type: 'success', text: `Approved reseller application for ${req.shopName}!` });
                            } finally {
                              setUpdatingResellerId(null);
                            }
                          }}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-4 py-2 rounded-xl text-xs transition-colors"
                        >
                          Approve
                        </button>
                      )}
                      {req.status !== 'Rejected' && (
                        <button
                          type="button"
                          disabled={updatingResellerId === req.id}
                          onClick={async () => {
                            setUpdatingResellerId(req.id);
                            setStatusBanner(null);
                            try {
                              await onUpdateResellerStatus(req.id, 'Rejected', req.uid, req.shopName);
                              setStatusBanner({ type: 'success', text: `Rejected reseller application for ${req.shopName}.` });
                            } finally {
                              setUpdatingResellerId(null);
                            }
                          }}
                          className="bg-red-600 hover:bg-red-700 text-white font-bold px-4 py-2 rounded-xl text-xs transition-colors"
                        >
                          Reject
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Grant Reseller Modal Dialog */}
      {grantModalUser && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 max-w-md w-full space-y-5 shadow-2xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400">
                <Award className="w-5 h-5" />
                <h3 className="font-bold text-lg text-slate-900 dark:text-white">
                  সরাসরি ভিআইপি রিসেলার বানান
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setGrantModalUser(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-500 leading-relaxed">
              কোনো আবেদন বা ফি ছাড়াই <strong className="text-slate-800 dark:text-slate-200">{grantModalUser.displayName || grantModalUser.email}</strong> কে সরাসরি VIP Reseller Partner হিসেবে যুক্ত করুন।
            </p>

            <div className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  ইউজার ইমেইল
                </label>
                <input
                  type="text"
                  readOnly
                  value={grantModalUser.email}
                  className="w-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 px-3.5 py-2.5 rounded-xl text-xs font-mono outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  দোকান বা পেজের নাম (Shop Name)
                </label>
                <input
                  type="text"
                  value={grantModalShopName}
                  onChange={(e) => setGrantModalShopName(e.target.value)}
                  placeholder="যেমন: Dhaka Digital Tech Store"
                  className="w-full bg-white dark:bg-slate-800 text-slate-900 dark:text-white px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setGrantModalUser(null)}
                className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                বাতিল (Cancel)
              </button>
              <button
                type="button"
                disabled={processingResellerUid === grantModalUser.uid}
                onClick={async () => {
                  setProcessingResellerUid(grantModalUser.uid);
                  setStatusBanner(null);
                  try {
                    if (onToggleUserReseller) {
                      await onToggleUserReseller(
                        grantModalUser.uid,
                        true,
                        grantModalShopName || `${grantModalUser.displayName || 'VIP'}'s Store`
                      );
                    }
                    setStatusBanner({
                      type: 'success',
                      text: `${grantModalUser.displayName || grantModalUser.email} কে সফলভাবে VIP রিসেলার হিসেবে যুক্ত করা হয়েছে!`
                    });
                    setGrantModalUser(null);
                  } finally {
                    setProcessingResellerUid(null);
                  }
                }}
                className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-bold px-5 py-2.5 rounded-xl text-xs shadow-md transition-colors flex items-center gap-2"
              >
                <Award className="w-4 h-4" />
                <span>{processingResellerUid === grantModalUser.uid ? 'Saving...' : 'রিসেলার অনুমোদন দিন'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

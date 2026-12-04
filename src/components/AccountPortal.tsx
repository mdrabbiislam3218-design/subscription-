import React, { useState } from 'react';
import { Order } from '../types';
import {
  User,
  Key,
  Package,
  ShieldCheck,
  Copy,
  CheckCircle,
  LogOut,
  Mail,
  ArrowRight,
  Wallet,
  LogIn,
  Clock,
  RefreshCw,
  XCircle,
  Eye,
  EyeOff,
  Receipt,
  Download,
  Award
} from 'lucide-react';
import { formatOrderDateTime } from '../utils/dateTime';
import { OrderReceiptModal } from './OrderReceiptModal';
import { downloadReceiptImage } from '../utils/receiptGenerator';

interface AccountPortalProps {
  user: any;
  userProfile: {
    balance: number;
    displayName: string;
    phoneNumber: string;
    email: string;
    isReseller?: boolean;
    shopName?: string;
  } | null;
  orders: Order[];
  onShopMore: () => void;
  onLogin: () => void;
  onLogout: () => void;
}

export const AccountPortal: React.FC<AccountPortalProps> = ({
  user,
  userProfile,
  orders,
  onShopMore,
  onLogin,
  onLogout
}) => {
  const [activeTab, setActiveTab] = useState<'keys' | 'orders' | 'profile'>('keys');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [revealedPasswords, setRevealedPasswords] = useState<Record<string, boolean>>({});
  const [receiptOrder, setReceiptOrder] = useState<Order | null>(null);

  const handleCopy = (keyText: string) => {
    navigator.clipboard.writeText(keyText);
    setCopiedKey(keyText);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const toggleReveal = (id: string) => {
    setRevealedPasswords((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const deliveredOrders = orders.filter(
    (o) => o.status === 'Completed' && o.licenseKeys && o.licenseKeys.length > 0
  );
  const totalKeysCount = deliveredOrders.reduce(
    (acc, o) => acc + (o.licenseKeys ? o.licenseKeys.length : 0),
    0
  );

  const getStatusBadge = (status: Order['status']) => {
    switch (status) {
      case 'Pending':
        return (
          <span className="text-xs font-bold text-amber-600 dark:text-amber-400 flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" />
            <span>Pending Verification</span>
          </span>
        );
      case 'Processing':
        return (
          <span className="text-xs font-bold text-blue-600 dark:text-blue-400 flex items-center gap-1">
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Processing (Payment Verified)</span>
          </span>
        );
      case 'Rejected':
        return (
          <span className="text-xs font-bold text-red-600 dark:text-red-400 flex items-center gap-1">
            <XCircle className="w-3.5 h-3.5" />
            <span>Verification Failed</span>
          </span>
        );
      case 'Completed':
      default:
        return (
          <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
            <CheckCircle className="w-3.5 h-3.5" />
            <span>Delivered &amp; Active</span>
          </span>
        );
    }
  };

  if (!user) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center space-y-6">
        <div className="w-20 h-20 bg-blue-50 dark:bg-blue-950 text-blue-600 rounded-3xl flex items-center justify-center mx-auto shadow-inner">
          <User className="w-10 h-10" />
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Sign In Required</h2>
          <p className="text-xs text-slate-500">
            Sign in with your Google account to track your orders and receive Admin-delivered license keys or account passwords.
          </p>
        </div>
        <button
          onClick={onLogin}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3.5 rounded-xl text-sm shadow-lg shadow-blue-500/20 flex items-center justify-center gap-2"
        >
          <LogIn className="w-4 h-4" />
          <span>Sign In with Google</span>
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-12 space-y-8">
      {/* Profile Header Card */}
      <div className="bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-5">
          {user.photoURL ? (
            <img
              src={user.photoURL}
              alt="Avatar"
              className="w-20 h-20 rounded-2xl object-cover border-2 border-blue-400 shadow-md"
              referrerPolicy="no-referrer"
            />
          ) : (
            <div className="w-20 h-20 rounded-2xl bg-blue-600 flex items-center justify-center text-white text-3xl font-bold shadow-lg border-2 border-blue-400">
              {user.displayName ? user.displayName.charAt(0) : 'U'}
            </div>
          )}
          <div className="space-y-1 text-center sm:text-left">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
              <h1 className="text-2xl font-bold text-white">
                {user.displayName || 'Net Zen Bd Customer'}
              </h1>
              <span className="text-emerald-300 text-xs font-semibold flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" /> Verified Account
              </span>
              {userProfile?.isReseller && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-orange-500/25 text-orange-300 border border-orange-500/40 text-xs font-bold">
                  <Award className="w-3.5 h-3.5 text-orange-400" />
                  <span>VIP Reseller ({userProfile.shopName || 'Wholesale'})</span>
                </span>
              )}
            </div>
            <p className="text-xs text-slate-300 flex items-center justify-center sm:justify-start gap-2">
              <Mail className="w-3.5 h-3.5" />
              <span>{user.email}</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={onShopMore}
            className="bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold px-5 py-3 rounded-xl shadow transition-colors flex items-center gap-2"
          >
            <span>Browse Store</span>
            <ArrowRight className="w-4 h-4" />
          </button>
          <button
            onClick={onLogout}
            className="bg-red-500/20 hover:bg-red-500/30 text-red-300 text-xs font-semibold px-4 py-3 rounded-xl transition-colors flex items-center gap-1.5 border border-red-500/30"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 bg-blue-50 dark:bg-blue-950 text-blue-600 rounded-xl flex items-center justify-center">
            <Wallet className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-extrabold text-blue-600 dark:text-blue-400 tabular-nums">
              ৳{(userProfile?.balance ?? 0).toLocaleString()}
            </div>
            <div className="text-xs text-slate-500">Verified Account Balance</div>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 bg-emerald-50 dark:bg-emerald-950 text-emerald-600 rounded-xl flex items-center justify-center">
            <Key className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-extrabold text-slate-900 dark:text-white tabular-nums">
              {totalKeysCount}
            </div>
            <div className="text-xs text-slate-500">Delivered Keys &amp; Accounts</div>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 bg-amber-50 dark:bg-amber-950 text-amber-600 rounded-xl flex items-center justify-center">
            <Package className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-extrabold text-slate-900 dark:text-white tabular-nums">
              {orders.length}
            </div>
            <div className="text-xs text-slate-500">Total Orders</div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-2 overflow-x-auto">
        <button
          onClick={() => setActiveTab('keys')}
          className={`px-6 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 transition-all ${
            activeTab === 'keys'
              ? 'bg-blue-600 text-white shadow'
              : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
          }`}
        >
          My License Keys &amp; Accounts ({totalKeysCount})
        </button>
        <button
          onClick={() => setActiveTab('orders')}
          className={`px-6 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 transition-all ${
            activeTab === 'orders'
              ? 'bg-blue-600 text-white shadow'
              : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
          }`}
        >
          Order Tracking ({orders.length})
        </button>
        <button
          onClick={() => setActiveTab('profile')}
          className={`px-6 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 transition-all ${
            activeTab === 'profile'
              ? 'bg-blue-600 text-white shadow'
              : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
          }`}
        >
          Profile Settings
        </button>
      </div>

      {/* Tab 1: Delivered Keys & Credentials */}
      {activeTab === 'keys' && (
        <div className="space-y-6">
          {orders.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-12 text-center space-y-4">
              <Key className="w-12 h-12 text-slate-400 mx-auto" />
              <h3 className="text-base font-bold text-slate-800 dark:text-slate-200">
                No License Keys Found
              </h3>
              <p className="text-xs text-slate-500">
                Purchase digital software or subscriptions via bKash to view your delivered keys here.
              </p>
              <button
                onClick={onShopMore}
                className="bg-blue-600 text-white text-xs font-semibold px-6 py-2.5 rounded-xl"
              >
                Browse Store
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => (
                <div
                  key={order.id}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4 shadow-sm"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 pb-3 border-b border-slate-100 dark:border-slate-800">
                    <div className="flex flex-wrap items-center gap-2">
                      <span>
                        Order: <strong className="text-slate-900 dark:text-white font-mono">{order.id}</strong>
                      </span>
                      <span>·</span>
                      {getStatusBadge(order.status)}
                      {order.trxId && (
                        <>
                          <span>·</span>
                          <span className="font-mono">TrxID: {order.trxId}</span>
                        </>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span>{formatOrderDateTime(order)}</span>
                      <button
                        type="button"
                        onClick={() => setReceiptOrder(order)}
                        className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold inline-flex items-center gap-1 transition-colors"
                      >
                        <Receipt className="w-3 h-3 text-[#f26522]" />
                        <span>Memo</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => downloadReceiptImage(order)}
                        className="px-2.5 py-1 rounded-lg bg-[#f26522] hover:bg-[#dc5516] text-white font-bold inline-flex items-center gap-1 transition-colors"
                      >
                        <Download className="w-3 h-3" />
                        <span>Receipt</span>
                      </button>
                    </div>
                  </div>

                  {order.status === 'Completed' && order.licenseKeys && order.licenseKeys.length > 0 ? (
                    <div className="space-y-3">
                      {order.licenseKeys.map((lk, idx) => {
                        const pwdId = `acc-${order.id}-${idx}`;
                        const isCreds =
                          lk.deliveryFormat === 'credentials' ||
                          Boolean(lk.accountEmail || lk.accountPassword);

                        return (
                          <div
                            key={idx}
                            className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-800 space-y-3"
                          >
                            <div className="text-sm font-bold text-slate-900 dark:text-white flex items-center justify-between gap-2">
                              <span>{lk.productName}</span>
                              <span className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1 shrink-0">
                                <ShieldCheck className="w-4 h-4" /> Admin Delivered
                              </span>
                            </div>

                            {isCreds ? (
                              <div className="space-y-2">
                                {lk.accountEmail && (
                                  <div className="flex items-center gap-2">
                                    <div className="flex-1 p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 font-mono text-xs text-slate-900 dark:text-white break-all">
                                      <span className="text-slate-400 mr-2">Email:</span>
                                      <span className="font-bold select-all">{lk.accountEmail}</span>
                                    </div>
                                    <button
                                      onClick={() => handleCopy(lk.accountEmail!)}
                                      className="bg-blue-600 hover:bg-blue-700 text-white px-3.5 py-3 rounded-xl text-xs font-semibold flex items-center gap-1.5 shrink-0"
                                    >
                                      <Copy className="w-3.5 h-3.5" />
                                      <span>{copiedKey === lk.accountEmail ? 'Copied!' : 'Copy'}</span>
                                    </button>
                                  </div>
                                )}

                                {lk.accountPassword && (
                                  <div className="flex items-center gap-2">
                                    <div className="flex-1 p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 font-mono text-xs text-blue-600 dark:text-blue-400 flex items-center justify-between gap-2">
                                      <div>
                                        <span className="text-slate-400 mr-2">Password:</span>
                                        <span className="font-bold select-all">
                                          {revealedPasswords[pwdId] ? lk.accountPassword : '••••••••••••'}
                                        </span>
                                      </div>
                                      <button
                                        type="button"
                                        onClick={() => toggleReveal(pwdId)}
                                        className="text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 p-1"
                                        aria-label="Toggle password visibility"
                                      >
                                        {revealedPasswords[pwdId] ? (
                                          <EyeOff className="w-4 h-4" />
                                        ) : (
                                          <Eye className="w-4 h-4" />
                                        )}
                                      </button>
                                    </div>
                                    <button
                                      onClick={() => handleCopy(lk.accountPassword!)}
                                      className="bg-blue-600 hover:bg-blue-700 text-white px-3.5 py-3 rounded-xl text-xs font-semibold flex items-center gap-1.5 shrink-0"
                                    >
                                      <Copy className="w-3.5 h-3.5" />
                                      <span>{copiedKey === lk.accountPassword ? 'Copied!' : 'Copy'}</span>
                                    </button>
                                  </div>
                                )}
                              </div>
                            ) : (
                              <div className="flex items-center gap-2">
                                <div className="flex-1 p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 font-mono text-xs text-blue-600 dark:text-blue-400 font-bold select-all break-all">
                                  {lk.key}
                                </div>
                                <button
                                  onClick={() => handleCopy(lk.key)}
                                  className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-3 rounded-xl text-xs font-semibold flex items-center gap-1.5 shrink-0 transition-colors shadow"
                                >
                                  <Copy className="w-4 h-4" />
                                  <span>{copiedKey === lk.key ? 'Copied!' : 'Copy Key'}</span>
                                </button>
                              </div>
                            )}

                            {lk.note && (
                              <div className="text-xs text-slate-600 dark:text-slate-400">
                                Note: {lk.note}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div
                      className={`p-4 rounded-xl border text-xs space-y-1 ${
                        order.status === 'Processing'
                          ? 'bg-blue-50/70 dark:bg-blue-950/20 border-blue-200/80 dark:border-blue-900/50 text-blue-900 dark:text-blue-200'
                          : 'bg-amber-50/70 dark:bg-amber-950/20 border-amber-200/80 dark:border-amber-900/50 text-amber-900 dark:text-amber-200'
                      }`}
                    >
                      <div className="font-bold">
                        {order.items?.map((i) => `${i.product.name} × ${i.quantity}`).join(', ')}
                      </div>
                      <p>
                        {order.status === 'Rejected'
                          ? 'Payment could not be verified. Please contact WhatsApp support (01307789447).'
                          : order.status === 'Processing'
                            ? 'Payment verified securely! Your order is Processing — Admin will send your license key or account credentials shortly.'
                            : 'Waiting for payment verification before Admin sends your key or account credentials.'}
                      </p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Real-Time Order Tracking */}
      {activeTab === 'orders' && (
        <div className="space-y-4">
          <div className="p-4 bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900 rounded-2xl text-xs text-blue-900 dark:text-blue-200">
            Live order sync active: once your payment is verified, status shows Processing and updates to Delivered automatically as soon as Admin sends your product.
          </div>

          {orders.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-12 text-center space-y-4">
              <Package className="w-12 h-12 text-slate-400 mx-auto" />
              <h3 className="text-base font-bold text-slate-800 dark:text-slate-200">
                No Orders Placed Yet
              </h3>
              <p className="text-xs text-slate-500">Your order tracking history will appear here.</p>
              <button
                onClick={onShopMore}
                className="bg-blue-600 text-white text-xs font-semibold px-6 py-2.5 rounded-xl"
              >
                Browse Store
              </button>
            </div>
          ) : (
            orders.map((order) => (
              <div
                key={order.id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-sm"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="font-mono font-bold text-slate-900 dark:text-white text-sm">
                      {order.id}
                    </span>
                    {getStatusBadge(order.status)}
                  </div>
                  <div className="text-xs text-slate-500">
                    {order.paymentMethod} · TrxID: <span className="font-mono">{order.trxId || 'N/A'}</span> · {formatOrderDateTime(order)}
                  </div>
                </div>

                <div className="flex flex-col sm:items-end gap-2">
                  <div className="text-left sm:text-right">
                    <div className="text-xs text-slate-500">Total Amount</div>
                    <div className="text-lg font-extrabold text-blue-600 tabular-nums">
                      ৳{order.totalAmount.toLocaleString()}
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setReceiptOrder(order)}
                      className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
                    >
                      <Receipt className="w-3.5 h-3.5 text-[#f26522]" />
                      <span>View Memo</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => downloadReceiptImage(order)}
                      className="px-3 py-1.5 rounded-lg bg-[#f26522] hover:bg-[#dc5516] text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download Receipt</span>
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Tab 3: Profile Settings */}
      {activeTab === 'profile' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 space-y-6 shadow-sm max-w-xl">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">Account Profile</h3>

          <div className="space-y-4 text-sm">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-500">Display Name</label>
              <input
                type="text"
                readOnly
                value={user.displayName || ''}
                className="w-full bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-4 py-2.5 rounded-xl border border-transparent outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-500">Email Address</label>
              <input
                type="text"
                readOnly
                value={user.email || ''}
                className="w-full bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-4 py-2.5 rounded-xl border border-transparent outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-500">Account ID</label>
              <input
                type="text"
                readOnly
                value={user.uid}
                className="w-full bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-4 py-2.5 rounded-xl border border-transparent font-mono text-xs outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-500">Wallet Balance</label>
              <input
                type="text"
                readOnly
                value={`৳${userProfile ? userProfile.balance.toLocaleString() : 0}`}
                className="w-full bg-slate-100 dark:bg-slate-800 text-blue-600 dark:text-blue-400 font-bold px-4 py-2.5 rounded-xl border border-transparent outline-none"
              />
            </div>
          </div>
        </div>
      )}

      <OrderReceiptModal order={receiptOrder} onClose={() => setReceiptOrder(null)} />
    </div>
  );
};

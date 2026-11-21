import React, { useState } from 'react';
import { Order } from '../types';
import { User, Key, Package, ShieldCheck, Copy, CheckCircle, LogOut, Phone, Mail, Award, ArrowRight, Wallet, LogIn, Clock, RefreshCw } from 'lucide-react';

interface AccountPortalProps {
  user: any;
  userProfile: { balance: number; displayName: string; phoneNumber: string; email: string } | null;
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

  const handleCopy = (keyText: string) => {
    navigator.clipboard.writeText(keyText);
    setCopiedKey(keyText);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const totalKeysCount = orders.reduce((acc, o) => acc + (o.licenseKeys ? o.licenseKeys.length : 0), 0);
  const totalSpent = orders.reduce((acc, o) => acc + o.totalAmount, 0);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Pending':
        return <span className="bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 text-[10px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1">⏳ Pending Verification</span>;
      case 'Processing':
        return <span className="bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300 text-[10px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1 animate-pulse"><RefreshCw className="w-3 h-3 animate-spin" /> Processing Key</span>;
      case 'Delivered':
      case 'Completed':
      default:
        return <span className="bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 text-[10px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1"><CheckCircle className="w-3 h-3" /> Delivered & Active</span>;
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
          <p className="text-xs text-slate-500">Sign in with your Google account to access your real wallet balance, active license keys, and real-time order status tracking.</p>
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
            <img src={user.photoURL} alt="Avatar" className="w-20 h-20 rounded-2xl object-cover border-2 border-blue-400 shadow-md" />
          ) : (
            <div className="w-20 h-20 rounded-2xl bg-blue-600 flex items-center justify-center text-white text-3xl font-bold shadow-lg border-2 border-blue-400">
              {user.displayName ? user.displayName.charAt(0) : 'U'}
            </div>
          )}
          <div className="space-y-1 text-center sm:text-left">
            <div className="flex items-center justify-center sm:justify-start gap-2">
              <h1 className="text-2xl font-bold text-white">{user.displayName || 'SubStore Customer'}</h1>
              <span className="bg-emerald-500/20 text-emerald-300 text-[10px] font-bold px-2.5 py-0.5 rounded-full border border-emerald-400/30 flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" /> Verified Firebase User
              </span>
            </div>
            <p className="text-xs text-slate-300 flex items-center justify-center sm:justify-start gap-3">
              <span className="flex items-center gap-1"><Mail className="w-3.5 h-3.5" /> {user.email}</span>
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

      {/* Stats Cards with Real Balance */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 bg-blue-50 dark:bg-blue-950 text-blue-600 rounded-xl flex items-center justify-center">
            <Wallet className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-extrabold text-blue-600 dark:text-blue-400">
              ৳{userProfile ? userProfile.balance.toLocaleString() : '5,000'}
            </div>
            <div className="text-xs text-slate-500">Real Wallet Balance</div>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 bg-emerald-50 dark:bg-emerald-950 text-emerald-600 rounded-xl flex items-center justify-center">
            <Key className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-extrabold text-slate-900 dark:text-white">{totalKeysCount}</div>
            <div className="text-xs text-slate-500">Active License Keys</div>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 bg-amber-50 dark:bg-amber-950 text-amber-600 rounded-xl flex items-center justify-center">
            <Package className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-extrabold text-slate-900 dark:text-white">{orders.length}</div>
            <div className="text-xs text-slate-500">Real-Time Orders</div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-2">
        <button
          onClick={() => setActiveTab('keys')}
          className={`px-6 py-2.5 rounded-xl text-xs font-bold transition-all ${activeTab === 'keys' ? 'bg-blue-600 text-white shadow' : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'}`}
        >
          My License Keys ({totalKeysCount})
        </button>
        <button
          onClick={() => setActiveTab('orders')}
          className={`px-6 py-2.5 rounded-xl text-xs font-bold transition-all ${activeTab === 'orders' ? 'bg-blue-600 text-white shadow' : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'}`}
        >
          Real-Time Order Tracking ({orders.length})
        </button>
        <button
          onClick={() => setActiveTab('profile')}
          className={`px-6 py-2.5 rounded-xl text-xs font-bold transition-all ${activeTab === 'profile' ? 'bg-blue-600 text-white shadow' : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'}`}
        >
          Profile Settings
        </button>
      </div>

      {/* Tab Contents */}
      {activeTab === 'keys' && (
        <div className="space-y-6">
          {totalKeysCount === 0 ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-12 text-center space-y-4">
              <Key className="w-12 h-12 text-slate-400 mx-auto" />
              <h3 className="text-base font-bold text-slate-800 dark:text-slate-200">No License Keys Found</h3>
              <p className="text-xs text-slate-500">Purchase digital software licenses to view your active keys here.</p>
              <button onClick={onShopMore} className="bg-blue-600 text-white text-xs font-semibold px-6 py-2.5 rounded-xl">
                Browse Store
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map(order => (
                <div key={order.id} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4 shadow-sm">
                  <div className="flex items-center justify-between text-xs text-slate-500 pb-3 border-b border-slate-100 dark:border-slate-800">
                    <div className="flex items-center gap-2">
                      <span>Order: <strong className="text-slate-900 dark:text-white font-mono">{order.id}</strong></span>
                      {getStatusBadge(order.status)}
                    </div>
                    <span>{order.date}</span>
                  </div>

                  <div className="space-y-3">
                    {order.licenseKeys && order.licenseKeys.map((lk, idx) => (
                      <div key={idx} className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2">
                        <div className="text-sm font-bold text-slate-900 dark:text-white flex items-center justify-between">
                          <span>{lk.productName}</span>
                          <span className="text-xs text-emerald-600 font-semibold flex items-center gap-1">
                            <ShieldCheck className="w-4 h-4" /> Lifetime Active
                          </span>
                        </div>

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
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'orders' && (
        <div className="space-y-4">
          <div className="p-4 bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900 rounded-2xl text-xs text-blue-900 dark:text-blue-200 flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-500 animate-ping shrink-0" />
            <span>Real-time Firestore sync active: Order status (Pending, Processing, Delivered) updates instantly without page refresh.</span>
          </div>

          {orders.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-12 text-center space-y-4">
              <Package className="w-12 h-12 text-slate-400 mx-auto" />
              <h3 className="text-base font-bold text-slate-800 dark:text-slate-200">No Orders Placed Yet</h3>
              <p className="text-xs text-slate-500">Your real-time order tracking history will appear here.</p>
              <button onClick={onShopMore} className="bg-blue-600 text-white text-xs font-semibold px-6 py-2.5 rounded-xl">
                Browse Store
              </button>
            </div>
          ) : (
            orders.map(order => (
              <div key={order.id} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-sm">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-3">
                    <span className="font-mono font-bold text-slate-900 dark:text-white text-sm">{order.id}</span>
                    {getStatusBadge(order.status)}
                  </div>
                  <div className="text-xs text-slate-500">Paid via {order.paymentMethod} on {order.date}</div>
                </div>

                <div className="text-left sm:text-right">
                  <div className="text-xs text-slate-500">Total Amount</div>
                  <div className="text-lg font-extrabold text-blue-600">৳{order.totalAmount.toLocaleString()}</div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === 'profile' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 space-y-6 shadow-sm max-w-xl">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">Firebase Auth & Profile</h3>
          
          <div className="space-y-4 text-sm">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-500">Display Name</label>
              <input type="text" readOnly value={user.displayName || ''} className="w-full bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-4 py-2.5 rounded-xl border border-transparent outline-none" />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-500">Email Address</label>
              <input type="text" readOnly value={user.email || ''} className="w-full bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-4 py-2.5 rounded-xl border border-transparent outline-none" />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-500">Firebase UID</label>
              <input type="text" readOnly value={user.uid} className="w-full bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-4 py-2.5 rounded-xl border border-transparent font-mono text-xs outline-none" />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-500">Wallet Balance</label>
              <input type="text" readOnly value={`৳${userProfile ? userProfile.balance.toLocaleString() : 0}`} className="w-full bg-slate-100 dark:bg-slate-800 text-blue-600 dark:text-blue-400 font-bold px-4 py-2.5 rounded-xl border border-transparent outline-none" />
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

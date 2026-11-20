import React, { useState } from 'react';
import { Order } from '../types';
import { Package, Key, CheckCircle, Copy, ShieldCheck, ArrowRight } from 'lucide-react';

interface OrdersPortalProps {
  orders: Order[];
  onShopMore: () => void;
}

export const OrdersPortal: React.FC<OrdersPortalProps> = ({ orders, onShopMore }) => {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const handleCopy = (keyText: string) => {
    navigator.clipboard.writeText(keyText);
    setCopiedKey(keyText);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-12 space-y-8">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <Key className="w-7 h-7 text-blue-600" />
            <span>My License Keys & Orders</span>
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Access your purchased software product activation keys and order history instantly.
          </p>
        </div>
        <button
          onClick={onShopMore}
          className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold px-5 py-2.5 rounded-xl shadow transition-colors flex items-center gap-2"
        >
          <span>Browse Store</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {orders.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-12 text-center space-y-4 shadow-sm">
          <div className="w-16 h-16 bg-blue-50 dark:bg-blue-950/50 rounded-full flex items-center justify-center mx-auto text-blue-600">
            <Package className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200">No Orders Placed Yet</h3>
          <p className="text-sm text-slate-500 max-w-md mx-auto">
            When you purchase software licenses or subscriptions, your active product keys will appear here instantly.
          </p>
          <button
            onClick={onShopMore}
            className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-6 py-3 rounded-xl shadow-lg shadow-blue-500/20"
          >
            Explore Digital Products
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {orders.map((order) => (
            <div key={order.id} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
              
              {/* Order Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100 dark:border-slate-800">
                <div className="space-y-1">
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-base font-bold text-slate-900 dark:text-white">{order.id}</span>
                    <span className="bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 text-xs font-bold px-2.5 py-1 rounded-full flex items-center gap-1">
                      <CheckCircle className="w-3.5 h-3.5" />
                      {order.status}
                    </span>
                  </div>
                  <div className="text-xs text-slate-500">Ordered on {order.date} via {order.paymentMethod}</div>
                </div>

                <div className="text-left sm:text-right">
                  <div className="text-xs text-slate-500">Total Amount</div>
                  <div className="text-xl font-extrabold text-blue-600 dark:text-blue-400">৳{order.totalAmount.toLocaleString()}</div>
                </div>
              </div>

              {/* Items List */}
              <div className="space-y-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Purchased Items & License Keys</h4>
                
                {order.licenseKeys.map((lk, idx) => (
                  <div key={idx} className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2">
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
  );
};

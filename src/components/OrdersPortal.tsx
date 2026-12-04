import React, { useState } from 'react';
import { Order } from '../types';
import {
  Package,
  Key,
  CheckCircle,
  Copy,
  ShieldCheck,
  ArrowRight,
  Clock,
  RefreshCw,
  XCircle,
  Eye,
  EyeOff,
  Receipt,
  Download
} from 'lucide-react';
import { formatOrderDateTime } from '../utils/dateTime';
import { OrderReceiptModal } from './OrderReceiptModal';
import { downloadReceiptImage } from '../utils/receiptGenerator';

interface OrdersPortalProps {
  orders: Order[];
  onShopMore: () => void;
}

export const OrdersPortal: React.FC<OrdersPortalProps> = ({ orders, onShopMore }) => {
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

  const renderStatus = (status: Order['status']) => {
    switch (status) {
      case 'Pending':
        return (
          <span className="text-xs font-bold text-amber-600 dark:text-amber-400 flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" />
            <span>Pending Admin Verification</span>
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
            <span>Payment Verification Failed</span>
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

  return (
    <div className="max-w-5xl mx-auto px-4 py-12 space-y-8">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <Key className="w-7 h-7 text-blue-600" />
            <span>My License Keys &amp; Orders</span>
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Track your order status (Processing / Delivered) and access admin-delivered keys or account credentials.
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
            When you purchase a digital product via secure auto checkout, your order status will show Processing and Admin will deliver your keys or account credentials right here.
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
            <div
              key={order.id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6"
            >
              {/* Order Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100 dark:border-slate-800">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="font-mono text-base font-bold text-slate-900 dark:text-white">
                      {order.id}
                    </span>
                    <span className="text-slate-300 dark:text-slate-700">·</span>
                    {renderStatus(order.status)}
                  </div>
                  <div className="text-xs text-slate-500 flex flex-wrap items-center gap-2">
                    <span>{formatOrderDateTime(order)}</span>
                    <span>·</span>
                    <span>{order.paymentMethod}</span>
                    {order.trxId && (
                      <>
                        <span>·</span>
                        <span className="font-mono font-semibold text-slate-700 dark:text-slate-300">
                          TrxID: {order.trxId}
                        </span>
                      </>
                    )}
                  </div>
                </div>

                <div className="flex flex-col sm:items-end gap-2">
                  <div className="text-left sm:text-right">
                    <div className="text-xs text-slate-500">Total Amount</div>
                    <div className="text-xl font-extrabold text-blue-600 dark:text-blue-400 tabular-nums">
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
                      className="px-3 py-1.5 rounded-lg bg-[#f26522] hover:bg-[#dc5516] text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors shadow-xs"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download Receipt</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Delivery Body */}
              {order.status === 'Completed' && order.licenseKeys && order.licenseKeys.length > 0 ? (
                <div className="space-y-4">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Delivered Keys &amp; Account Credentials
                  </h4>

                  {order.licenseKeys.map((lk, idx) => {
                    const pwdId = `${order.id}-${idx}`;
                    const isCreds =
                      lk.deliveryFormat === 'credentials' ||
                      Boolean(lk.accountEmail || lk.accountPassword);

                    return (
                      <div
                        key={idx}
                        className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3"
                      >
                        <div className="text-sm font-bold text-slate-900 dark:text-white flex items-center justify-between gap-2">
                          <span>{lk.productName}</span>
                          <span className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1 shrink-0">
                            <ShieldCheck className="w-4 h-4" /> Delivered
                          </span>
                        </div>

                        {isCreds ? (
                          <div className="space-y-2">
                            {lk.accountEmail && (
                              <div className="flex items-center gap-2">
                                <div className="flex-1 p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 font-mono text-xs text-slate-900 dark:text-slate-100 break-all">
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
                          <div className="text-xs text-slate-600 dark:text-slate-400 pt-1">
                            Note: {lk.note}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 space-y-2 text-xs">
                  <div className="font-bold text-slate-800 dark:text-slate-200">
                    Ordered Items ({order.items?.map((i) => `${i.product.name} × ${i.quantity}`).join(', ')})
                  </div>
                  <p className="text-slate-500 dark:text-slate-400">
                    {order.status === 'Rejected'
                      ? 'Your payment could not be verified. Please contact WhatsApp support (01307789447) with your payment receipt.'
                      : order.status === 'Processing'
                        ? 'Payment verified securely! Your order is Processing — Admin will deliver your license key or account credentials right here shortly.'
                        : 'Awaiting payment verification. Your generated key or account credentials will appear right here as soon as Admin sends them.'}
                  </p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <OrderReceiptModal order={receiptOrder} onClose={() => setReceiptOrder(null)} />
    </div>
  );
};

import React, { useState } from 'react';
import { Order } from '../types';
import {
  X,
  Download,
  Copy,
  Check,
  ShieldCheck,
  Clock,
  CheckCircle2,
  XCircle,
  RefreshCw,
  Receipt
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { formatOrderDateTime } from '../utils/dateTime';
import { buildReceiptSummaryText, downloadReceiptImage } from '../utils/receiptGenerator';

interface OrderReceiptModalProps {
  order: Order | null;
  onClose: () => void;
}

export const OrderReceiptModal: React.FC<OrderReceiptModalProps> = ({ order, onClose }) => {
  const [copied, setCopied] = useState(false);

  if (!order) return null;

  const handleCopySummary = () => {
    navigator.clipboard.writeText(buildReceiptSummaryText(order));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const renderStatusPill = (status: Order['status']) => {
    switch (status) {
      case 'Completed':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-xs font-bold">
            <CheckCircle2 className="w-3.5 h-3.5" />
            Verified &amp; Delivered
          </span>
        );
      case 'Processing':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 text-xs font-bold">
            <RefreshCw className="w-3.5 h-3.5" />
            Processing
          </span>
        );
      case 'Rejected':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-100 dark:bg-red-950/60 text-red-700 dark:text-red-300 text-xs font-bold">
            <XCircle className="w-3.5 h-3.5" />
            Rejected
          </span>
        );
      case 'Pending':
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 text-xs font-bold">
            <Clock className="w-3.5 h-3.5" />
            Pending Verification
          </span>
        );
    }
  };

  return (
    <div
      className="fixed inset-0 z-[60] bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`Payment Receipt for ${order.id}`}
    >
      <div
        className="w-full max-w-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl overflow-hidden my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Modal Bar */}
        <div className="px-6 py-4 bg-slate-950 text-white flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Receipt className="w-5 h-5 text-[#f26522]" />
            <div>
              <h2 className="text-sm sm:text-base font-extrabold">Official Cash Memo / Receipt</h2>
              <p className="text-[11px] text-slate-400 font-mono">{order.id}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors"
            aria-label="Close Receipt"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Visual Cash Memo Sheet */}
        <div className="p-5 sm:p-7 space-y-5 max-h-[75vh] overflow-y-auto">
          {/* Store Header */}
          <div className="rounded-2xl bg-gradient-to-r from-slate-900 via-slate-800 to-blue-950 text-white p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <BrandLogo size="lg" />
              <div>
                <div className="text-lg font-black tracking-tight">Net Zen Bd</div>
                <div className="text-xs text-blue-200">netzenubscription.shop · Verified Store</div>
                <div className="text-[11px] text-slate-300 font-mono mt-0.5">
                  bKash &amp; WhatsApp: 01307789447
                </div>
              </div>
            </div>

            <div className="text-left sm:text-right space-y-1">
              <span className="inline-block px-3 py-1 rounded-lg bg-[#f26522] text-white text-[10px] font-extrabold tracking-wider uppercase">
                Payment Memo
              </span>
              <div className="font-mono text-xs text-slate-200 font-bold">{order.id}</div>
            </div>
          </div>

          {/* Date & Status */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 rounded-2xl px-4 py-3 text-xs">
            <div className="text-slate-600 dark:text-slate-300">
              <span className="font-semibold">Date &amp; Time:</span>{' '}
              <span className="font-bold text-slate-900 dark:text-white">
                {formatOrderDateTime(order)}
              </span>
            </div>
            {renderStatusPill(order.status)}
          </div>

          {/* Customer Info & Payment History */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 space-y-2">
              <div className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Customer Information
              </div>
              <div className="space-y-1.5">
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">Name</span>
                  <span className="font-bold text-slate-900 dark:text-white text-right">
                    {order.customerName}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">User ID</span>
                  <span className="font-mono text-[11px] font-semibold text-slate-800 dark:text-slate-200 truncate max-w-[165px]">
                    {order.userId || 'Guest'}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">Phone</span>
                  <span className="font-mono font-semibold text-slate-900 dark:text-white">
                    {order.customerPhone || 'N/A'}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">Email</span>
                  <span className="font-semibold text-slate-900 dark:text-white truncate max-w-[175px]">
                    {order.customerEmail || 'N/A'}
                  </span>
                </div>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-pink-50/70 dark:bg-pink-950/20 border border-pink-200/80 dark:border-pink-900/50 space-y-2">
              <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#E2136E] dark:text-pink-400">
                Payment History
              </div>
              <div className="space-y-1.5">
                <div className="flex justify-between gap-2">
                  <span className="text-slate-600 dark:text-slate-400">Method</span>
                  <span className="font-bold text-slate-900 dark:text-white">
                    {order.paymentMethod}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-600 dark:text-slate-400">Merchant No.</span>
                  <span className="font-mono font-semibold text-slate-900 dark:text-white">
                    {order.paymentNumber || '01307789447'}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-600 dark:text-slate-400">Sender No.</span>
                  <span className="font-mono font-semibold text-slate-900 dark:text-white">
                    {order.senderPhone || order.customerPhone || 'N/A'}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-600 dark:text-slate-400">TrxID</span>
                  <span className="font-mono font-extrabold text-[#E2136E] dark:text-pink-400">
                    {order.trxId || 'N/A'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Itemized Product Table */}
          <div className="border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
            <div className="bg-slate-900 text-white px-4 py-2.5 text-[11px] font-bold uppercase tracking-wider grid grid-cols-12 gap-2">
              <div className="col-span-6">Product Name</div>
              <div className="col-span-2 text-center">Qty</div>
              <div className="col-span-2 text-right">Price</div>
              <div className="col-span-2 text-right">Total</div>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-slate-800 bg-white dark:bg-slate-900 text-xs">
              {(order.items || []).map((item, idx) => (
                <div key={idx} className="px-4 py-3 grid grid-cols-12 gap-2 items-center">
                  <div className="col-span-6 font-bold text-slate-900 dark:text-white">
                    {item.product.name}
                    <div className="text-[10px] font-normal text-slate-500">
                      {item.product.warranty || item.product.deliveryType}
                    </div>
                  </div>
                  <div className="col-span-2 text-center font-semibold text-slate-700 dark:text-slate-300 tabular-nums">
                    {item.quantity}
                  </div>
                  <div className="col-span-2 text-right text-slate-600 dark:text-slate-400 tabular-nums">
                    ৳{item.product.price.toLocaleString()}
                  </div>
                  <div className="col-span-2 text-right font-extrabold text-slate-900 dark:text-white tabular-nums">
                    ৳{(item.product.price * item.quantity).toLocaleString()}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Total & Verified Badge */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
            <div className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/60 text-xs font-bold text-emerald-700 dark:text-emerald-300">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>Net Zen Bd · Verified Authentic Cash Memo</span>
            </div>

            <div className="bg-slate-900 text-white px-5 py-3 rounded-2xl flex items-center justify-between sm:justify-end gap-4">
              <span className="text-xs font-semibold text-slate-400">Total Paid</span>
              <span className="text-xl font-black text-[#f26522] tabular-nums">
                ৳{order.totalAmount.toLocaleString()}
              </span>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 bg-slate-50 dark:bg-slate-950/60 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-end gap-3">
          <button
            type="button"
            onClick={handleCopySummary}
            className="px-4 py-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold hover:border-slate-400 inline-flex items-center gap-2 transition-colors"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? 'Copied Memo!' : 'Copy Details'}</span>
          </button>

          <button
            type="button"
            onClick={() => downloadReceiptImage(order)}
            className="px-5 py-2.5 rounded-xl bg-[#f26522] hover:bg-[#dc5516] text-white text-xs font-bold shadow-md inline-flex items-center gap-2 transition-colors"
          >
            <Download className="w-4 h-4" />
            <span>Download Memo (PNG)</span>
          </button>
        </div>
      </div>
    </div>
  );
};

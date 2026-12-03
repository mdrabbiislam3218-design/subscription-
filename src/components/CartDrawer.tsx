import React, { useEffect, useState } from 'react';
import { CartItem, Order } from '../types';
import {
  X,
  Trash2,
  ShoppingBag,
  ShieldCheck,
  ArrowRight,
  Copy,
  Check,
  Clock,
  Lock,
  Smartphone,
  LogIn,
  AlertCircle,
  CheckCircle2,
  Download,
  Receipt
} from 'lucide-react';
import { formatDhakaDateTime } from '../utils/dateTime';
import { OrderReceiptModal } from './OrderReceiptModal';
import { downloadReceiptImage } from '../utils/receiptGenerator';

export const BKASH_PERSONAL_NUMBER = '01307789447';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  onUpdateQuantity: (productId: string, delta: number) => void;
  onRemoveItem: (productId: string) => void;
  onCheckoutComplete: (order: Order) => Promise<void> | void;
  user: any;
  authError?: string | null;
  onLogin: () => Promise<void> | void;
  onGoToAccount: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  cartItems,
  onUpdateQuantity,
  onRemoveItem,
  onCheckoutComplete,
  user,
  authError,
  onLogin,
  onGoToAccount
}) => {
  const [step, setStep] = useState<'cart' | 'gateway' | 'success'>('cart');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [senderPhone, setSenderPhone] = useState('');
  const [trxId, setTrxId] = useState('');
  const [copiedNumber, setCopiedNumber] = useState(false);
  const [copiedAmount, setCopiedAmount] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [createdOrder, setCreatedOrder] = useState<Order | null>(null);
  const [receiptOpen, setReceiptOpen] = useState(false);

  useEffect(() => {
    if (user) {
      setName((prev) => prev || user.displayName || '');
      setEmail((prev) => prev || user.email || '');
    }
  }, [user]);

  useEffect(() => {
    if (isOpen && cartItems.length > 0 && step === 'success') {
      setStep('cart');
    }
  }, [isOpen, cartItems.length]);

  if (!isOpen) return null;

  const subtotal = cartItems.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
  const total = subtotal;

  const handleCopyNumber = () => {
    navigator.clipboard.writeText(BKASH_PERSONAL_NUMBER);
    setCopiedNumber(true);
    setTimeout(() => setCopiedNumber(false), 2000);
  };

  const handleCopyAmount = () => {
    navigator.clipboard.writeText(String(total));
    setCopiedAmount(true);
    setTimeout(() => setCopiedAmount(false), 2000);
  };

  const handleCloseDrawer = () => {
    if (step === 'success') {
      setStep('cart');
      setCreatedOrder(null);
    }
    setFormError(null);
    onClose();
  };

  const handleSubmitPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!user) {
      setFormError('Please sign in with Google first so Admin can deliver your product key or credentials directly to your account.');
      return;
    }

    const cleanName = name.trim().slice(0, 128);
    const cleanPhone = phone.trim().slice(0, 32);
    const cleanEmail = email.trim().slice(0, 256);
    const cleanSender = (senderPhone.trim() || cleanPhone).slice(0, 32);
    const cleanTrx = trxId.trim().toUpperCase().slice(0, 32);

    if (!cleanName || !cleanPhone || !cleanEmail) {
      setFormError('Please fill in your full name, contact phone, and email address.');
      return;
    }

    if (cleanTrx.length < 6) {
      setFormError('Please enter a valid bKash Transaction ID (TrxID), at least 6 characters.');
      return;
    }

    setSubmitting(true);
    try {
      const now = new Date();
      const nowIso = now.toISOString();
      const uniqueOrderId =
        'ORD-' + Date.now().toString().slice(-6) + Math.floor(10 + Math.random() * 90);
      const newOrder: Order = {
        id: uniqueOrderId,
        userId: user.uid,
        date: formatDhakaDateTime(now),
        createdAt: nowIso,
        items: cartItems.map((ci) => ({
          product: ci.product,
          quantity: ci.quantity
        })),
        totalAmount: total,
        paymentMethod: 'bKash Personal',
        paymentNumber: BKASH_PERSONAL_NUMBER,
        senderPhone: cleanSender,
        trxId: cleanTrx,
        status: 'Pending',
        customerName: cleanName,
        customerPhone: cleanPhone,
        customerEmail: cleanEmail,
        licenseKeys: []
      };

      await onCheckoutComplete(newOrder);
      setCreatedOrder(newOrder);
      setTrxId('');
      setSenderPhone('');
      setStep('success');
    } catch (err) {
      console.error('Order submission error:', err);
      const rawMsg = err instanceof Error ? err.message : '';
      let parsedError = rawMsg;
      try {
        const parsed = JSON.parse(rawMsg) as { error?: string };
        if (parsed?.error) parsedError = parsed.error;
      } catch {
        // Not JSON
      }
      const lower = parsedError.toLowerCase();
      if (lower.includes('permission') || lower.includes('permission_denied')) {
        setFormError(
          `Order could not be saved to Firestore (${parsedError}). Please publish firestore.rules in Firebase Console or contact WhatsApp 01307789447.`
        );
      } else {
        setFormError(
          parsedError
            ? `Failed to submit order: ${parsedError}`
            : 'Failed to submit payment. Please check your connection and try again.'
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex justify-end">
      <div
        className={`bg-white dark:bg-slate-900 w-full ${
          step === 'gateway' ? 'max-w-lg' : 'max-w-md'
        } h-full flex flex-col shadow-2xl transition-all duration-200`}
      >
        {/* Top Header */}
        {step === 'gateway' ? (
          <div className="bg-gradient-to-r from-[#E2136E] via-[#D11064] to-[#B00B52] text-white px-6 py-5 shrink-0 shadow-md">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                {/* Official-inspired bKash geometric mark */}
                <div className="w-11 h-11 rounded-2xl bg-white flex items-center justify-center shadow-sm shrink-0">
                  <svg viewBox="0 0 40 40" className="w-7 h-7" aria-hidden="true">
                    <path d="M21.5 6L12 18.5l8.8 3.2L21.5 6z" fill="#E2136E" />
                    <path d="M22.2 7.2l6.8 11-7.5 3.3.7-14.3z" fill="#C40D5C" />
                    <path d="M12 19.8l9.2 3.4-5.2 10.5L12 19.8z" fill="#9E0A49" />
                    <path d="M21.8 23.2l7.8-3.4-6.4 13.5-1.4-10.1z" fill="#E2136E" />
                  </svg>
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-lg font-extrabold tracking-tight">bKash Payment</span>
                    <span className="text-[11px] font-semibold bg-white/20 px-2 py-0.5 rounded">
                      Personal
                    </span>
                  </div>
                  <p className="text-xs text-pink-100">Net Zen Bd · Verified Manual Checkout</p>
                </div>
              </div>

              <button
                onClick={handleCloseDrawer}
                className="p-2 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors"
                aria-label="Close Payment Gateway"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Merchant Amount Strip */}
            <div className="mt-4 pt-3.5 border-t border-white/20 flex items-center justify-between">
              <div className="text-xs text-pink-100">
                <div>Payable Amount ({cartItems.reduce((a, b) => a + b.quantity, 0)} items)</div>
                <div className="text-[11px] opacity-90">Send Money to bKash Personal</div>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-2xl font-extrabold tabular-nums tracking-tight">
                  ৳{total.toLocaleString()}
                </span>
                <button
                  type="button"
                  onClick={handleCopyAmount}
                  className="text-[11px] font-semibold bg-white/20 hover:bg-white/30 px-2.5 py-1 rounded-lg transition-colors"
                >
                  {copiedAmount ? 'Copied' : 'Copy'}
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2.5">
              <ShoppingBag className="w-5 h-5 text-[#E2136E]" />
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                {step === 'cart' && `Shopping Cart (${cartItems.length})`}
                {step === 'success' && 'Payment Submitted'}
              </h2>
            </div>
            <button
              onClick={handleCloseDrawer}
              className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500"
              aria-label="Close Drawer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        )}

        {/* Body Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {step === 'cart' && (
            <>
              {cartItems.length === 0 ? (
                <div className="text-center py-16 space-y-4">
                  <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto text-slate-400">
                    <ShoppingBag className="w-8 h-8" />
                  </div>
                  <h3 className="text-base font-bold text-slate-800 dark:text-slate-200">
                    Your cart is empty
                  </h3>
                  <p className="text-xs text-slate-500">
                    Explore our digital software licenses and subscriptions to get started.
                  </p>
                  <button
                    onClick={handleCloseDrawer}
                    className="bg-[#E2136E] hover:bg-[#C40E5D] text-white text-xs font-semibold px-6 py-2.5 rounded-xl shadow"
                  >
                    Start Shopping
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {cartItems.map((item) => (
                    <div
                      key={item.product.id}
                      className="flex gap-4 p-3.5 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-200 dark:border-slate-800"
                    >
                      <img
                        src={item.product.image}
                        alt={item.product.name}
                        className="w-16 h-16 object-cover rounded-xl shrink-0"
                        referrerPolicy="no-referrer"
                      />
                      <div className="flex-1 min-w-0">
                        <h4 className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                          {item.product.name}
                        </h4>
                        <div className="text-xs text-[#E2136E] dark:text-pink-400 font-bold mt-1 tabular-nums">
                          ৳{item.product.price.toLocaleString()}
                        </div>

                        <div className="flex items-center justify-between mt-2">
                          <div className="flex items-center border border-slate-300 dark:border-slate-700 rounded-lg overflow-hidden bg-white dark:bg-slate-900">
                            <button
                              onClick={() => onUpdateQuantity(item.product.id, -1)}
                              className="px-2.5 py-0.5 text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-800"
                            >
                              -
                            </button>
                            <span className="px-2.5 py-0.5 text-xs font-bold tabular-nums">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() => onUpdateQuantity(item.product.id, 1)}
                              className="px-2.5 py-0.5 text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-800"
                            >
                              +
                            </button>
                          </div>

                          <button
                            onClick={() => onRemoveItem(item.product.id)}
                            className="text-red-500 hover:text-red-600 p-1"
                            aria-label="Remove item"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          {step === 'gateway' && (
            <form onSubmit={handleSubmitPayment} id="bkash-gateway-form" className="space-y-5">
              {!user && (
                <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 space-y-3">
                  <div className="flex items-start gap-2.5">
                    <AlertCircle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                    <div className="text-xs text-amber-900 dark:text-amber-200 space-y-1">
                      <div className="font-bold">Sign In Required for Order Delivery</div>
                      <p>
                        Sign in with Google so our Admin can send your License Key or Account Email &amp; Password directly to your Account dashboard.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={signingIn}
                    onClick={async () => {
                      setSigningIn(true);
                      try {
                        await onLogin();
                      } finally {
                        setSigningIn(false);
                      }
                    }}
                    className="w-full bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-semibold py-2.5 px-4 rounded-xl text-xs flex items-center justify-center gap-2 hover:opacity-90 disabled:opacity-60 transition-opacity"
                  >
                    <LogIn className="w-4 h-4" />
                    <span>{signingIn ? 'Opening Google Sign-In...' : 'Sign In with Google Now'}</span>
                  </button>
                  {authError && (
                    <div className="text-[11px] font-medium text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 rounded-lg px-3 py-2">
                      {authError}
                    </div>
                  )}
                </div>
              )}

              {/* Premium bKash Send Money Card */}
              <div className="rounded-2xl border-2 border-[#E2136E]/25 bg-gradient-to-b from-pink-50/80 to-white dark:from-[#E2136E]/10 dark:to-slate-900 p-5 space-y-4 shadow-sm">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#E2136E] dark:text-pink-400">
                    <Smartphone className="w-4 h-4" />
                    <span>bKash Personal Number (Send Money)</span>
                  </div>
                  <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    সেন্ড মানি করুন
                  </span>
                </div>

                {/* Big Copyable Number Box */}
                <div className="flex items-center justify-between gap-3 bg-white dark:bg-slate-950 border border-pink-200 dark:border-pink-900/50 rounded-xl px-4 py-3 shadow-xs">
                  <div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                      bKash Personal
                    </div>
                    <div className="text-xl sm:text-2xl font-extrabold font-mono tracking-wider text-slate-900 dark:text-white tabular-nums select-all">
                      {BKASH_PERSONAL_NUMBER}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyNumber}
                    className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shrink-0 shadow-xs ${
                      copiedNumber
                        ? 'bg-emerald-600 text-white'
                        : 'bg-[#E2136E] hover:bg-[#C40E5D] text-white'
                    }`}
                  >
                    {copiedNumber ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    <span>{copiedNumber ? 'Copied!' : 'Copy'}</span>
                  </button>
                </div>

                {/* 3-Step Send Money Guide */}
                <div className="space-y-2 text-xs text-slate-700 dark:text-slate-300 pt-1">
                  <div className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-[#E2136E]/15 text-[#E2136E] dark:text-pink-400 font-bold text-[11px] flex items-center justify-center shrink-0">
                      1
                    </span>
                    <span>
                      Open <strong>bKash App</strong> (or dial <code className="font-mono font-bold">*247#</code>) and tap <strong>Send Money (সেন্ড মানি)</strong>.
                    </span>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-[#E2136E]/15 text-[#E2136E] dark:text-pink-400 font-bold text-[11px] flex items-center justify-center shrink-0">
                      2
                    </span>
                    <span>
                      Copy &amp; enter <strong>{BKASH_PERSONAL_NUMBER}</strong> and send exact{' '}
                      <strong className="text-[#E2136E] dark:text-pink-400 tabular-nums">
                        ৳{total.toLocaleString()}
                      </strong>.
                    </span>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-[#E2136E]/15 text-[#E2136E] dark:text-pink-400 font-bold text-[11px] flex items-center justify-center shrink-0">
                      3
                    </span>
                    <span>
                      Add your <strong>Transaction ID (TrxID)</strong> below and click <strong>Confirm Payment</strong>.
                    </span>
                  </div>
                </div>
              </div>

              {/* Transaction Verification Fields */}
              <div className="space-y-3.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Your bKash Number
                    </label>
                    <input
                      type="tel"
                      required
                      maxLength={32}
                      value={senderPhone}
                      onChange={(e) => setSenderPhone(e.target.value)}
                      className="w-full bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 focus:border-[#E2136E] outline-none font-mono"
                      placeholder="01XXXXXXXXX"
                    />
                  </div>

                  <div className="space-y-1">
                    <label
                      htmlFor="bkash-tran-id"
                      className="text-xs font-semibold text-slate-700 dark:text-slate-300"
                    >
                      bKash Transaction ID (TranID / TrxID) *
                    </label>
                    <input
                      id="bkash-tran-id"
                      type="text"
                      required
                      maxLength={32}
                      value={trxId}
                      onChange={(e) => setTrxId(e.target.value.replace(/\s+/g, '').toUpperCase())}
                      className="w-full bg-pink-50/70 dark:bg-slate-800 text-slate-900 dark:text-white px-3.5 py-2.5 text-sm rounded-xl border-2 border-[#E2136E]/40 focus:border-[#E2136E] outline-none uppercase font-mono font-bold tracking-wider"
                      placeholder="e.g. BH82K9M4LP"
                    />
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Paste the TranID from your bKash Send Money receipt to link payment to this order.
                    </p>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-3">
                  <div className="text-xs font-bold text-slate-500 dark:text-slate-400">
                    Delivery Contact Details
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                        Full Name
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={128}
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-3.5 py-2.5 text-sm rounded-xl border border-transparent focus:border-[#E2136E] outline-none"
                        placeholder="Your full name"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                        WhatsApp Number
                      </label>
                      <input
                        type="tel"
                        required
                        maxLength={32}
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-3.5 py-2.5 text-sm rounded-xl border border-transparent focus:border-[#E2136E] outline-none"
                        placeholder="017XXXXXXXX"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Account Email
                    </label>
                    <input
                      type="email"
                      required
                      maxLength={256}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-3.5 py-2.5 text-sm rounded-xl border border-transparent focus:border-[#E2136E] outline-none"
                      placeholder="you@gmail.com"
                    />
                  </div>
                </div>
              </div>

              {formError && (
                <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-xs text-red-700 dark:text-red-300 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{formError}</span>
                </div>
              )}
            </form>
          )}

          {step === 'success' && createdOrder && (
            <div className="space-y-6 text-center py-4">
              <div className="w-16 h-16 bg-pink-50 dark:bg-pink-950/50 text-[#E2136E] dark:text-pink-400 rounded-full flex items-center justify-center mx-auto border border-pink-200 dark:border-pink-800">
                <Clock className="w-8 h-8" />
              </div>

              <div className="space-y-1.5">
                <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">
                  Order Sent to Admin!
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 max-w-xs mx-auto leading-relaxed">
                  Your bKash TrxID has been submitted. Once Admin verifies your payment, your License Key or Account Credentials will appear in your Account.
                </p>
              </div>

              <div className="bg-slate-50 dark:bg-slate-800/60 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 text-left space-y-2.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Order ID</span>
                  <span className="font-mono font-bold text-slate-900 dark:text-white">{createdOrder.id}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Payment Method</span>
                  <span className="font-semibold text-[#E2136E] dark:text-pink-400">
                    bKash Personal ({BKASH_PERSONAL_NUMBER})
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Transaction ID</span>
                  <span className="font-mono font-bold text-slate-900 dark:text-white">{createdOrder.trxId}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Total Amount</span>
                  <span className="font-bold text-slate-900 dark:text-white tabular-nums">
                    ৳{createdOrder.totalAmount.toLocaleString()}
                  </span>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-slate-200 dark:border-slate-700">
                  <span className="text-slate-500">Delivery Status</span>
                  <span className="font-bold text-amber-600 dark:text-amber-400 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" /> Pending Verification
                  </span>
                </div>
              </div>

              <div className="space-y-2.5">
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setReceiptOpen(true)}
                    className="bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 dark:hover:bg-slate-700 text-white font-semibold py-3 rounded-xl text-xs flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <Receipt className="w-4 h-4 text-[#f26522]" />
                    <span>View Cash Memo</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => downloadReceiptImage(createdOrder)}
                    className="bg-[#f26522] hover:bg-[#dc5516] text-white font-bold py-3 rounded-xl text-xs shadow-md flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download Receipt</span>
                  </button>
                </div>
                <button
                  onClick={() => {
                    setStep('cart');
                    onClose();
                    onGoToAccount();
                  }}
                  className="w-full bg-[#E2136E] hover:bg-[#C40E5D] text-white font-semibold py-3.5 rounded-xl text-sm shadow-lg shadow-pink-500/20 flex items-center justify-center gap-2 transition-colors"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Track Order &amp; View Keys in Account</span>
                </button>
                <button
                  onClick={handleCloseDrawer}
                  className="w-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold py-3 rounded-xl text-xs transition-colors"
                >
                  Back to Storefront
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer Summary / Actions */}
        {step !== 'success' && cartItems.length > 0 && (
          <div className="p-6 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 space-y-4 shrink-0">
            {step === 'cart' && (
              <div className="space-y-2">
                <div className="flex justify-between text-sm text-slate-600 dark:text-slate-400">
                  <span>Subtotal</span>
                  <span className="tabular-nums">৳{subtotal.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-base font-bold text-slate-900 dark:text-white">
                  <span>Total Payable</span>
                  <span className="text-[#E2136E] dark:text-pink-400 tabular-nums">
                    ৳{total.toLocaleString()}
                  </span>
                </div>
              </div>
            )}

            {step === 'cart' ? (
              <button
                onClick={() => setStep('gateway')}
                className="w-full bg-gradient-to-r from-[#E2136E] to-[#C40E5D] hover:opacity-95 text-white font-bold py-3.5 rounded-xl text-sm transition-all shadow-lg shadow-pink-500/25 flex items-center justify-center gap-2"
              >
                <span>Pay with bKash</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <div className="space-y-2.5">
                <div className="flex gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setFormError(null);
                      setStep('cart');
                    }}
                    className="w-1/3 bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold py-3.5 rounded-xl text-xs hover:bg-slate-300 dark:hover:bg-slate-700 transition-colors"
                  >
                    Back
                  </button>
                  {!user ? (
                    <button
                      type="button"
                      disabled={signingIn}
                      onClick={async () => {
                        setSigningIn(true);
                        try {
                          await onLogin();
                        } finally {
                          setSigningIn(false);
                        }
                      }}
                      className="w-2/3 bg-slate-900 dark:bg-blue-600 hover:opacity-95 disabled:opacity-60 text-white font-bold py-3.5 rounded-xl text-sm shadow-lg transition-all flex items-center justify-center gap-2"
                    >
                      <LogIn className="w-4 h-4" />
                      <span>{signingIn ? 'Signing In...' : 'Sign In First to Confirm'}</span>
                    </button>
                  ) : (
                    <button
                      type="submit"
                      form="bkash-gateway-form"
                      disabled={submitting}
                      className="w-2/3 bg-gradient-to-r from-[#E2136E] to-[#C40E5D] hover:opacity-95 disabled:opacity-60 text-white font-bold py-3.5 rounded-xl text-sm shadow-lg shadow-pink-500/25 transition-all flex items-center justify-center gap-2"
                    >
                      <Lock className="w-4 h-4" />
                      <span>
                        {submitting
                          ? 'Submitting Payment...'
                          : `Confirm Payment · ৳${total.toLocaleString()}`}
                      </span>
                    </button>
                  )}
                </div>
                <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-500">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#E2136E]" />
                  <span>Secured Manual Verification · Net Zen Bd</span>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <OrderReceiptModal
        order={receiptOpen ? createdOrder : null}
        onClose={() => setReceiptOpen(false)}
      />
    </div>
  );
};

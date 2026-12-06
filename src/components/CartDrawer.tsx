import React, { useEffect, useState } from 'react';
import { CartItem, Order } from '../types';
import {
  X,
  Trash2,
  ShoppingBag,
  ShieldCheck,
  ArrowRight,
  Lock,
  LogIn,
  AlertCircle,
  CheckCircle2,
  Download,
  Receipt,
  CreditCard,
  Zap
} from 'lucide-react';
import { formatDhakaDateTime } from '../utils/dateTime';
import { OrderReceiptModal } from './OrderReceiptModal';
import { downloadReceiptImage } from '../utils/receiptGenerator';
import {
  createEmonPayCheckout,
  savePendingCheckout
} from '../utils/emonpay';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  onUpdateQuantity: (productId: string, delta: number) => void;
  onRemoveItem: (productId: string) => void;
  user: any;
  authError?: string | null;
  onLogin: () => Promise<void> | void;
  onGoToAccount: () => void;
  completedOrder?: Order | null;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  cartItems,
  onUpdateQuantity,
  onRemoveItem,
  user,
  authError,
  onLogin,
  onGoToAccount,
  completedOrder
}) => {
  const [step, setStep] = useState<'cart' | 'gateway' | 'success'>('cart');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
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
  }, [isOpen, cartItems.length, step]);

  if (!isOpen) return null;

  const subtotal = cartItems.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
  const total = subtotal;

  const handleCloseDrawer = () => {
    if (step === 'success') {
      setStep('cart');
    }
    setFormError(null);
    onClose();
  };

  const handleEmonPayCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!user) {
      setFormError(
        'Please sign in with Google first so Admin can deliver your License Key or Credentials directly to your account.'
      );
      return;
    }

    const cleanName = name.trim().slice(0, 128);
    const cleanPhone = phone.trim().slice(0, 32);
    const cleanEmail = email.trim().slice(0, 256);

    if (!cleanName || !cleanPhone || !cleanEmail) {
      setFormError('Please fill in your full name, WhatsApp number, and email address.');
      return;
    }

    if (total <= 0 || cartItems.length === 0) {
      setFormError('Your cart is empty.');
      return;
    }

    setSubmitting(true);
    try {
      const now = new Date();
      const uniqueOrderId =
        'ORD-' + Date.now().toString().slice(-6) + Math.floor(10 + Math.random() * 90);

      savePendingCheckout({
        orderId: uniqueOrderId,
        userId: user.uid,
        date: formatDhakaDateTime(now),
        createdAt: now.toISOString(),
        items: cartItems.map((ci) => ({
          product: ci.product,
          quantity: ci.quantity
        })),
        totalAmount: total,
        customerName: cleanName,
        customerPhone: cleanPhone,
        customerEmail: cleanEmail
      });

      const { payment_url } = await createEmonPayCheckout({
        fullname: cleanName,
        email: cleanEmail,
        amount: total,
        orderId: uniqueOrderId,
        customerPhone: cleanPhone,
        userId: user.uid
      });

      const newWin = window.open(payment_url, '_blank');
      if (!newWin) {
        window.location.href = payment_url;
      }
    } catch (err: any) {
      setFormError(
        err?.message ||
          'Could not initiate EmonPay checkout right now. Please try again or contact WhatsApp support (01307789447).'
      );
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
          <div className="bg-gradient-to-r from-[#0f172a] via-[#1e293b] to-[#f26522] text-white px-6 py-5 shrink-0 shadow-md">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-white/15 border border-white/20 flex items-center justify-center shadow-sm shrink-0">
                  <CreditCard className="w-6 h-6 text-white" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-lg font-extrabold tracking-tight">Secure Checkout</span>
                    <span className="text-[11px] font-semibold bg-emerald-500/25 text-emerald-200 border border-emerald-400/30 px-2 py-0.5 rounded">
                      Instant Auto
                    </span>
                  </div>
                  <p className="text-xs text-slate-200">
                    bKash · Nagad · Rocket · Upay · Cards
                  </p>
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

            <div className="mt-4 pt-3.5 border-t border-white/20 flex items-center justify-between">
              <div className="text-xs text-slate-200">
                <div>Payable Amount ({cartItems.reduce((a, b) => a + b.quantity, 0)} items)</div>
                <div className="text-[11px] opacity-90">Instant Automated Payment Verification</div>
              </div>
              <span className="text-2xl font-extrabold tabular-nums tracking-tight">
                ৳{total.toLocaleString()}
              </span>
            </div>
          </div>
        ) : (
          <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2.5">
              <ShoppingBag className="w-5 h-5 text-[#f26522]" />
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                {step === 'cart' && `Shopping Cart (${cartItems.length})`}
                {step === 'success' && 'Payment Verified'}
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
                    className="bg-[#f26522] hover:bg-[#dc5516] text-white text-xs font-semibold px-6 py-2.5 rounded-xl shadow"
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
                        <div className="text-xs text-[#f26522] font-bold mt-1 tabular-nums">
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
            <form
              onSubmit={handleEmonPayCheckout}
              id="emonpay-gateway-form"
              className="space-y-5"
            >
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

              {/* RupantorPay Gateway Info Card */}
              <div className="rounded-2xl border border-orange-200 dark:border-orange-900/40 bg-gradient-to-b from-orange-50/80 to-white dark:from-orange-950/20 dark:to-slate-900 p-5 space-y-3.5 shadow-sm">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#f26522]">
                    <Zap className="w-4 h-4" />
                    <span>Secure Automated Checkout</span>
                  </div>
                  <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                    অটো ভেরিফিকেশন
                  </span>
                </div>

                <div className="flex flex-wrap gap-1.5 text-[11px] font-bold">
                  {['bKash', 'Nagad', 'Rocket', 'Upay', 'Visa / MasterCard'].map((method) => (
                    <span
                      key={method}
                      className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200"
                    >
                      {method}
                    </span>
                  ))}
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  <strong>Pay Now</strong> বাটনে ক্লিক করলে আপনাকে নিরাপদ পেমেন্ট পেজে নিয়ে যাওয়া হবে। পেমেন্ট সম্পন্ন করার সাথে সাথে অটোমেটিক আপনার অর্ডার ও ক্যাশ মেমো তৈরি হয়ে যাবে।
                </p>
              </div>

              {/* Delivery Contact Details */}
              <div className="space-y-3">
                <div className="text-xs font-bold text-slate-500 dark:text-slate-400">
                  Delivery Contact Details
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={128}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-3.5 py-2.5 text-sm rounded-xl border border-transparent focus:border-[#f26522] outline-none"
                      placeholder="Your full name"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      WhatsApp Number *
                    </label>
                    <input
                      type="tel"
                      required
                      maxLength={32}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-3.5 py-2.5 text-sm rounded-xl border border-transparent focus:border-[#f26522] outline-none"
                      placeholder="017XXXXXXXX"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Account Email *
                  </label>
                  <input
                    type="email"
                    required
                    maxLength={256}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-3.5 py-2.5 text-sm rounded-xl border border-transparent focus:border-[#f26522] outline-none"
                    placeholder="you@gmail.com"
                  />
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

          {step === 'success' && completedOrder && (
            <div className="space-y-6 text-center py-4">
              <div className="w-16 h-16 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 rounded-full flex items-center justify-center mx-auto border border-emerald-200 dark:border-emerald-800">
                <CheckCircle2 className="w-8 h-8" />
              </div>

              <div className="space-y-1.5">
                <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">
                  Payment Verified &amp; Order Placed!
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 max-w-xs mx-auto leading-relaxed">
                  Your payment is verified. Admin will deliver your License Key or Account Credentials to your Account shortly.
                </p>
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
                    onClick={() => downloadReceiptImage(completedOrder)}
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
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3.5 rounded-xl text-sm shadow-lg flex items-center justify-center gap-2 transition-colors"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Track Order &amp; View Keys in Account</span>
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
                  <span className="text-[#f26522] tabular-nums">
                    ৳{total.toLocaleString()}
                  </span>
                </div>
              </div>
            )}

            {step === 'cart' ? (
              <button
                onClick={() => setStep('gateway')}
                className="w-full bg-gradient-to-r from-[#f26522] to-[#e04f0f] hover:opacity-95 text-white font-bold py-3.5 rounded-xl text-sm transition-all shadow-lg shadow-orange-500/25 flex items-center justify-center gap-2"
              >
                <span>Pay Now with Secure Gateway</span>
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
                      <span>{signingIn ? 'Signing In...' : 'Sign In First to Pay'}</span>
                    </button>
                  ) : (
                    <button
                      type="submit"
                      form="emonpay-gateway-form"
                      disabled={submitting}
                      className="w-2/3 bg-gradient-to-r from-[#f26522] to-[#e04f0f] hover:opacity-95 disabled:opacity-60 text-white font-bold py-3.5 rounded-xl text-sm shadow-lg shadow-orange-500/25 transition-all flex items-center justify-center gap-2"
                    >
                      <Lock className="w-4 h-4" />
                      <span>
                        {submitting
                          ? 'Redirecting to Secure Payment...'
                          : `Pay Now · ৳${total.toLocaleString()}`}
                      </span>
                    </button>
                  )}
                </div>
                <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-500">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Secured by Automated Digital Gateway · Net Zen Bd</span>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <OrderReceiptModal
        order={receiptOpen ? completedOrder || null : null}
        onClose={() => setReceiptOpen(false)}
      />
    </div>
  );
};

import React, { useState } from 'react';
import { CartItem, Order, Product } from '../types';
import { X, Trash2, ShoppingBag, ShieldCheck, Zap, ArrowRight, CheckCircle2 } from 'lucide-react';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  onUpdateQuantity: (productId: string, delta: number) => void;
  onRemoveItem: (productId: string) => void;
  onCheckoutComplete: (order: Order) => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  cartItems,
  onUpdateQuantity,
  onRemoveItem,
  onCheckoutComplete
}) => {
  const [step, setStep] = useState<'cart' | 'checkout' | 'success'>('cart');
  const [name, setName] = useState('Naimul Islam Rabbi');
  const [phone, setPhone] = useState('01712345678');
  const [email, setEmail] = useState('rabbi@gmail.com');
  const [paymentMethod, setPaymentMethod] = useState('bKash');
  const [trxId, setTrxId] = useState('');
  const [createdOrder, setCreatedOrder] = useState<Order | null>(null);

  if (!isOpen) return null;

  const subtotal = cartItems.reduce((acc, item) => acc + (item.product.price * item.quantity), 0);
  const discount = 0;
  const total = subtotal - discount;

  const handleProcessOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !phone) {
      alert('Please enter your name and phone number.');
      return;
    }

    // Generate simulated license keys for each item
    const licenseKeys = cartItems.map((item) => {
      const randomKey = Math.random().toString(36).substring(2, 10).toUpperCase() + '-' +
                        Math.random().toString(36).substring(2, 10).toUpperCase() + '-' +
                        Math.random().toString(36).substring(2, 6).toUpperCase();
      return {
        productName: item.product.name,
        key: item.product.category === 'AI Subscriptions' || item.product.category === 'Streaming & Social'
          ? `Email: ${email} | Password: SubStoreBD#${Math.floor(1000 + Math.random() * 9000)}`
          : `WINKEY-${randomKey}`
      };
    });

    const newOrder: Order = {
      id: 'ORD-' + Math.floor(100000 + Math.random() * 900000),
      date: new Date().toLocaleString(),
      items: [...cartItems],
      totalAmount: total,
      paymentMethod,
      status: 'Completed',
      customerName: name,
      customerPhone: phone,
      customerEmail: email,
      licenseKeys
    };

    setCreatedOrder(newOrder);
    onCheckoutComplete(newOrder);
    setStep('success');
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex justify-end">
      <div className="bg-white dark:bg-slate-900 w-full max-w-md h-full flex flex-col shadow-2xl animate-in slide-in-from-right duration-300">
        
        {/* Header */}
        <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-blue-600" />
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              {step === 'cart' && `Shopping Cart (${cartItems.length})`}
              {step === 'checkout' && 'Secure Checkout'}
              {step === 'success' && 'Order Successful!'}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          
          {step === 'cart' && (
            <>
              {cartItems.length === 0 ? (
                <div className="text-center py-16 space-y-4">
                  <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto text-slate-400">
                    <ShoppingBag className="w-8 h-8" />
                  </div>
                  <h3 className="text-base font-bold text-slate-800 dark:text-slate-200">Your cart is empty</h3>
                  <p className="text-xs text-slate-500">Explore our digital software licenses and add products to get started.</p>
                  <button
                    onClick={onClose}
                    className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold px-6 py-2.5 rounded-xl shadow"
                  >
                    Start Shopping
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {cartItems.map((item) => (
                    <div key={item.product.id} className="flex gap-4 p-3 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-200 dark:border-slate-800">
                      <img src={item.product.image} alt={item.product.name} className="w-16 h-16 object-cover rounded-xl shrink-0" />
                      <div className="flex-1 min-w-0">
                        <h4 className="text-sm font-semibold text-slate-900 dark:text-white truncate">{item.product.name}</h4>
                        <div className="text-xs text-blue-600 dark:text-blue-400 font-bold mt-1">৳{item.product.price}</div>
                        
                        <div className="flex items-center justify-between mt-2">
                          <div className="flex items-center border border-slate-300 dark:border-slate-700 rounded-lg overflow-hidden bg-white dark:bg-slate-900">
                            <button
                              onClick={() => onUpdateQuantity(item.product.id, -1)}
                              className="px-2 py-0.5 text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-800"
                            >
                              -
                            </button>
                            <span className="px-2.5 py-0.5 text-xs font-bold">{item.quantity}</span>
                            <button
                              onClick={() => onUpdateQuantity(item.product.id, 1)}
                              className="px-2 py-0.5 text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-800"
                            >
                              +
                            </button>
                          </div>

                          <button
                            onClick={() => onRemoveItem(item.product.id)}
                            className="text-red-500 hover:text-red-600 p-1"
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

          {step === 'checkout' && (
            <form onSubmit={handleProcessOrder} id="checkout-form" className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Your Full Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-3.5 py-2.5 text-sm rounded-xl border border-transparent focus:border-blue-500 outline-none"
                  placeholder="Naimul Islam"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">WhatsApp / Phone Number</label>
                <input
                  type="text"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-3.5 py-2.5 text-sm rounded-xl border border-transparent focus:border-blue-500 outline-none"
                  placeholder="017xxxxxxxx"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Email Address (For Instant Key Delivery)</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-3.5 py-2.5 text-sm rounded-xl border border-transparent focus:border-blue-500 outline-none"
                  placeholder="user@gmail.com"
                />
              </div>

              <div className="space-y-1 pt-2">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Select Payment Method</label>
                <div className="grid grid-cols-2 gap-2">
                  {['bKash', 'Nagad', 'Rocket', 'Card / SSLCommerz'].map((method) => (
                    <button
                      type="button"
                      key={method}
                      onClick={() => setPaymentMethod(method)}
                      className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition-all ${paymentMethod === method ? 'bg-blue-50 dark:bg-blue-950/60 border-blue-600 text-blue-600 dark:text-blue-400' : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'}`}
                    >
                      {method}
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-3.5 bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900/50 rounded-xl space-y-1 text-xs text-blue-900 dark:text-blue-200">
                <div className="font-bold">Payment Instructions:</div>
                <p>Send ৳{total.toLocaleString()} to our {paymentMethod} Merchant / Personal number: <strong>01712-345678</strong> (Send Money / Payment) and enter your Transaction ID below:</p>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Transaction ID (TrxID)</label>
                <input
                  type="text"
                  required
                  value={trxId}
                  onChange={(e) => setTrxId(e.target.value)}
                  className="w-full bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-3.5 py-2.5 text-sm rounded-xl border border-transparent focus:border-blue-500 outline-none uppercase font-mono"
                  placeholder="e.g. 9N87654321"
                />
              </div>
            </form>
          )}

          {step === 'success' && createdOrder && (
            <div className="space-y-6 text-center py-4">
              <div className="w-16 h-16 bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 rounded-full flex items-center justify-center mx-auto shadow-inner">
                <CheckCircle2 className="w-10 h-10" />
              </div>

              <div className="space-y-1">
                <h3 className="text-xl font-bold text-slate-900 dark:text-white">Payment Verified & Order Confirmed!</h3>
                <p className="text-xs text-slate-500">Order ID: <span className="font-mono font-bold text-blue-600">{createdOrder.id}</span></p>
              </div>

              <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 text-left space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">Your Instant License Keys / Credentials</h4>
                {createdOrder.licenseKeys.map((lk, i) => (
                  <div key={i} className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1">
                    <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">{lk.productName}</div>
                    <div className="p-2 bg-slate-100 dark:bg-slate-800 font-mono text-xs text-blue-600 dark:text-blue-400 font-bold select-all rounded break-all">
                      {lk.key}
                    </div>
                  </div>
                ))}
              </div>

              <button
                onClick={() => { setStep('cart'); onClose(); }}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-xl text-sm shadow-lg shadow-blue-500/20"
              >
                Back to Storefront
              </button>
            </div>
          )}

        </div>

        {/* Footer Summary / Actions */}
        {step !== 'success' && cartItems.length > 0 && (
          <div className="p-6 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between text-sm text-slate-600 dark:text-slate-400">
                <span>Subtotal</span>
                <span>৳{subtotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-base font-bold text-slate-900 dark:text-white">
                <span>Total Amount</span>
                <span className="text-blue-600 dark:text-blue-400">৳{total.toLocaleString()}</span>
              </div>
            </div>

            {step === 'cart' ? (
              <button
                onClick={() => setStep('checkout')}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3.5 rounded-xl text-sm transition-colors shadow-lg shadow-blue-500/20 flex items-center justify-center gap-2"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setStep('cart')}
                  className="w-1/3 bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold py-3 rounded-xl text-xs"
                >
                  Back
                </button>
                <button
                  type="submit"
                  form="checkout-form"
                  className="w-2/3 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-3 rounded-xl text-sm shadow-lg shadow-emerald-500/20"
                >
                  Confirm & Get Key
                </button>
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
};

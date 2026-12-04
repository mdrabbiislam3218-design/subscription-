import React, { useState } from 'react';
import { Product } from '../types';
import { X, Star, ShieldCheck, Zap, MessageCircle, ShoppingBag, AlertTriangle, CheckCircle2 } from 'lucide-react';

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (product: Product, quantity: number) => void;
  onBuyNow: (product: Product, quantity: number) => void;
  onWhatsAppOrder: (product: Product) => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  onClose,
  onAddToCart,
  onBuyNow,
  onWhatsAppOrder
}) => {
  const [quantity, setQuantity] = useState(1);
  if (!product) return null;

  const discountPercent = Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100);

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-xl w-full overflow-hidden shadow-2xl relative animate-in fade-in zoom-in-95 duration-200">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-20 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 p-2 rounded-full transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Scrollable Body */}
        <div className="max-h-[90vh] overflow-y-auto p-6 space-y-6">
          
          {/* Product Image Banner */}
          <div className="relative aspect-square max-h-[320px] w-full bg-slate-100 dark:bg-slate-800 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 flex items-center justify-center">
            <img
              src={product.image}
              alt={product.name}
              className="w-full h-full object-contain"
              referrerPolicy="no-referrer"
            />
            {discountPercent > 0 && (
              <div className="absolute top-3 left-3 bg-red-600 text-white text-xs font-bold px-3 py-1 rounded-full shadow">
                -{discountPercent}% OFF
              </div>
            )}
          </div>

          {/* Ratings & Sold Count */}
          <div className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-1.5 text-amber-500 font-bold bg-amber-50 dark:bg-amber-950/40 px-3 py-1.5 rounded-xl border border-amber-200/50">
              <Star className="w-4 h-4 fill-current" />
              <span>{product.rating}</span>
              <span className="text-slate-500 font-normal">({product.reviewsCount} Reviews)</span>
            </div>

            <div className="flex items-center gap-1.5 text-orange-600 dark:text-orange-400 font-bold bg-orange-50 dark:bg-orange-950/40 px-3 py-1.5 rounded-xl border border-orange-200/50">
              <span className="text-sm">🔥</span>
              <span>{product.soldCount} Sold</span>
            </div>
          </div>

          {/* Title */}
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white leading-snug">
            {product.name}
          </h2>

          {/* Price & Savings */}
          <div className="flex items-baseline gap-3">
            <span className="text-3xl font-extrabold text-blue-600 dark:text-blue-400">
              ৳{(product.price * quantity).toLocaleString()}
            </span>
            {product.originalPrice > product.price && (
              <span className="text-base text-slate-400 line-through font-medium">
                ৳{(product.originalPrice * quantity).toLocaleString()}
              </span>
            )}
            {discountPercent > 0 && (
              <span className="bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 text-xs font-bold px-2.5 py-1 rounded-lg">
                Save {discountPercent}%
              </span>
            )}
          </div>

          {/* Important Warranty Information Box (Inspired by user screenshot) */}
          <div className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 rounded-2xl p-4 space-y-3">
            <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400 font-bold text-sm">
              <AlertTriangle className="w-5 h-5 shrink-0" />
              <span>গুরুত্বপূর্ণ ওয়ারেন্টি তথ্য (Important Warranty Info)</span>
            </div>

            <ul className="space-y-2 text-xs text-slate-700 dark:text-slate-300">
              <li className="flex items-start gap-2">
                <span className="text-emerald-600 font-bold shrink-0">✅</span>
                <span>bKash, Nagad, Rocket &amp; Cards নিরাপদ অটো পেমেন্ট ভেরিফিকেশনের পর অ্যাডমিন আপনার অ্যাকাউন্টে লাইসেন্স কি বা অ্যাকাউন্ট পাসওয়ার্ড পাঠিয়ে দেবেন।</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-emerald-600 font-bold shrink-0">✅</span>
                <span>{product.warranty}. কোনো সমস্যা হলে ফ্রি রিপ্লেসমেন্ট দেওয়া হবে।</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-amber-600 font-bold shrink-0">⚠️</span>
                <span>যেকোনো ইনস্টলেশন সহায়তার জন্য আমাদের ২৪/৭ WhatsApp নাম্বারে (01307789447) যোগাযোগ করতে পারেন।</span>
              </li>
            </ul>
          </div>

          {/* Quantity Selector */}
          <div className="flex items-center justify-between pt-2">
            <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">Select Quantity</span>
            <div className="flex items-center border border-slate-300 dark:border-slate-700 rounded-xl overflow-hidden bg-white dark:bg-slate-900 shadow-xs">
              <button
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 font-bold text-sm"
              >
                -
              </button>
              <span className="px-5 py-2 text-sm font-bold text-slate-900 dark:text-white">
                {quantity}
              </span>
              <button
                onClick={() => setQuantity(quantity + 1)}
                className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 font-bold text-sm"
              >
                +
              </button>
            </div>
          </div>

          {/* Action Buttons (Matching user screenshot: Add to Cart, Buy Now, Order via WhatsApp) */}
          <div className="space-y-3 pt-4 border-t border-slate-200 dark:border-slate-800">
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => { onAddToCart(product, quantity); onClose(); }}
                className="bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 text-white font-semibold py-3.5 px-4 rounded-xl text-sm transition-colors flex items-center justify-center gap-2 shadow-sm"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Add to Cart</span>
              </button>

              <button
                onClick={() => { onBuyNow(product, quantity); onClose(); }}
                className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3.5 px-4 rounded-xl text-sm transition-colors flex items-center justify-center gap-2 shadow-md shadow-blue-500/20"
              >
                <Zap className="w-4 h-4 text-amber-300" />
                <span>Buy Now</span>
              </button>
            </div>

            <button
              onClick={() => { onWhatsAppOrder(product); onClose(); }}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-3.5 px-4 rounded-xl text-sm transition-colors flex items-center justify-center gap-2 shadow-md shadow-emerald-500/20"
            >
              <MessageCircle className="w-5 h-5" />
              <span>Order via WhatsApp</span>
            </button>
          </div>

        </div>

      </div>
    </div>
  );
};

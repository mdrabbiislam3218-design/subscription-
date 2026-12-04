import React, { useState } from 'react';
import {
  Briefcase,
  ShieldCheck,
  Zap,
  CheckCircle2,
  MessageCircle,
  LogIn,
  Award,
  TrendingUp,
  Percent,
  Store,
  Clock,
  XCircle
} from 'lucide-react';
import { Product, ResellerRequest } from '../types';
import { ProductCard } from './ProductCard';

interface ResellerPortalProps {
  user: any;
  userProfile: { balance: number; displayName: string; phoneNumber: string; email: string; isReseller?: boolean; shopName?: string } | null;
  resellerRequests: ResellerRequest[];
  products: Product[];
  resellerDiscountPercent: number;
  onLogin: () => void;
  onOpenWhatsApp: () => void;
  onSubmitResellerApplication: (payload: {
    shopName: string;
    phone: string;
    volume: string;
  }) => Promise<void>;
  onAddToCart: (product: Product) => void;
  onBuyNow: (product: Product) => void;
  onViewDetails: (product: Product) => void;
  onWhatsAppOrder: (product: Product) => void;
}

export const ResellerPortal: React.FC<ResellerPortalProps> = ({
  user,
  userProfile,
  resellerRequests,
  products,
  resellerDiscountPercent,
  onLogin,
  onOpenWhatsApp,
  onSubmitResellerApplication,
  onAddToCart,
  onBuyNow,
  onViewDetails,
  onWhatsAppOrder
}) => {
  const [shopName, setShopName] = useState(userProfile?.shopName || '');
  const [phone, setPhone] = useState(userProfile?.phoneNumber || '');
  const [volume, setVolume] = useState('10-50 keys / month');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const existingRequest = user
    ? resellerRequests.find((r) => r.uid === user.uid || r.phone === userProfile?.phoneNumber)
    : null;
  const isApprovedReseller = Boolean(userProfile?.isReseller || existingRequest?.status === 'Approved');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!shopName.trim() || !phone.trim()) {
      setErrorMsg('Please enter your Shop Name and WhatsApp Phone number.');
      return;
    }
    setErrorMsg(null);
    setSubmitting(true);
    try {
      await onSubmitResellerApplication({
        shopName: shopName.trim(),
        phone: phone.trim(),
        volume
      });
    } catch (err: any) {
      setErrorMsg(err?.message || 'Could not initiate reseller application payment. Please try again.');
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-12 space-y-12">
      
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-indigo-950 text-white rounded-3xl p-8 sm:p-12 shadow-2xl space-y-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="inline-flex items-center gap-2 bg-blue-500/20 border border-blue-400/30 px-3.5 py-1.5 rounded-full text-xs font-semibold text-blue-300">
          <Briefcase className="w-4 h-4 text-blue-400" />
          <span>B2B Wholesale &amp; Reseller Program</span>
        </div>

        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight">
          Start Your Digital Software Reselling Business in Bangladesh
        </h1>

        <p className="text-sm sm:text-base text-slate-300 max-w-2xl leading-relaxed">
          Join successful online store owners and tech shops across Bangladesh. Get an instant <strong className="text-emerald-400">{resellerDiscountPercent}% wholesale discount</strong> on Windows keys, Microsoft Office, VPNs, and AI accounts.
        </p>

        <div className="flex flex-wrap gap-4 pt-2">
          <button
            type="button"
            onClick={onOpenWhatsApp}
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-6 py-3 rounded-xl text-sm shadow-lg flex items-center gap-2 transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Chat with Reseller Manager (01307789447)</span>
          </button>
        </div>
      </div>

      {/* If Approved Reseller: Reseller Dashboard */}
      {isApprovedReseller ? (
        <div className="space-y-8">
          <div className="bg-gradient-to-r from-emerald-900/90 to-slate-900 border border-emerald-500/40 rounded-3xl p-8 text-white space-y-4 shadow-xl">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center text-emerald-400">
                  <Store className="w-8 h-8" />
                </div>
                <div>
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold mb-1">
                    <Award className="w-3.5 h-3.5" />
                    <span>Verified VIP Reseller Partner</span>
                  </div>
                  <h2 className="text-2xl font-black text-white">
                    {userProfile?.shopName || shopName || 'Reseller Dashboard'}
                  </h2>
                  <p className="text-xs text-slate-300">
                    Active Wholesale Tier · <strong className="text-emerald-400">{resellerDiscountPercent}% OFF</strong> on all storefront products.
                  </p>
                </div>
              </div>

              <div className="bg-white/10 px-5 py-3 rounded-2xl border border-white/10 text-right">
                <div className="text-[11px] text-slate-300">Reseller Status</div>
                <div className="text-base font-extrabold text-emerald-400">Approved &amp; Active</div>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <Percent className="w-5 h-5 text-emerald-600" />
                <span>Your Exclusive Reseller Wholesale Catalog</span>
              </h3>
              <span className="text-xs font-semibold text-slate-500">
                Prices shown with {resellerDiscountPercent}% wholesale discount applied
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {products.map((prod) => {
                const wholesalePrice = Math.round(prod.price * (1 - resellerDiscountPercent / 100));
                const resellerProduct: Product = {
                  ...prod,
                  price: wholesalePrice,
                  originalPrice: prod.price
                };
                return (
                  <ProductCard
                    key={prod.id}
                    product={resellerProduct}
                    onAddToCart={onAddToCart}
                    onBuyNow={onBuyNow}
                    onViewDetails={onViewDetails}
                    onWhatsAppOrder={onWhatsAppOrder}
                  />
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left: Benefits */}
          <div className="lg:col-span-6 space-y-6">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 rounded-3xl space-y-6 shadow-sm">
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">Why Join Our Reseller Program?</h3>
              
              <div className="space-y-4 text-xs text-slate-600 dark:text-slate-300">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-xl bg-blue-50 dark:bg-blue-950 text-blue-600 flex items-center justify-center font-bold shrink-0">
                    1
                  </div>
                  <div>
                    <strong className="text-slate-900 dark:text-white block text-sm">Instant {resellerDiscountPercent}% Margin</strong>
                    Enjoy wholesale rates across all software keys and AI accounts so you can resell with high profit margins.
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-xl bg-emerald-50 dark:bg-emerald-950 text-emerald-600 flex items-center justify-center font-bold shrink-0">
                    2
                  </div>
                  <div>
                    <strong className="text-slate-900 dark:text-white block text-sm">Verified VIP Profile Badge</strong>
                    Approved resellers get a special sparkling VIP Reseller badge next to their account name.
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-xl bg-orange-50 dark:bg-orange-950 text-[#f26522] flex items-center justify-center font-bold shrink-0">
                    3
                  </div>
                  <div>
                    <strong className="text-slate-900 dark:text-white block text-sm">Only ৳15 Application Fee</strong>
                    One-time automated verification fee processed securely via online gateway.
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Application Form / Status */}
          <div className="lg:col-span-6">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 shadow-sm space-y-6">
              <div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white">Reseller Application Form</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Application fee: <strong className="text-blue-600">৳15</strong> (Processed securely). Approved in 30 mins.
                </p>
              </div>

              {!user ? (
                <div className="text-center py-8 space-y-4">
                  <p className="text-xs text-slate-500">Please sign in with Google to submit your reseller application.</p>
                  <button
                    type="button"
                    onClick={onLogin}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3.5 rounded-xl text-xs flex items-center justify-center gap-2"
                  >
                    <LogIn className="w-4 h-4" />
                    <span>Sign In with Google First</span>
                  </button>
                </div>
              ) : existingRequest && existingRequest.status === 'Pending' ? (
                <div className="bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 p-6 rounded-2xl text-center space-y-3">
                  <Clock className="w-10 h-10 text-amber-600 mx-auto animate-pulse" />
                  <h4 className="font-bold text-amber-900 dark:text-amber-200 text-sm">Application Under Admin Review</h4>
                  <p className="text-xs text-amber-700 dark:text-amber-300 leading-relaxed">
                    Your ৳15 application fee has been verified. Admin is reviewing your shop (<strong className="font-mono">{existingRequest.shopName}</strong>). Your reseller dashboard will unlock automatically once approved.
                  </p>
                </div>
              ) : existingRequest && existingRequest.status === 'Rejected' ? (
                <div className="bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 p-6 rounded-2xl text-center space-y-3">
                  <XCircle className="w-10 h-10 text-red-600 mx-auto" />
                  <h4 className="font-bold text-red-900 dark:text-red-200 text-sm">Application Declined</h4>
                  <p className="text-xs text-red-700 dark:text-red-300 leading-relaxed">
                    Your previous reseller request was declined. Please contact WhatsApp support (01307789447) for assistance.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  {errorMsg && (
                    <div className="p-3 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 rounded-xl text-xs text-red-700 dark:text-red-300">
                      {errorMsg}
                    </div>
                  )}

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Your Full Name</label>
                    <input
                      type="text"
                      readOnly
                      value={user.displayName || ''}
                      className="w-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 px-3.5 py-2.5 rounded-xl text-xs outline-none"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Shop / Page Name *</label>
                    <input
                      type="text"
                      required
                      maxLength={128}
                      value={shopName}
                      onChange={(e) => setShopName(e.target.value)}
                      placeholder="e.g. Dhaka Software Hub"
                      className="w-full bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white px-3.5 py-2.5 rounded-xl text-xs border border-slate-200 dark:border-slate-700 outline-none focus:border-blue-500 font-medium"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">WhatsApp Phone Number *</label>
                    <input
                      type="text"
                      required
                      maxLength={32}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="01307789447"
                      className="w-full bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white px-3.5 py-2.5 rounded-xl text-xs border border-slate-200 dark:border-slate-700 outline-none focus:border-blue-500 font-medium"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Expected Monthly Volume</label>
                    <select
                      value={volume}
                      onChange={(e) => setVolume(e.target.value)}
                      className="w-full bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white px-3.5 py-2.5 rounded-xl text-xs border border-slate-200 dark:border-slate-700 outline-none focus:border-blue-500 font-medium"
                    >
                      <option>10-50 keys / month</option>
                      <option>50-200 keys / month</option>
                      <option>200+ keys / month</option>
                    </select>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900 text-xs text-blue-900 dark:text-blue-200 flex items-center justify-between">
                    <span>Application Fee (৳15)</span>
                    <span className="font-extrabold text-blue-600 dark:text-blue-400">৳15.00</span>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:opacity-95 disabled:opacity-60 text-white font-bold py-3.5 rounded-xl text-xs shadow-lg shadow-blue-500/25 transition-all flex items-center justify-center gap-2"
                  >
                    <Zap className="w-4 h-4" />
                    <span>{submitting ? 'Redirecting to Secure Payment...' : 'Pay ৳15 & Submit Application'}</span>
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

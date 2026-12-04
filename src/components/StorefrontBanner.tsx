import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import {
  ShieldCheck,
  Search,
  MessageCircle,
  X,
  CheckCircle2,
  ArrowRight,
  Award,
  Sparkles,
  Monitor,
  FileSpreadsheet,
  Bot,
  Shield,
  Tv,
  Layers,
  Briefcase
} from 'lucide-react';
import certificateImg from '../assets/images/netzen_bd_certificate_1795325413871.jpg';
import { Product } from '../types';
import { CATEGORIES } from '../data';

interface StorefrontBannerProps {
  products: Product[];
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onSelectProduct: (product: Product) => void;
  onOpenWhatsApp: () => void;
  onScrollToCatalog: () => void;
}

const BangladeshEmblem: React.FC<{ className?: string }> = ({ className = 'w-8 h-8' }) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    className={className}
  >
    <circle cx="32" cy="32" r="30" fill="#006A4E" stroke="#D4AF37" strokeWidth="2.5" />
    <circle
      cx="32"
      cy="32"
      r="24"
      fill="none"
      stroke="#FFFFFF"
      strokeOpacity="0.28"
      strokeWidth="1"
      strokeDasharray="3 2"
    />
    <circle cx="29.5" cy="32" r="12.5" fill="#F42A41" />
    <path
      d="M27.5 32.5L30.5 35.5L37 28.5"
      stroke="#FFFFFF"
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const CATEGORY_ICONS: Record<string, React.ReactNode> = {
  Windows: <Monitor className="w-4 h-4 text-blue-600 dark:text-blue-400" />,
  'Microsoft Office': <FileSpreadsheet className="w-4 h-4 text-orange-600 dark:text-orange-400" />,
  'AI Subscriptions': <Bot className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />,
  'VPN & Security': <Shield className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />,
  'Streaming & Social': <Tv className="w-4 h-4 text-pink-600 dark:text-pink-400" />,
  Productivity: <Layers className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />,
  Professional: <Briefcase className="w-4 h-4 text-amber-600 dark:text-amber-400" />
};

const TRENDING_TERMS = [
  'Microsoft Office',
  'ChatGPT Plus',
  'Windows 11 Pro',
  'Claude Pro',
  'Canva Pro',
  'VPN'
];

export const StorefrontBanner: React.FC<StorefrontBannerProps> = ({
  products,
  selectedCategory,
  onSelectCategory,
  searchQuery,
  onSearchChange,
  onSelectProduct,
  onOpenWhatsApp,
  onScrollToCatalog
}) => {
  const [heroSearch, setHeroSearch] = useState(searchQuery);
  const [certificateModalOpen, setCertificateModalOpen] = useState(false);
  const [certImgError, setCertImgError] = useState(false);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    setHeroSearch(searchQuery);
  }, [searchQuery]);

  useEffect(() => {
    if (!certificateModalOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setCertificateModalOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [certificateModalOpen]);

  const bestSellers = useMemo(() => {
    const preferredIds = ['office-365-1yr', 'office-365-5dev', 'chatgpt-plus', 'win-11-pro'];
    const picked: Product[] = [];
    for (const id of preferredIds) {
      const found = products.find((p) => p.id === id);
      if (found) picked.push(found);
    }
    for (const p of products) {
      if (picked.length >= 4) break;
      if (!picked.some((item) => item.id === p.id)) picked.push(p);
    }
    return picked.slice(0, 4);
  }, [products]);

  const marqueeItems = useMemo(() => {
    const base = products.length > 0 ? products : [];
    return [...base, ...base];
  }, [products]);

  const categoryCards = useMemo(() => {
    return CATEGORIES.filter((cat) => cat !== 'All Products').map((cat) => ({
      name: cat,
      count: products.filter((p) => p.category === cat).length,
      icon: CATEGORY_ICONS[cat] || <Sparkles className="w-4 h-4 text-blue-600" />
    }));
  }, [products]);

  const handleHeroSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSelectCategory('All Products');
    onSearchChange(heroSearch.trim());
    onScrollToCatalog();
  };

  const handleTrendingClick = (term: string) => {
    setHeroSearch(term);
    onSelectCategory('All Products');
    onSearchChange(term);
    onScrollToCatalog();
  };

  return (
    <>
      {/* Full-Bleed Dark Animated Storefront Hero (Matching Reference Video) */}
      <section
        aria-label="Net Zen Bd Featured Storefront"
        className="relative overflow-hidden bg-[#0c0f15] text-white border-b border-white/10"
      >
        {/* Subtle Warm Ambient Glow */}
        <div
          aria-hidden="true"
          className="absolute -top-32 left-1/4 w-[460px] h-[460px] rounded-full bg-[#f26522]/12 blur-[130px] pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute -bottom-32 right-1/4 w-[420px] h-[420px] rounded-full bg-blue-600/12 blur-[130px] pointer-events-none"
        />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-8 space-y-8">
          {/* Top Status Pill & BD Verified Certificate Button */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.06] border border-white/10 text-[11px] font-medium text-slate-300">
              <span className="w-2 h-2 rounded-full bg-[#f26522] animate-pulse" />
              <span>Genuine licenses · Verified delivery via bKash</span>
            </div>

            <button
              type="button"
              onClick={() => setCertificateModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-[11px] font-semibold text-emerald-300 transition-colors"
            >
              <Award className="w-3.5 h-3.5 text-emerald-400" />
              <span>BD Verified Certificate</span>
            </button>
          </div>

          {/* Main 2-Column Hero Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-center">
            {/* Left Column: Headline, Search Bar, CTAs & Quick Stats */}
            <div className="lg:col-span-7 space-y-5">
              <div className="space-y-3">
                <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-[1.08] text-white">
                  Original software keys,{' '}
                  <span className="block sm:inline">
                    delivered in{' '}
                    <span className="text-[#f26522] italic">minutes.</span>
                  </span>
                </h1>
                <p className="text-xs sm:text-sm text-slate-400 max-w-xl leading-relaxed">
                  Windows, Office, antivirus and AI subscriptions at local prices. Pay securely via{' '}
                  <span className="text-slate-200 font-semibold">bKash, Nagad, Rocket &amp; Cards</span> and get your key directly in your account.
                </p>
              </div>

              {/* Hero Search Form */}
              <form
                onSubmit={handleHeroSearchSubmit}
                className="flex items-center bg-[#151922] border border-white/15 focus-within:border-[#f26522] rounded-xl p-1.5 shadow-lg transition-colors max-w-xl"
              >
                <div className="flex items-center pl-2.5 pr-1 text-slate-400">
                  <Search className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  value={heroSearch}
                  onChange={(e) => {
                    setHeroSearch(e.target.value);
                    onSearchChange(e.target.value);
                  }}
                  placeholder="What do you need? e.g. Windows 11 Pro, ChatGPT Plus"
                  className="flex-1 bg-transparent text-white placeholder:text-slate-500 text-xs sm:text-sm px-2 py-2 outline-none min-w-0"
                />
                <button
                  type="submit"
                  className="bg-[#f26522] hover:bg-[#dc5516] text-white text-xs font-bold px-4 sm:px-5 py-2.5 rounded-lg transition-colors shrink-0"
                >
                  Search
                </button>
              </form>

              {/* Trending Keywords */}
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-[11px]">
                <span className="text-slate-500 font-medium">Trending:</span>
                {TRENDING_TERMS.map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => handleTrendingClick(term)}
                    className="text-slate-300 hover:text-[#f26522] transition-colors font-medium"
                  >
                    {term}
                  </button>
                ))}
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    onSelectCategory('All Products');
                    onSearchChange('');
                    onScrollToCatalog();
                  }}
                  className="bg-white hover:bg-slate-100 text-slate-950 text-xs font-bold px-5 py-3 rounded-xl shadow-md transition-colors inline-flex items-center gap-2"
                >
                  <span>Shop all products</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>

                <button
                  type="button"
                  onClick={onOpenWhatsApp}
                  className="bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 text-white text-xs font-bold px-5 py-3 rounded-xl transition-colors inline-flex items-center gap-2"
                >
                  <MessageCircle className="w-4 h-4 text-emerald-400" />
                  <span>Ask on WhatsApp</span>
                </button>
              </div>

              {/* Stats Row */}
              <div className="grid grid-cols-3 gap-4 pt-4 border-t border-white/10 max-w-lg">
                <div>
                  <div className="text-[10px] font-bold tracking-wider text-slate-500 uppercase">
                    Products
                  </div>
                  <div className="text-lg sm:text-xl font-black text-white tabular-nums mt-0.5">
                    {products.length}+
                  </div>
                </div>
                <div>
                  <div className="text-[10px] font-bold tracking-wider text-slate-500 uppercase">
                    Payment
                  </div>
                  <div className="text-xs sm:text-sm font-bold text-slate-100 mt-1">
                    Secure Auto Pay
                  </div>
                </div>
                <div>
                  <div className="text-[10px] font-bold tracking-wider text-slate-500 uppercase">
                    Support
                  </div>
                  <div className="text-xs sm:text-sm font-bold text-slate-100 mt-1">
                    WhatsApp Help
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: "Best sellers today" Live Interactive Card */}
            <div className="lg:col-span-5">
              <div className="bg-[#141821]/95 border border-white/10 rounded-2xl overflow-hidden shadow-2xl">
                <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-200">Best sellers today</span>
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-400">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    Live
                  </span>
                </div>

                <div className="divide-y divide-white/[0.07]">
                  {bestSellers.map((prod) => (
                    <button
                      key={prod.id}
                      type="button"
                      onClick={() => onSelectProduct(prod)}
                      className="w-full px-4 py-3 flex items-center justify-between gap-3 hover:bg-white/[0.04] transition-colors text-left group"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-lg overflow-hidden bg-slate-800 border border-white/10 shrink-0">
                          <img
                            src={prod.image}
                            alt={prod.name}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                          />
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-white truncate group-hover:text-[#f26522] transition-colors">
                            {prod.name}
                          </div>
                          <div className="text-[10px] text-slate-400 truncate mt-0.5">
                            {prod.warranty || prod.deliveryType}
                          </div>
                        </div>
                      </div>

                      <div className="text-right shrink-0 tabular-nums">
                        <div className="text-xs font-extrabold text-[#f26522]">
                          ৳{prod.price.toLocaleString()}
                        </div>
                        {prod.originalPrice > prod.price && (
                          <div className="text-[10px] text-slate-500 line-through">
                            ৳{prod.originalPrice.toLocaleString()}
                          </div>
                        )}
                      </div>
                    </button>
                  ))}
                </div>

                <div className="px-4 py-2.5 bg-white/[0.03] border-t border-white/10 flex items-center gap-2 text-[11px] text-slate-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
                  <span>All orders verified &amp; delivered directly to your account.</span>
                </div>
              </div>
            </div>
          </div>

          {/* Animated Infinite-Scrolling Product Marquee Strip */}
          {marqueeItems.length > 0 && (
            <div className="pt-2 space-y-3">
              <div className="text-center text-[10px] font-bold tracking-[0.22em] text-slate-400 uppercase">
                {products.length}+ PRODUCTS · ONE STORE
              </div>

              <div className="marquee-wrapper relative overflow-hidden py-1">
                {/* Left & Right Edge Fade Masks */}
                <div
                  aria-hidden="true"
                  className="absolute inset-y-0 left-0 w-10 sm:w-20 bg-gradient-to-r from-[#0c0f15] to-transparent z-10 pointer-events-none"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-y-0 right-0 w-10 sm:w-20 bg-gradient-to-l from-[#0c0f15] to-transparent z-10 pointer-events-none"
                />

                <div
                  className={`flex gap-3 sm:gap-4 ${
                    shouldReduceMotion ? 'overflow-x-auto pb-2' : 'animate-marquee-scroll'
                  }`}
                >
                  {marqueeItems.map((prod, idx) => (
                    <button
                      key={`${prod.id}-${idx}`}
                      type="button"
                      onClick={() => onSelectProduct(prod)}
                      title={`${prod.name} — ৳${prod.price}`}
                      className="group relative w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-[#161a24] border border-white/10 hover:border-[#f26522]/80 p-1.5 shadow-lg transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[#f26522]/20 shrink-0 overflow-hidden"
                    >
                      <img
                        src={prod.image}
                        alt={prod.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover rounded-xl group-hover:scale-105 transition-transform duration-300"
                      />
                      <span className="absolute inset-x-1 bottom-1 rounded-md bg-slate-950/85 text-[9px] font-extrabold text-[#f26522] px-1 py-0.5 opacity-0 group-hover:opacity-100 transition-opacity tabular-nums truncate">
                        ৳{prod.price}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Shop By Category Section (Clean Grid Below Dark Hero) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">
            Shop by category
          </h2>
          <button
            type="button"
            onClick={() => {
              onSelectCategory('All Products');
              onSearchChange('');
              onScrollToCatalog();
            }}
            className="text-xs font-bold text-[#f26522] hover:underline inline-flex items-center gap-1"
          >
            <span>View all</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {categoryCards.map((cat) => {
            const isSelected = selectedCategory === cat.name;
            return (
              <button
                key={cat.name}
                type="button"
                onClick={() => {
                  onSelectCategory(cat.name);
                  onScrollToCatalog();
                }}
                className={`flex items-center gap-3 p-3.5 rounded-2xl border text-left transition-all ${
                  isSelected
                    ? 'bg-orange-50/70 dark:bg-orange-950/20 border-[#f26522] shadow-sm'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 shadow-xs'
                }`}
              >
                <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0">
                  {cat.icon}
                </div>
                <div className="min-w-0">
                  <div className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white truncate">
                    {cat.name}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    {cat.count} {cat.count === 1 ? 'product' : 'products'}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Interactive Bangladesh Verification Certificate Lightbox Modal */}
      <AnimatePresence>
        {certificateModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setCertificateModalOpen(false)}
            className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-label="Net Zen Bd Official Bangladesh Verification Certificate"
          >
            <motion.div
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, scale: 0.94, y: 12 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl overflow-hidden"
            >
              <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-3">
                  <BangladeshEmblem className="w-8 h-8 shrink-0" />
                  <div>
                    <h3 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white">
                      Verified from Bangladesh — Official Store Certificate
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Net Zen Bd · netzenubscription.shop · WhatsApp &amp; bKash: 01307789447
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setCertificateModalOpen(false)}
                  aria-label="Close Certificate Modal"
                  className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 flex items-center justify-center transition-colors shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-6 bg-slate-50 dark:bg-slate-950/60 flex flex-col sm:flex-row items-center gap-6">
                <div className="w-56 sm:w-64 aspect-[3/4] rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 shadow-xl bg-white shrink-0">
                  {!certImgError ? (
                    <img
                      src={certificateImg}
                      alt="Net Zen Bd Official Bangladesh Verification Certificate"
                      referrerPolicy="no-referrer"
                      onError={() => setCertImgError(true)}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full p-5 flex flex-col items-center justify-center text-center">
                      <BangladeshEmblem className="w-12 h-12 mb-3" />
                      <p className="text-sm font-black text-slate-900">Net Zen Bd</p>
                      <p className="text-xs text-emerald-700 font-bold mt-1">
                        Verified Digital Commerce — Bangladesh
                      </p>
                    </div>
                  )}
                </div>

                <div className="space-y-4 text-left">
                  <div className="space-y-1">
                    <div className="text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
                      বাংলাদেশ থেকে ভেরিফাইড
                    </div>
                    <h4 className="text-lg font-black text-slate-900 dark:text-white">
                      Net Zen Bd Authentic Merchant
                    </h4>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      Every software license and AI subscription purchased at Net Zen Bd is manually
                      verified and delivered directly to your account with dedicated Bangladeshi
                      support.
                    </p>
                  </div>

                  <div className="space-y-2 text-xs text-slate-700 dark:text-slate-200">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>
                        Official Domain:{' '}
                        <strong className="font-mono">netzenubscription.shop</strong>
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>
                        bKash Personal &amp; WhatsApp:{' '}
                        <strong className="font-mono tabular-nums">01307789447</strong>
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>100% Genuine Keys &amp; Admin-Verified Delivery</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setCertificateModalOpen(false);
                      onOpenWhatsApp();
                    }}
                    className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-5 py-2.5 rounded-xl inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Verify via WhatsApp (01307789447)</span>
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

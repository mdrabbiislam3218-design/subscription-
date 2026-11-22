import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import {
  ShieldCheck,
  Star,
  Zap,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Globe,
  MessageCircle,
  ZoomIn,
  X,
  CheckCircle2,
  ArrowRight,
  Award
} from 'lucide-react';
import certificateImg from '../assets/images/netzen_bd_certificate_1795325413871.jpg';

interface StorefrontBannerProps {
  onSelectCategory: (category: string) => void;
  onOpenWhatsApp: () => void;
}

const SLIDE_DURATION_MS = 6000;

const BangladeshEmblem: React.FC<{ className?: string }> = ({ className = 'w-8 h-8' }) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    className={className}
  >
    <circle cx="32" cy="32" r="30" fill="#006A4E" stroke="#D4AF37" strokeWidth="2.5" />
    <circle cx="32" cy="32" r="24" fill="none" stroke="#FFFFFF" strokeOpacity="0.28" strokeWidth="1" strokeDasharray="3 2" />
    <circle cx="29.5" cy="32" r="12.5" fill="#F42A41" />
    <path
      d="M42 21L46 25M46 21L42 25"
      stroke="#FDE68A"
      strokeWidth="1.5"
      strokeLinecap="round"
      opacity="0.7"
    />
    <path
      d="M27.5 32.5L30.5 35.5L37 28.5"
      stroke="#FFFFFF"
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const StorefrontBanner: React.FC<StorefrontBannerProps> = ({
  onSelectCategory,
  onOpenWhatsApp
}) => {
  const [activeSlide, setActiveSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [certificateModalOpen, setCertificateModalOpen] = useState(false);
  const [certImgError, setCertImgError] = useState(false);
  const shouldReduceMotion = useReducedMotion();

  const totalSlides = 3;

  useEffect(() => {
    if (isPaused || shouldReduceMotion || certificateModalOpen) return;
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % totalSlides);
    }, SLIDE_DURATION_MS);
    return () => clearInterval(timer);
  }, [isPaused, shouldReduceMotion, certificateModalOpen]);

  useEffect(() => {
    if (!certificateModalOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setCertificateModalOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [certificateModalOpen]);

  const handlePrev = () => {
    setActiveSlide((prev) => (prev - 1 + totalSlides) % totalSlides);
  };

  const handleNext = () => {
    setActiveSlide((prev) => (prev + 1) % totalSlides);
  };

  return (
    <>
      <section
        aria-label="Net Zen Bd Featured Storefront Banner"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        className="relative overflow-hidden rounded-3xl border border-blue-200/80 dark:border-slate-800 bg-gradient-to-br from-[#EDF5FF] via-white to-[#D8E8FF] dark:from-[#0B132B] dark:via-[#111E3D] dark:to-[#091226] shadow-xl shadow-blue-950/5 dark:shadow-black/40"
      >
        {/* Subtle Architectural Grid Overlay */}
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-[0.35] dark:opacity-[0.14] pointer-events-none"
          style={{
            backgroundImage:
              'radial-gradient(rgba(37, 99, 235, 0.22) 1px, transparent 1px)',
            backgroundSize: '22px 22px'
          }}
        />

        {/* Live Animated Ambient Orbs & Silk Sheen (Compositor-Only Transforms/Opacity) */}
        {!shouldReduceMotion && (
          <>
            <motion.div
              aria-hidden="true"
              animate={{ x: [0, 36, 0], y: [0, -18, 0], opacity: [0.45, 0.72, 0.45] }}
              transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute -top-28 -left-20 w-96 h-96 rounded-full bg-sky-400/25 dark:bg-blue-500/20 blur-3xl pointer-events-none"
            />
            <motion.div
              aria-hidden="true"
              animate={{ x: [0, -32, 0], y: [0, 22, 0], opacity: [0.35, 0.65, 0.35] }}
              transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute -bottom-28 -right-16 w-[26rem] h-[26rem] rounded-full bg-emerald-400/15 dark:bg-indigo-500/20 blur-3xl pointer-events-none"
            />
            <motion.div
              aria-hidden="true"
              animate={{ x: ['-130%', '240%'] }}
              transition={{ duration: 7, repeat: Infinity, repeatDelay: 3, ease: 'easeInOut' }}
              className="absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/55 dark:via-white/5 to-transparent skew-x-[-18deg] pointer-events-none"
            />
          </>
        )}

        {/* Bottom Architectural Wave */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1200 120"
          preserveAspectRatio="none"
          className="absolute bottom-0 left-0 right-0 w-full h-16 sm:h-24 text-blue-600/[0.08] dark:text-blue-400/[0.08] pointer-events-none"
        >
          <path
            d="M0,68 C220,122 470,12 730,66 C980,118 1110,44 1200,56 L1200,120 L0,120 Z"
            fill="currentColor"
          />
        </svg>

        {/* Slides Viewport */}
        <div className="relative z-10 min-h-[290px] sm:min-h-[310px] px-5 py-6 sm:px-10 sm:py-8 flex items-center">
          <AnimatePresence mode="wait">
            {activeSlide === 0 && (
              <motion.div
                key="slide-0"
                initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, x: 18 }}
                animate={{ opacity: 1, x: 0 }}
                exit={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, x: -18 }}
                transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
                className="w-full grid grid-cols-1 lg:grid-cols-12 items-center gap-6 lg:gap-5"
              >
                {/* Left Column: 3D Stepped Studio Pedestal with Floating Software Showcase */}
                <div className="hidden md:flex lg:col-span-4 flex-col items-center justify-center relative">
                  <div className="relative flex items-end justify-center gap-2.5 z-10 pt-2">
                    <motion.div
                      animate={shouldReduceMotion ? undefined : { y: [0, -8, 0] }}
                      transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
                      whileHover={shouldReduceMotion ? undefined : { scale: 1.06 }}
                      className="w-20 h-20 rounded-2xl overflow-hidden border-2 border-white dark:border-slate-700 shadow-lg bg-white dark:bg-slate-800 -rotate-3"
                    >
                      <img
                        src="/assets/products/win-11-pro.webp"
                        alt="Windows 11 Pro"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </motion.div>

                    <motion.div
                      animate={shouldReduceMotion ? undefined : { y: [0, -12, 0] }}
                      transition={{ duration: 4.1, repeat: Infinity, ease: 'easeInOut', delay: 0.35 }}
                      whileHover={shouldReduceMotion ? undefined : { scale: 1.06 }}
                      className="w-24 h-24 rounded-2xl overflow-hidden border-2 border-white dark:border-slate-700 shadow-2xl bg-white dark:bg-slate-800 z-10"
                    >
                      <img
                        src="/assets/products/chatgpt-plus.jpg"
                        alt="ChatGPT Plus"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </motion.div>

                    <motion.div
                      animate={shouldReduceMotion ? undefined : { y: [0, -7, 0] }}
                      transition={{ duration: 3.7, repeat: Infinity, ease: 'easeInOut', delay: 0.7 }}
                      whileHover={shouldReduceMotion ? undefined : { scale: 1.06 }}
                      className="w-20 h-20 rounded-2xl overflow-hidden border-2 border-white dark:border-slate-700 shadow-lg bg-white dark:bg-slate-800 rotate-3"
                    >
                      <img
                        src="/assets/products/office-2024.webp"
                        alt="Office 2024 LTSC"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </motion.div>
                  </div>

                  {/* Architectural Stepped Studio Pedestal */}
                  <div className="mt-3 w-64 space-y-1">
                    <div className="mx-auto w-56 h-2.5 rounded-t-xl bg-gradient-to-r from-blue-500/20 via-white to-blue-500/20 dark:from-blue-500/30 dark:via-slate-700 dark:to-blue-500/30 border-t border-white/80 dark:border-slate-600/50" />
                    <div className="px-4 py-2 rounded-xl bg-white/95 dark:bg-slate-900/95 border border-blue-100 dark:border-slate-700 shadow-md flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="w-5 h-5 rounded-md bg-blue-600 text-white flex items-center justify-center">
                          <Zap className="w-3.5 h-3.5 fill-current" />
                        </span>
                        <span className="text-xs font-extrabold text-slate-900 dark:text-white tracking-tight">
                          Net Zen Bd
                        </span>
                      </div>
                      <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-400">
                        BD Verified
                      </span>
                    </div>
                  </div>
                </div>

                {/* Center Column: Brand Identity + Bangladesh Verified Official Seal */}
                <div className="lg:col-span-5 text-center space-y-3">
                  {/* Top Header Lockup */}
                  <div className="flex flex-wrap items-center justify-center gap-3 text-xs">
                    <div className="flex items-center gap-1.5 font-extrabold text-slate-900 dark:text-white">
                      <span className="w-6 h-6 rounded-lg bg-blue-600 text-white flex items-center justify-center shadow-xs">
                        <Zap className="w-3.5 h-3.5 fill-current" />
                      </span>
                      <span>
                        Net Zen <span className="text-blue-600 dark:text-blue-400">Bd</span>
                      </span>
                    </div>
                    <span className="text-slate-300 dark:text-slate-600" aria-hidden="true">
                      |
                    </span>
                    <div className="flex items-center gap-1.5 font-bold">
                      <div className="flex items-center gap-0.5 text-amber-500">
                        {[...Array(5)].map((_, i) => (
                          <Star key={i} className="w-3 h-3 fill-current" />
                        ))}
                      </div>
                      <span className="text-slate-700 dark:text-slate-200 tabular-nums">
                        4.9/5 Authentic
                      </span>
                    </div>
                  </div>

                  {/* Hero Brand Title */}
                  <div className="space-y-1">
                    <p className="text-[11px] font-bold tracking-[0.22em] text-slate-500 dark:text-slate-400">
                      WELCOME TO
                    </p>
                    <h1 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-black tracking-tight text-slate-900 dark:text-white leading-none">
                      Net Zen <span className="text-blue-600 dark:text-blue-400">Bd</span>
                    </h1>
                    <p className="text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-300">
                      Your Trusted Digital Partner ·{' '}
                      <span className="font-mono font-bold text-blue-700 dark:text-blue-300">
                        netzenubscription.shop
                      </span>
                    </p>
                  </div>

                  {/* Signature Bangladesh Verified Trust Frame */}
                  <div className="inline-flex items-center gap-3 bg-white/95 dark:bg-slate-900/90 border border-emerald-200 dark:border-emerald-800/60 px-4 py-2.5 rounded-2xl shadow-sm">
                    <motion.div
                      animate={shouldReduceMotion ? undefined : { rotate: [0, 4, -4, 0] }}
                      transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
                      className="shrink-0"
                    >
                      <BangladeshEmblem className="w-9 h-9" />
                    </motion.div>
                    <div className="text-left leading-tight">
                      <div className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
                        <span>Verified from Bangladesh</span>
                        <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      </div>
                      <div className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                        বাংলাদেশ থেকে ভেরিফাইড অথেন্টিক ডিজিটাল স্টোর
                      </div>
                      <div className="text-[10px] font-mono text-slate-500 dark:text-slate-400 pt-0.5 tabular-nums">
                        bKash Personal: 01307789447
                      </div>
                    </div>
                  </div>

                  {/* Mobile / Tablet Quick Certificate & Catalog Actions */}
                  <div className="flex flex-wrap items-center justify-center gap-2.5 pt-0.5">
                    <button
                      type="button"
                      onClick={() => onSelectCategory('All Products')}
                      className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-4 py-2 rounded-xl shadow-md shadow-blue-600/20 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
                    >
                      <span>Browse Store</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setCertificateModalOpen(true)}
                      className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-emerald-500 text-slate-800 dark:text-slate-200 text-xs font-bold px-4 py-2 rounded-xl transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
                    >
                      <Award className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                      <span>View BD Certificate</span>
                    </button>
                  </div>
                </div>

                {/* Right Column: Official Bangladesh Digital Verification Certificate with Live Floating & Foil Sheen Animation */}
                <div className="hidden lg:flex lg:col-span-3 justify-center">
                  <motion.button
                    type="button"
                    onClick={() => setCertificateModalOpen(true)}
                    aria-label="Inspect Official Bangladesh Verification Certificate for Net Zen Bd"
                    animate={
                      shouldReduceMotion
                        ? undefined
                        : { y: [0, -7, 0], rotate: [2.5, 4.5, 2.5] }
                    }
                    transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
                    whileHover={shouldReduceMotion ? undefined : { scale: 1.05, rotate: 0 }}
                    className="group relative w-44 aspect-[3/4] rounded-xl overflow-hidden border-2 border-white dark:border-slate-700 shadow-2xl shadow-blue-950/15 bg-white cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                  >
                    {!certImgError ? (
                      <img
                        src={certificateImg}
                        alt="Verified Digital Commerce Bangladesh Certificate for Net Zen Bd"
                        referrerPolicy="no-referrer"
                        onError={() => setCertImgError(true)}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full p-3 flex flex-col items-center justify-center text-center bg-gradient-to-b from-slate-50 to-blue-50">
                        <BangladeshEmblem className="w-10 h-10 mb-2" />
                        <p className="text-[11px] font-black text-slate-900">Net Zen Bd</p>
                        <p className="text-[9px] text-emerald-700 font-bold">
                          Bangladesh Verified
                        </p>
                      </div>
                    )}

                    {/* Holographic Light Glint Animation across Certificate */}
                    {!shouldReduceMotion && (
                      <motion.div
                        aria-hidden="true"
                        animate={{ x: ['-150%', '220%'] }}
                        transition={{
                          duration: 2.8,
                          repeat: Infinity,
                          repeatDelay: 3.5,
                          ease: 'easeInOut'
                        }}
                        className="absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-white/45 to-transparent skew-x-[-22deg] pointer-events-none"
                      />
                    )}

                    {/* Subtle Hover Inspection Scrim */}
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/85 via-slate-950/40 to-transparent p-2.5 flex items-center justify-between text-white opacity-90 group-hover:opacity-100 transition-opacity">
                      <span className="text-[10px] font-bold tracking-tight">
                        BD Verified Cert
                      </span>
                      <ZoomIn className="w-3.5 h-3.5" />
                    </div>
                  </motion.button>
                </div>
              </motion.div>
            )}

            {activeSlide === 1 && (
              <motion.div
                key="slide-1"
                initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, x: 18 }}
                animate={{ opacity: 1, x: 0 }}
                exit={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, x: -18 }}
                transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
                className="w-full grid grid-cols-1 lg:grid-cols-12 items-center gap-6"
              >
                <div className="lg:col-span-7 space-y-3.5 text-center lg:text-left">
                  <div className="inline-flex items-center gap-2 text-xs font-bold text-emerald-700 dark:text-emerald-400">
                    <BangladeshEmblem className="w-5 h-5" />
                    <span>Verified from Bangladesh · Premium AI Subscriptions</span>
                  </div>

                  <h2 className="text-2xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight text-balance">
                    ChatGPT Plus, Claude Pro &amp; Gemini AI
                  </h2>

                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-xl mx-auto lg:mx-0">
                    Authentic AI accounts &amp; workspaces starting at{' '}
                    <strong className="text-blue-600 dark:text-blue-400 tabular-nums">৳300</strong>.
                    Verified Bangladesh merchant with manual bKash checkout (
                    <span className="font-mono font-bold tabular-nums">01307789447</span>) at{' '}
                    <span className="font-mono font-semibold">netzenubscription.shop</span>.
                  </p>

                  <div className="pt-1 flex flex-wrap items-center justify-center lg:justify-start gap-3">
                    <button
                      type="button"
                      onClick={() => onSelectCategory('AI Subscriptions')}
                      className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-5 py-2.5 rounded-xl shadow-md shadow-blue-600/20 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Explore AI Subscriptions</span>
                    </button>
                    <button
                      type="button"
                      onClick={onOpenWhatsApp}
                      className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 text-xs font-bold px-4 py-2.5 rounded-xl hover:border-emerald-500 flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
                    >
                      <MessageCircle className="w-3.5 h-3.5 text-emerald-600" />
                      <span>WhatsApp: 01307789447</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setCertificateModalOpen(true)}
                      className="bg-white/80 dark:bg-slate-800/80 border border-emerald-200 dark:border-emerald-800/60 text-emerald-700 dark:text-emerald-400 text-xs font-bold px-3.5 py-2.5 rounded-xl hover:border-emerald-500 inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
                    >
                      <Award className="w-3.5 h-3.5" />
                      <span>BD Certificate</span>
                    </button>
                  </div>
                </div>

                <div className="hidden md:flex lg:col-span-5 items-center justify-center gap-4">
                  <motion.div
                    animate={shouldReduceMotion ? undefined : { y: [0, -9, 0] }}
                    transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
                    whileHover={shouldReduceMotion ? undefined : { scale: 1.05 }}
                    className="w-28 h-28 rounded-2xl overflow-hidden border-2 border-white dark:border-slate-700 shadow-xl bg-white"
                  >
                    <img
                      src="/assets/products/chatgpt-plus.jpg"
                      alt="ChatGPT Plus"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </motion.div>
                  <motion.div
                    animate={shouldReduceMotion ? undefined : { y: [0, 9, 0] }}
                    transition={{ duration: 3.9, repeat: Infinity, ease: 'easeInOut' }}
                    whileHover={shouldReduceMotion ? undefined : { scale: 1.05 }}
                    className="w-32 h-32 rounded-2xl overflow-hidden border-2 border-white dark:border-slate-700 shadow-2xl bg-white z-10"
                  >
                    <img
                      src="/assets/products/claude-pro-1m.jpg"
                      alt="Claude Pro"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </motion.div>
                  <motion.div
                    animate={shouldReduceMotion ? undefined : { y: [0, -7, 0] }}
                    transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
                    whileHover={shouldReduceMotion ? undefined : { scale: 1.05 }}
                    className="w-28 h-28 rounded-2xl overflow-hidden border-2 border-white dark:border-slate-700 shadow-xl bg-white"
                  >
                    <img
                      src="/assets/products/gemini-ai-plus.webp"
                      alt="Gemini Pro"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </motion.div>
                </div>
              </motion.div>
            )}

            {activeSlide === 2 && (
              <motion.div
                key="slide-2"
                initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, x: 18 }}
                animate={{ opacity: 1, x: 0 }}
                exit={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, x: -18 }}
                transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
                className="w-full grid grid-cols-1 lg:grid-cols-12 items-center gap-6"
              >
                <div className="lg:col-span-7 space-y-3.5 text-center lg:text-left">
                  <div className="inline-flex items-center gap-2 text-xs font-bold text-[#E2136E] dark:text-pink-400">
                    <Globe className="w-4 h-4" />
                    <span>netzenubscription.shop · Verified Bangladesh Software Store</span>
                  </div>

                  <h2 className="text-2xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight text-balance">
                    Genuine Windows 11 Pro &amp; Office 2024
                  </h2>

                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-xl mx-auto lg:mx-0">
                    Official retail activation keys &amp; Microsoft 365 accounts with warranty. Pay
                    safely via bKash Personal (
                    <strong className="font-mono tabular-nums">01307789447</strong>), submit your
                    TrxID, and receive verified credentials directly in your account.
                  </p>

                  <div className="pt-1 flex flex-wrap items-center justify-center lg:justify-start gap-3">
                    <button
                      type="button"
                      onClick={() => onSelectCategory('Windows')}
                      className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-5 py-2.5 rounded-xl shadow-md shadow-blue-600/20 transition-colors whitespace-nowrap shrink-0"
                    >
                      Windows Keys
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelectCategory('Microsoft Office')}
                      className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 text-xs font-bold px-4 py-2.5 rounded-xl hover:border-blue-500 transition-colors whitespace-nowrap shrink-0"
                    >
                      Microsoft Office Suites
                    </button>
                    <button
                      type="button"
                      onClick={() => setCertificateModalOpen(true)}
                      className="bg-white/80 dark:bg-slate-800/80 border border-emerald-200 dark:border-emerald-800/60 text-emerald-700 dark:text-emerald-400 text-xs font-bold px-3.5 py-2.5 rounded-xl hover:border-emerald-500 inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
                    >
                      <Award className="w-3.5 h-3.5" />
                      <span>Verified Certificate</span>
                    </button>
                  </div>
                </div>

                <div className="hidden md:flex lg:col-span-5 items-center justify-center gap-4">
                  <motion.div
                    animate={shouldReduceMotion ? undefined : { y: [0, -8, 0] }}
                    transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
                    whileHover={shouldReduceMotion ? undefined : { scale: 1.05 }}
                    className="w-28 h-28 rounded-2xl overflow-hidden border-2 border-white dark:border-slate-700 shadow-xl bg-white"
                  >
                    <img
                      src="/assets/products/win-11-pro.webp"
                      alt="Windows 11 Pro"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </motion.div>
                  <motion.div
                    animate={shouldReduceMotion ? undefined : { y: [0, 8, 0] }}
                    transition={{ duration: 3.9, repeat: Infinity, ease: 'easeInOut' }}
                    whileHover={shouldReduceMotion ? undefined : { scale: 1.05 }}
                    className="w-32 h-32 rounded-2xl overflow-hidden border-2 border-white dark:border-slate-700 shadow-2xl bg-white z-10"
                  >
                    <img
                      src="/assets/products/office-2024.webp"
                      alt="Office 2024"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </motion.div>
                  <motion.div
                    animate={shouldReduceMotion ? undefined : { y: [0, -7, 0] }}
                    transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
                    whileHover={shouldReduceMotion ? undefined : { scale: 1.05 }}
                    className="w-28 h-28 rounded-2xl overflow-hidden border-2 border-white dark:border-slate-700 shadow-xl bg-white"
                  >
                    <img
                      src="/assets/products/canva-pro-admin.png"
                      alt="Canva Pro"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </motion.div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Navigation Arrows */}
        <button
          type="button"
          onClick={handlePrev}
          aria-label="Previous Banner Slide"
          className="hidden sm:flex absolute left-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-white/90 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-700 items-center justify-center shadow-md transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={handleNext}
          aria-label="Next Banner Slide"
          className="hidden sm:flex absolute right-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-white/90 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-700 items-center justify-center shadow-md transition-colors"
        >
          <ChevronRight className="w-4 h-4" />
        </button>

        {/* Slide Indicators */}
        <div className="relative z-20 pb-3.5 flex items-center justify-center gap-2">
          {[0, 1, 2].map((idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setActiveSlide(idx)}
              aria-label={`Go to slide ${idx + 1}`}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                activeSlide === idx
                  ? 'w-8 bg-blue-600 dark:bg-blue-400'
                  : 'w-2 bg-slate-300 dark:bg-slate-700 hover:bg-slate-400'
              }`}
            />
          ))}
        </div>

        {/* Live Slide Progress Bar (Compositor-Only scaleX) */}
        {!shouldReduceMotion && !isPaused && !certificateModalOpen && (
          <motion.div
            key={`progress-${activeSlide}`}
            aria-hidden="true"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: SLIDE_DURATION_MS / 1000, ease: 'linear' }}
            style={{ transformOrigin: 'left' }}
            className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-blue-600 via-emerald-500 to-blue-600 pointer-events-none"
          />
        )}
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
              {/* Modal Header */}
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

              {/* Certificate Preview Body */}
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

import React from 'react';
import { ShieldCheck, Zap, Headphones, CheckCircle2, ArrowRight } from 'lucide-react';

interface HeroProps {
  onExploreClick: () => void;
}

export const Hero: React.FC<HeroProps> = ({ onExploreClick }) => {
  return (
    <div className="relative overflow-hidden bg-gradient-to-b from-blue-900 via-blue-950 to-slate-950 text-white py-16 lg:py-24 px-4 sm:px-6 lg:px-8 mb-12">
      {/* Background Glow Elements */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center relative z-10">
        
        {/* Left Column: Headline & Value Prop */}
        <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
          <div className="inline-flex items-center gap-2 bg-blue-500/20 border border-blue-400/30 px-3.5 py-1.5 rounded-full text-xs font-semibold text-blue-300 backdrop-blur-md">
            <ShieldCheck className="w-4 h-4 text-blue-400" />
            <span>Govt Verified Authentic Digital Software Store in Bangladesh</span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.1] text-white">
            Instant Digital Licenses & <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-indigo-300 to-cyan-300">Premium Subscriptions</span>
          </h1>

          <p className="text-lg text-slate-300 max-w-2xl mx-auto lg:mx-0 font-normal">
            Get genuine Windows 11, Microsoft Office, ChatGPT Plus, Telegram Premium, and Proton VPN keys instantly. Pay securely with bKash, Nagad, Rocket, or Cards.
          </p>

          <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 pt-2">
            <button
              onClick={onExploreClick}
              className="bg-blue-600 hover:bg-blue-500 text-white font-semibold px-8 py-4 rounded-xl shadow-lg shadow-blue-600/30 transition-all flex items-center gap-2 text-base group"
            >
              <span>Explore All Products</span>
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
            <div className="flex items-center gap-2 px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-sm font-medium text-slate-200">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
              <span>Automated Instant Delivery (24/7)</span>
            </div>
          </div>

          {/* Quick Metrics Bar */}
          <div className="grid grid-cols-3 gap-4 pt-8 border-t border-white/10 max-w-lg mx-auto lg:mx-0">
            <div>
              <div className="text-2xl sm:text-3xl font-extrabold text-white">10K+</div>
              <div className="text-xs text-slate-400 font-medium">Satisfied Buyers</div>
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-extrabold text-white">100%</div>
              <div className="text-xs text-slate-400 font-medium">Genuine Retail Keys</div>
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-extrabold text-white">Instant</div>
              <div className="text-xs text-slate-400 font-medium">Automated Delivery</div>
            </div>
          </div>
        </div>

        {/* Right Column: Trust Card / Feature Highlights */}
        <div className="lg:col-span-5">
          <div className="bg-white/10 dark:bg-slate-900/60 backdrop-blur-xl border border-white/10 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6">
            <h3 className="text-xl font-bold text-white flex items-center gap-2">
              <Zap className="w-5 h-5 text-amber-400" />
              <span>Why Choose SubStore BD?</span>
            </h3>

            <div className="space-y-4">
              <div className="flex items-start gap-3.5">
                <div className="w-8 h-8 rounded-lg bg-blue-500/20 flex items-center justify-center text-blue-400 shrink-0 mt-0.5">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-white">Instant Automated Key Delivery</h4>
                  <p className="text-xs text-slate-300">License keys and activation credentials appear on your screen and email immediately after payment.</p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="w-8 h-8 rounded-lg bg-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0 mt-0.5">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-white">Lifetime Replacement Warranty</h4>
                  <p className="text-xs text-slate-300">Full warranty on all retail keys and software licenses with free replacement if any activation issue occurs.</p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="w-8 h-8 rounded-lg bg-purple-500/20 flex items-center justify-center text-purple-400 shrink-0 mt-0.5">
                  <Headphones className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-white">24/7 Expert WhatsApp Support</h4>
                  <p className="text-xs text-slate-300">Real engineers ready to help you install or troubleshoot software anytime via WhatsApp.</p>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-white/10 flex items-center justify-between text-xs text-slate-300 font-medium">
              <span>Accepted Payments:</span>
              <div className="flex items-center gap-2 font-bold text-white">
                <span className="text-pink-400">bKash</span>
                <span>·</span>
                <span className="text-orange-400">Nagad</span>
                <span>·</span>
                <span className="text-purple-400">Rocket</span>
                <span>·</span>
                <span className="text-blue-400">Cards</span>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

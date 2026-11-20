import React from 'react';
import { ShieldCheck, Zap, Headphones, ArrowRight, CheckCircle2, Star, Lock, Smartphone, Globe } from 'lucide-react';

interface LandingPageProps {
  onEnterStore: () => void;
  onOpenWhatsApp: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onEnterStore, onOpenWhatsApp }) => {
  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col justify-between relative overflow-hidden">
      
      {/* Glow Effects */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-blue-600/15 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute top-1/3 right-10 w-[400px] h-[400px] bg-indigo-600/10 rounded-full blur-[100px] pointer-events-none" />

      {/* Top Header */}
      <header className="relative z-10 max-w-7xl mx-auto w-full px-6 py-6 flex items-center justify-between border-b border-slate-800/80">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-lg shadow-blue-500/30">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <div className="text-xl font-bold tracking-tight text-white flex items-center gap-1">
              SubStore <span className="text-blue-500">BD</span>
            </div>
            <div className="text-[10px] text-slate-400 font-medium uppercase tracking-wider">
              Trusted Digital Marketplace
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <button
            onClick={onOpenWhatsApp}
            className="hidden sm:flex items-center gap-2 bg-emerald-600/20 border border-emerald-500/30 text-emerald-400 px-4 py-2 rounded-xl text-xs font-semibold hover:bg-emerald-600/30 transition-colors"
          >
            <Headphones className="w-4 h-4" />
            <span>24/7 Support</span>
          </button>
          <button
            onClick={onEnterStore}
            className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-2.5 rounded-xl text-xs font-bold shadow-lg shadow-blue-600/30 transition-all flex items-center gap-2"
          >
            <span>Enter Store</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <main className="relative z-10 max-w-5xl mx-auto px-6 py-16 sm:py-24 text-center space-y-8">
        
        <div className="inline-flex items-center gap-2 bg-blue-500/10 border border-blue-500/30 px-4 py-1.5 rounded-full text-xs font-semibold text-blue-300">
          <ShieldCheck className="w-4 h-4 text-blue-400" />
          <span>Govt Verified Authentic Digital Software & Subscriptions in Bangladesh</span>
        </div>

        <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight leading-[1.1]">
          Get Instant Digital Licenses & <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-indigo-300 to-cyan-300">AI Subscriptions</span>
        </h1>

        <p className="text-base sm:text-lg text-slate-300 max-w-2xl mx-auto leading-relaxed">
          Windows 11 Pro, Microsoft Office 2021, ChatGPT Plus, Telegram Premium, Proton VPN, and Canva Pro delivered instantly on your screen with bKash and Nagad support.
        </p>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
          <button
            onClick={onEnterStore}
            className="w-full sm:w-auto bg-blue-600 hover:bg-blue-500 text-white font-bold px-8 py-4 rounded-2xl shadow-xl shadow-blue-600/30 transition-all flex items-center justify-center gap-3 text-base group"
          >
            <span>Explore Store & Buy Now</span>
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </button>

          <button
            onClick={onOpenWhatsApp}
            className="w-full sm:w-auto bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-200 font-bold px-8 py-4 rounded-2xl transition-all flex items-center justify-center gap-3 text-base"
          >
            <Headphones className="w-5 h-5 text-emerald-400" />
            <span>Chat with Support</span>
          </button>
        </div>

        {/* Feature Highlights Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-12 text-left">
          <div className="bg-slate-900/60 border border-slate-800/80 p-6 rounded-2xl backdrop-blur-md space-y-3">
            <div className="w-10 h-10 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center font-bold">
              <Zap className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-base text-white">Instant Automated Delivery</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              License keys and activation credentials appear on screen instantly after your bKash or Nagad payment.
            </p>
          </div>

          <div className="bg-slate-900/60 border border-slate-800/80 p-6 rounded-2xl backdrop-blur-md space-y-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-base text-white">100% Genuine Retail Keys</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Official Microsoft and brand authorized digital licenses with full lifetime warranty and online update support.
            </p>
          </div>

          <div className="bg-slate-900/60 border border-slate-800/80 p-6 rounded-2xl backdrop-blur-md space-y-3">
            <div className="w-10 h-10 rounded-xl bg-purple-500/20 text-purple-400 flex items-center justify-center font-bold">
              <Lock className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-base text-white">Secure Local Payments</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Pay easily using bKash, Nagad, Rocket, or Visa/Mastercard with 100% transaction security.
            </p>
          </div>
        </div>

        {/* Trust Stats Bar */}
        <div className="pt-12 border-t border-slate-900 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          <div>
            <div className="text-3xl font-extrabold text-white">10,000+</div>
            <div className="text-xs text-slate-400 mt-1">Happy Customers</div>
          </div>
          <div>
            <div className="text-3xl font-extrabold text-white">4.9 / 5</div>
            <div className="text-xs text-slate-400 mt-1">TrustPilot Rating</div>
          </div>
          <div>
            <div className="text-3xl font-extrabold text-white">24 / 7</div>
            <div className="text-xs text-slate-400 mt-1">WhatsApp Assistance</div>
          </div>
          <div>
            <div className="text-3xl font-extrabold text-white">100%</div>
            <div className="text-xs text-slate-400 mt-1">Replacement Guarantee</div>
          </div>
        </div>

      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-slate-900 py-6 text-center text-xs text-slate-500">
        <p>© 2026 SubStore BD. Bangladesh's Trusted Digital Software & Subscriptions Partner.</p>
      </footer>

    </div>
  );
};

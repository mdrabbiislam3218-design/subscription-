import React from 'react';
import { MaintenanceConfig } from '../types';
import {
  formatBengaliDateTime,
  formatDurationLabel,
  getCountdownParts
} from '../utils/maintenance';
import { BrandLogo } from './BrandLogo';
import {
  Wrench,
  Clock,
  MessageCircle,
  ShieldCheck,
  LogIn,
  LogOut,
  Power,
  Sparkles,
  CalendarClock,
  Zap,
  Lock
} from 'lucide-react';

interface MaintenanceScreenProps {
  config: MaintenanceConfig;
  nowMs: number;
  user: any;
  isAdmin: boolean;
  onOpenWhatsApp: () => void;
  onAdminLogin: () => void;
  onLogout: () => void;
  onEnterAdmin?: () => void;
  onDisableMaintenance?: () => void;
}

function padTwo(val: number): string {
  return String(val).padStart(2, '0');
}

export const MaintenanceScreen: React.FC<MaintenanceScreenProps> = ({
  config,
  nowMs,
  user,
  isAdmin,
  onOpenWhatsApp,
  onAdminLogin,
  onLogout,
  onEnterAdmin,
  onDisableMaintenance
}) => {
  const countdown = getCountdownParts(config.startsAt, config.endsAt, nowMs);
  const startText = formatBengaliDateTime(config.startsAt);
  const endText = formatBengaliDateTime(config.endsAt);

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#090d16] via-[#111827] to-[#0f172a] text-white relative overflow-hidden flex flex-col justify-between selection:bg-[#f26522] selection:text-white">
      {/* Animated Glowing Orbs Background */}
      <div
        className="pointer-events-none absolute -top-48 left-1/2 -translate-x-1/2 w-[920px] h-[480px] rounded-full opacity-25 blur-[120px] animate-pulse"
        style={{ background: 'radial-gradient(circle, #f26522 0%, #3b82f6 50%, transparent 80%)' }}
      />
      <div
        className="pointer-events-none absolute bottom-0 right-0 w-[500px] h-[400px] rounded-full opacity-15 blur-[100px]"
        style={{ background: 'radial-gradient(circle, #8b5cf6 0%, transparent 70%)' }}
      />
      <div
        className="pointer-events-none absolute top-1/3 left-0 w-[350px] h-[350px] rounded-full opacity-10 blur-[90px]"
        style={{ background: 'radial-gradient(circle, #06b6d4 0%, transparent 70%)' }}
      />

      {/* Top Brand Header */}
      <header className="relative z-10 max-w-5xl w-full mx-auto px-4 sm:px-6 pt-7 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 bg-white/5 backdrop-blur-xl border border-white/10 px-4 py-2.5 rounded-2xl shadow-lg">
          <BrandLogo size="md" />
          <div>
            <div className="text-sm sm:text-base font-black tracking-tight text-white flex items-center gap-1.5">
              Net Zen <span className="text-[#f26522]">Bd</span>
            </div>
            <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
              Digital Software Store
            </div>
          </div>
        </div>

        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-gradient-to-r from-orange-500/20 to-amber-500/25 border border-orange-500/40 text-orange-200 text-xs font-bold shadow-lg shadow-orange-500/10">
          <span className="w-2.5 h-2.5 rounded-full bg-[#f26522] animate-ping" />
          <span>সিস্টেম আপডেট চলছে</span>
        </div>
      </header>

      {/* Main Centered Maintenance Card */}
      <main className="relative z-10 max-w-3xl w-full mx-auto px-4 sm:px-6 py-12">
        <div className="bg-slate-900/90 backdrop-blur-2xl border border-white/15 rounded-[32px] p-6 sm:p-10 shadow-2xl shadow-orange-500/10 space-y-8 relative overflow-hidden">
          {/* Top Glow Accent Bar */}
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-[#f26522] via-amber-400 to-blue-600" />

          {/* Icon + Tag + Title */}
          <div className="flex flex-col items-center text-center space-y-5">
            <div className="relative">
              <div className="absolute inset-0 bg-orange-500 rounded-3xl blur-xl opacity-40 animate-pulse" />
              <div className="relative w-20 h-20 rounded-3xl bg-gradient-to-tr from-orange-600/30 to-amber-500/30 border border-orange-500/50 flex items-center justify-center text-[#f26522] shadow-xl">
                <Wrench className="w-9 h-9 animate-bounce" />
              </div>
            </div>

            {config.reasonTag && (
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-xl bg-orange-500/10 border border-orange-500/30 text-xs font-bold text-orange-300">
                <Sparkles className="w-4 h-4 text-[#f26522]" />
                <span>{config.reasonTag}</span>
              </div>
            )}

            <div className="space-y-2">
              <h1 className="text-2xl sm:text-4xl font-black text-white tracking-tight leading-snug">
                {config.title || 'ওয়েবসাইট আপডেট ও রক্ষণাবেক্ষণের কাজ চলছে'}
              </h1>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl mx-auto whitespace-pre-line font-medium">
                {config.message}
              </p>
            </div>
          </div>

          {/* Schedule Window Info Box */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-slate-950/70 border border-white/10 rounded-2xl p-4 text-xs">
            <div className="space-y-1 p-2 text-center sm:text-left">
              <div className="text-slate-400 flex items-center justify-center sm:justify-start gap-1.5 font-medium">
                <CalendarClock className="w-4 h-4 text-[#f26522]" />
                <span>কাজ শুরু</span>
              </div>
              <div className="text-xs sm:text-sm font-bold text-white">{startText}</div>
            </div>

            <div className="space-y-1 p-2 text-center sm:text-left sm:border-x border-white/10">
              <div className="text-slate-400 flex items-center justify-center sm:justify-start gap-1.5 font-medium">
                <Clock className="w-4 h-4 text-emerald-400" />
                <span>চালু হবে</span>
              </div>
              <div className="text-xs sm:text-sm font-bold text-emerald-400">
                {config.endsAt ? endText : 'কাজ শেষ হওয়া মাত্রই'}
              </div>
            </div>

            <div className="space-y-1 p-2 text-center sm:text-left">
              <div className="text-slate-400 flex items-center justify-center sm:justify-start gap-1.5 font-medium">
                <Zap className="w-4 h-4 text-amber-400" />
                <span>সময়কাল</span>
              </div>
              <div className="text-xs sm:text-sm font-bold text-orange-300">
                {formatDurationLabel(config.durationMinutes)}
              </div>
            </div>
          </div>

          {/* Premium Animated Countdown Box */}
          {countdown.hasCountdown ? (
            <div className="space-y-5 bg-gradient-to-b from-slate-950/90 to-slate-950/50 border border-white/10 rounded-3xl p-6 shadow-inner">
              <div className="flex items-center justify-between text-xs font-bold text-slate-300">
                <span className="flex items-center gap-2 text-slate-200">
                  <Clock className="w-4 h-4 text-[#f26522] animate-spin" style={{ animationDuration: '6s' }} />
                  <span>ওয়েবসাইট লাইভ হতে বাকি সময়</span>
                </span>
                <span className="font-mono bg-orange-500/20 text-orange-300 px-2.5 py-1 rounded-lg border border-orange-500/30 tabular-nums">
                  {countdown.progressPercent}% সম্পন্ন
                </span>
              </div>

              <div
                className={`grid ${
                  countdown.days > 0 ? 'grid-cols-4' : 'grid-cols-3'
                } gap-3 sm:gap-4`}
              >
                {countdown.days > 0 && (
                  <div className="bg-gradient-to-b from-slate-900 to-slate-950 border border-white/15 rounded-2xl py-5 px-3 text-center space-y-1 shadow-lg">
                    <div className="text-3xl sm:text-5xl font-black font-mono text-white tabular-nums tracking-tight">
                      {padTwo(countdown.days)}
                    </div>
                    <div className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">দিন</div>
                  </div>
                )}

                <div className="bg-gradient-to-b from-slate-900 to-slate-950 border border-white/15 rounded-2xl py-5 px-3 text-center space-y-1 shadow-lg">
                  <div className="text-3xl sm:text-5xl font-black font-mono text-white tabular-nums tracking-tight">
                    {padTwo(countdown.hours)}
                  </div>
                  <div className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">ঘণ্টা</div>
                </div>

                <div className="bg-gradient-to-b from-slate-900 to-slate-950 border border-white/15 rounded-2xl py-5 px-3 text-center space-y-1 shadow-lg">
                  <div className="text-3xl sm:text-5xl font-black font-mono text-white tabular-nums tracking-tight">
                    {padTwo(countdown.minutes)}
                  </div>
                  <div className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">মিনিট</div>
                </div>

                <div className="bg-gradient-to-b from-slate-900 to-slate-950 border border-[#f26522]/50 rounded-2xl py-5 px-3 text-center space-y-1 shadow-lg shadow-orange-500/10">
                  <div className="text-3xl sm:text-5xl font-black font-mono text-[#f26522] tabular-nums tracking-tight animate-pulse">
                    {padTwo(countdown.seconds)}
                  </div>
                  <div className="text-[11px] font-extrabold text-orange-300 uppercase tracking-widest">সেকেন্ড</div>
                </div>
              </div>

              {/* Glowing Progress Bar */}
              <div className="w-full h-3 rounded-full bg-white/5 p-0.5 border border-white/10 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#f26522] via-amber-400 to-emerald-400 transition-all duration-700 shadow-sm"
                  style={{ width: `${Math.max(5, countdown.progressPercent)}%` }}
                />
              </div>

              <p className="text-center text-xs text-slate-400 font-medium">
                কাউন্টডাউন শেষ হওয়ার সাথে সাথেই ওয়েবসাইটটি <strong className="text-emerald-400 font-bold">অটোমেটিক চালু</strong> হয়ে যাবে। পেজ রিফ্রেশ করার প্রয়োজন নেই।
              </p>
            </div>
          ) : (
            <div className="bg-slate-950/80 border border-white/10 rounded-2xl p-6 text-center space-y-2">
              <div className="text-sm font-bold text-orange-300">
                আপডেটের কাজ শেষ হওয়া মাত্রই ওয়েবসাইট লাইভ হবে
              </div>
              <p className="text-xs text-slate-400">
                আমাদের টিম দ্রুত কাজ সম্পন্ন করার জন্য কাজ করছে। কিছুক্ষণ পর আবার ভিজিট করুন।
              </p>
            </div>
          )}

          {/* Support CTA Button */}
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              type="button"
              onClick={onOpenWhatsApp}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 bg-gradient-to-r from-[#25D366] to-[#1ebe5d] hover:opacity-95 text-slate-950 font-black text-xs sm:text-sm px-7 py-4 rounded-2xl shadow-xl shadow-emerald-500/20 transition-all hover:scale-[1.02]"
            >
              <MessageCircle className="w-5 h-5 fill-current" />
              <span>জরুরি প্রয়োজনে WhatsApp-এ যোগাযোগ করুন (01307789447)</span>
            </button>
          </div>
        </div>
      </main>

      {/* Bottom Footer + Admin Recovery Bar */}
      <footer className="relative z-10 max-w-5xl w-full mx-auto px-4 sm:px-6 pb-8 pt-2 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400 border-t border-white/10">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span>© 2026 Net Zen Bd · আপনার ধৈর্য ও সহযোগিতার জন্য ধন্যবাদ</span>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {isAdmin ? (
            <>
              {onEnterAdmin && (
                <button
                  type="button"
                  onClick={onEnterAdmin}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold transition-all shadow-lg"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>এডমিন প্যানেলে যান</span>
                </button>
              )}
              {onDisableMaintenance && (
                <button
                  type="button"
                  onClick={onDisableMaintenance}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold transition-all shadow-lg"
                >
                  <Power className="w-4 h-4" />
                  <span>এখনই সাইট চালু করুন</span>
                </button>
              )}
            </>
          ) : user ? (
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10 font-semibold transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Switch Account ({user.email})</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onAdminLogin}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10 font-semibold transition-colors"
            >
              <Lock className="w-3.5 h-3.5 text-[#f26522]" />
              <span>Admin Access</span>
            </button>
          )}
        </div>
      </footer>
    </div>
  );
};

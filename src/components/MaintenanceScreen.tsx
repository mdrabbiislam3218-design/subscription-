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
  CalendarClock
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
    <div className="min-h-screen bg-[#0b0e14] text-white relative overflow-hidden flex flex-col justify-between">
      {/* Subtle radial glow backdrop */}
      <div
        className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 w-[780px] h-[420px] rounded-full opacity-20 blur-3xl"
        style={{ background: 'radial-gradient(circle, #f26522 0%, transparent 70%)' }}
      />
      <div
        className="pointer-events-none absolute bottom-0 right-0 w-[420px] h-[320px] rounded-full opacity-10 blur-3xl"
        style={{ background: 'radial-gradient(circle, #2563eb 0%, transparent 70%)' }}
      />

      {/* Top Brand Header */}
      <header className="relative z-10 max-w-4xl w-full mx-auto px-4 sm:px-6 pt-6 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <BrandLogo size="md" />
          <div>
            <div className="text-base font-extrabold tracking-tight text-white">Net Zen Bd</div>
            <div className="text-[11px] text-slate-400">Govt Verified Authentic Digital Store</div>
          </div>
        </div>

        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#f26522]/15 border border-[#f26522]/30 text-[#ff8b54] text-xs font-bold">
          <span className="w-2 h-2 rounded-full bg-[#f26522] animate-pulse" />
          <span>মেইনটেন্যান্স মোড চালু</span>
        </div>
      </header>

      {/* Main Centered Maintenance Card */}
      <main className="relative z-10 max-w-3xl w-full mx-auto px-4 sm:px-6 py-10">
        <div className="bg-[#121722]/95 border border-white/10 rounded-3xl p-6 sm:p-10 shadow-2xl space-y-8">
          {/* Icon + Tag */}
          <div className="flex flex-col items-center text-center space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-[#f26522]/15 border border-[#f26522]/30 flex items-center justify-center text-[#f26522] shadow-lg shadow-orange-500/10">
              <Wrench className="w-8 h-8 animate-pulse" />
            </div>

            {config.reasonTag && (
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white/5 border border-white/10 text-xs font-semibold text-orange-300">
                <Sparkles className="w-3.5 h-3.5 text-[#f26522]" />
                <span>{config.reasonTag}</span>
              </div>
            )}

            <h1 className="text-2xl sm:text-3xl font-extrabold text-white leading-snug">
              {config.title || 'ওয়েবসাইট আপডেট ও রক্ষণাবেক্ষণের কাজ চলছে'}
            </h1>

            <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl whitespace-pre-line">
              {config.message}
            </p>
          </div>

          {/* Schedule Window Card */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-[#0b0e14] border border-white/10 rounded-2xl p-4 text-xs">
            <div className="space-y-1 p-2">
              <div className="text-slate-400 flex items-center gap-1.5 font-medium">
                <CalendarClock className="w-3.5 h-3.5 text-[#f26522]" />
                <span>কাজ শুরু হয়েছে</span>
              </div>
              <div className="text-sm font-bold text-white">{startText}</div>
            </div>

            <div className="space-y-1 p-2 sm:border-x border-white/10">
              <div className="text-slate-400 flex items-center gap-1.5 font-medium">
                <Clock className="w-3.5 h-3.5 text-emerald-400" />
                <span>পুনরায় চালু হবে</span>
              </div>
              <div className="text-sm font-bold text-emerald-400">
                {config.endsAt ? endText : 'কাজ শেষ হওয়া মাত্রই'}
              </div>
            </div>

            <div className="space-y-1 p-2">
              <div className="text-slate-400 font-medium">আনুমানিক সময়কাল</div>
              <div className="text-sm font-bold text-orange-300">
                {formatDurationLabel(config.durationMinutes)}
              </div>
            </div>
          </div>

          {/* Live Countdown */}
          {countdown.hasCountdown ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span className="font-semibold text-slate-200 flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-[#f26522]" />
                  <span>ওয়েবসাইট চালু হতে বাকি সময়</span>
                </span>
                <span className="tabular-nums font-semibold text-orange-300">
                  {countdown.progressPercent}% সম্পন্ন
                </span>
              </div>

              <div
                className={`grid ${
                  countdown.days > 0 ? 'grid-cols-4' : 'grid-cols-3'
                } gap-3 sm:gap-4`}
              >
                {countdown.days > 0 && (
                  <div className="bg-[#0b0e14] border border-white/10 rounded-2xl py-4 px-2 text-center space-y-1">
                    <div className="text-2xl sm:text-4xl font-extrabold font-mono text-white tabular-nums">
                      {padTwo(countdown.days)}
                    </div>
                    <div className="text-[11px] font-semibold text-slate-400">দিন</div>
                  </div>
                )}

                <div className="bg-[#0b0e14] border border-white/10 rounded-2xl py-4 px-2 text-center space-y-1">
                  <div className="text-2xl sm:text-4xl font-extrabold font-mono text-white tabular-nums">
                    {padTwo(countdown.hours)}
                  </div>
                  <div className="text-[11px] font-semibold text-slate-400">ঘণ্টা</div>
                </div>

                <div className="bg-[#0b0e14] border border-white/10 rounded-2xl py-4 px-2 text-center space-y-1">
                  <div className="text-2xl sm:text-4xl font-extrabold font-mono text-white tabular-nums">
                    {padTwo(countdown.minutes)}
                  </div>
                  <div className="text-[11px] font-semibold text-slate-400">মিনিট</div>
                </div>

                <div className="bg-[#0b0e14] border border-[#f26522]/40 rounded-2xl py-4 px-2 text-center space-y-1 shadow-inner shadow-orange-500/5">
                  <div className="text-2xl sm:text-4xl font-extrabold font-mono text-[#f26522] tabular-nums">
                    {padTwo(countdown.seconds)}
                  </div>
                  <div className="text-[11px] font-semibold text-orange-300">সেকেন্ড</div>
                </div>
              </div>

              {/* Progress bar */}
              <div className="w-full h-2 rounded-full bg-white/5 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#f26522] to-amber-400 transition-all duration-700"
                  style={{ width: `${Math.max(4, countdown.progressPercent)}%` }}
                />
              </div>

              <p className="text-center text-xs text-slate-400">
                কাউন্টডাউন শেষ হলে ওয়েবসাইটটি <strong className="text-emerald-400">অটোমেটিক চালু</strong> হয়ে যাবে — পেজ রিফ্রেশ করার প্রয়োজন নেই।
              </p>
            </div>
          ) : (
            <div className="bg-[#0b0e14] border border-white/10 rounded-2xl p-5 text-center space-y-1.5">
              <div className="text-sm font-bold text-orange-300">
                আপডেট কাজ সম্পন্ন হওয়া মাত্রই ওয়েবসাইট চালু হবে
              </div>
              <p className="text-xs text-slate-400">
                আমাদের টিম দ্রুত কাজ শেষ করার চেষ্টা করছে। অনুগ্রহ করে কিছুক্ষণ পর আবার ভিজিট করুন।
              </p>
            </div>
          )}

          {/* Support CTA */}
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              type="button"
              onClick={onOpenWhatsApp}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#1ebe5d] text-slate-950 font-extrabold text-xs sm:text-sm px-6 py-3.5 rounded-xl shadow-lg transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>জরুরি সাপোর্টের জন্য WhatsApp করুন (01307789447)</span>
            </button>
          </div>
        </div>
      </main>

      {/* Bottom Footer + Subtle Admin Recovery Bar */}
      <footer className="relative z-10 max-w-4xl w-full mx-auto px-4 sm:px-6 pb-6 pt-2 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
        <div>© 2026 Net Zen Bd · আপনার অপেক্ষার জন্য আন্তরিক ধন্যবাদ</div>

        <div className="flex flex-wrap items-center gap-2">
          {isAdmin ? (
            <>
              {onEnterAdmin && (
                <button
                  type="button"
                  onClick={onEnterAdmin}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-bold transition-colors"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>এডমিন প্যানেলে যান</span>
                </button>
              )}
              {onDisableMaintenance && (
                <button
                  type="button"
                  onClick={onDisableMaintenance}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold transition-colors"
                >
                  <Power className="w-3.5 h-3.5" />
                  <span>এখনই সাইট চালু করুন</span>
                </button>
              )}
            </>
          ) : user ? (
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10 font-semibold transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Switch Account ({user.email})</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onAdminLogin}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10 font-semibold transition-colors"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Admin Access</span>
            </button>
          )}
        </div>
      </footer>
    </div>
  );
};

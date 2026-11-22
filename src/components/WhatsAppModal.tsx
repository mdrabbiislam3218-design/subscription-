import React, { useState } from 'react';
import { MessageCircle, X, Send, ShieldCheck, Copy, Check, ExternalLink } from 'lucide-react';

export const WHATSAPP_SUPPORT_NUMBER = '01307789447';
export const WHATSAPP_INTL_NUMBER = '8801307789447';

interface WhatsAppModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const WhatsAppModal: React.FC<WhatsAppModalProps> = ({ isOpen, onClose }) => {
  const [message, setMessage] = useState('');
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const waUrl = `https://wa.me/${WHATSAPP_INTL_NUMBER}?text=${encodeURIComponent(
    message.trim() || 'Hello Net Zen Bd, I need assistance with my order.'
  )}`;

  const handleCopyNumber = () => {
    navigator.clipboard.writeText(WHATSAPP_SUPPORT_NUMBER);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-md w-full overflow-hidden shadow-2xl">
        {/* WhatsApp Header */}
        <div className="bg-emerald-600 text-white p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
              <MessageCircle className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="font-bold text-base">Net Zen Bd Support</h3>
              <p className="text-xs text-emerald-100">
                WhatsApp · {WHATSAPP_SUPPORT_NUMBER}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full hover:bg-emerald-700 text-white transition-colors"
            aria-label="Close WhatsApp Modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Chat Body */}
        <div className="p-6 space-y-4">
          <div className="bg-emerald-50 dark:bg-emerald-950/40 p-4 rounded-2xl border border-emerald-200 dark:border-emerald-900/50 text-xs text-emerald-900 dark:text-emerald-200 space-y-1">
            <div className="font-bold">Assalamu Alaikum!</div>
            <p>
              Welcome to Net Zen Bd 24/7 WhatsApp support. Contact us anytime for payment verification, license keys, or account assistance.
            </p>
          </div>

          {/* Direct Copyable Number Box */}
          <div className="flex items-center justify-between gap-3 bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-2xl px-4 py-3">
            <div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                Official WhatsApp Number
              </div>
              <div className="text-base font-extrabold font-mono text-slate-900 dark:text-white tabular-nums select-all">
                {WHATSAPP_SUPPORT_NUMBER}
              </div>
            </div>
            <button
              type="button"
              onClick={handleCopyNumber}
              className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-emerald-500 flex items-center gap-1.5 transition-colors shrink-0"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
          </div>

          <div className="space-y-3">
            <textarea
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Type your question or TrxID (e.g. Need help with Windows 11 key / TrxID)..."
              className="w-full bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 p-3 rounded-xl text-xs border border-transparent focus:border-emerald-500 outline-none resize-none"
            />
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setTimeout(onClose, 300)}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-3 rounded-xl text-xs transition-colors flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20"
            >
              <Send className="w-4 h-4" />
              <span>Start WhatsApp Chat ({WHATSAPP_SUPPORT_NUMBER})</span>
              <ExternalLink className="w-3.5 h-3.5 opacity-80" />
            </a>
          </div>

          <div className="text-center text-[11px] text-slate-500 dark:text-slate-400 flex items-center justify-center gap-1.5 tabular-nums">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
            <span>Official WhatsApp Support Line: +880 {WHATSAPP_SUPPORT_NUMBER.slice(1, 5)}-{WHATSAPP_SUPPORT_NUMBER.slice(5)}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

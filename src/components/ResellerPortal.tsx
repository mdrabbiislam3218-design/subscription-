import React, { useState } from 'react';
import { Briefcase, ShieldCheck, Zap, CheckCircle2, MessageCircle } from 'lucide-react';

interface ResellerPortalProps {
  onOpenWhatsApp: () => void;
}

export const ResellerPortal: React.FC<ResellerPortalProps> = ({ onOpenWhatsApp }) => {
  const [submitted, setSubmitted] = useState(false);
  const [name, setName] = useState('');
  const [shopName, setShopName] = useState('');
  const [phone, setPhone] = useState('');
  const [volume, setVolume] = useState('10-50 keys / month');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-12 space-y-12">
      
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-blue-900 to-indigo-950 text-white rounded-3xl p-8 sm:p-12 shadow-2xl space-y-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="inline-flex items-center gap-2 bg-blue-500/20 border border-blue-400/30 px-3.5 py-1.5 rounded-full text-xs font-semibold text-blue-300">
          <Briefcase className="w-4 h-4 text-blue-400" />
          <span>B2B Wholesale & Reseller Program</span>
        </div>

        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
          Start Your Digital Software Reselling Business in Bangladesh
        </h1>

        <p className="text-sm sm:text-base text-slate-300 max-w-2xl leading-relaxed">
          Join hundreds of successful online store owners, tech shops, and freelancers across Dhaka, Chittagong, Sylhet, and all over Bangladesh. Get exclusive wholesale rates on Windows licenses, Office, VPNs, and AI accounts.
        </p>

        <div className="flex flex-wrap gap-4 pt-2">
          <button
            onClick={onOpenWhatsApp}
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-6 py-3 rounded-xl text-sm shadow-lg flex items-center gap-2 transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Chat with Reseller Manager</span>
          </button>
        </div>
      </div>

      {/* Benefits Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-3xl space-y-3 shadow-sm">
          <div className="w-12 h-12 bg-blue-50 dark:bg-blue-950 text-blue-600 rounded-2xl flex items-center justify-center font-bold">
            01
          </div>
          <h3 className="font-bold text-slate-900 dark:text-white text-lg">Wholesale Pricing</h3>
          <p className="text-xs text-slate-500 leading-relaxed">
            Get up to 40% discount on bulk purchases of Windows 11, Office 2021, and subscription accounts.
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-3xl space-y-3 shadow-sm">
          <div className="w-12 h-12 bg-indigo-50 dark:bg-indigo-950 text-indigo-600 rounded-2xl flex items-center justify-center font-bold">
            02
          </div>
          <h3 className="font-bold text-slate-900 dark:text-white text-lg">Instant Key Delivery API</h3>
          <p className="text-xs text-slate-500 leading-relaxed">
            Automated key generation and priority stock availability 24/7 so your customers never wait.
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-3xl space-y-3 shadow-sm">
          <div className="w-12 h-12 bg-emerald-50 dark:bg-emerald-950 text-emerald-600 rounded-2xl flex items-center justify-center font-bold">
            03
          </div>
          <h3 className="font-bold text-slate-900 dark:text-white text-lg">Dedicated Support</h3>
          <p className="text-xs text-slate-500 leading-relaxed">
            Priority VIP WhatsApp group and support line for fast activation issue resolution.
          </p>
        </div>
      </div>

      {/* Reseller Application Form */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 sm:p-12 shadow-sm max-w-2xl mx-auto">
        <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Apply for Reseller Account</h3>
        <p className="text-xs text-slate-500 mb-6">Fill out the quick form below and our B2B manager will approve your account within 1 hour.</p>

        {submitted ? (
          <div className="bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 p-6 rounded-2xl text-center space-y-3">
            <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
            <h4 className="font-bold text-emerald-900 dark:text-emerald-200 text-lg">Application Submitted Successfully!</h4>
            <p className="text-xs text-emerald-700 dark:text-emerald-300">
              Our reseller manager will contact you on WhatsApp ({phone}) shortly with your wholesale catalog & login credentials.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Your Full Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Naimul Islam"
                className="w-full bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-3.5 py-2.5 rounded-xl text-sm border border-transparent focus:border-blue-500 outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Store / Page Name</label>
              <input
                type="text"
                required
                value={shopName}
                onChange={(e) => setShopName(e.target.value)}
                placeholder="Digital BD Store"
                className="w-full bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-3.5 py-2.5 rounded-xl text-sm border border-transparent focus:border-blue-500 outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">WhatsApp Phone Number</label>
              <input
                type="text"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="017xxxxxxxx"
                className="w-full bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-3.5 py-2.5 rounded-xl text-sm border border-transparent focus:border-blue-500 outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Expected Monthly Volume</label>
              <select
                value={volume}
                onChange={(e) => setVolume(e.target.value)}
                className="w-full bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-3.5 py-2.5 rounded-xl text-sm border border-transparent focus:border-blue-500 outline-none"
              >
                <option>10-50 keys / month</option>
                <option>50-200 keys / month</option>
                <option>200+ keys / month</option>
              </select>
            </div>

            <button
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3.5 rounded-xl text-sm transition-colors shadow-lg shadow-blue-500/20"
            >
              Submit Reseller Application
            </button>
          </form>
        )}
      </div>

    </div>
  );
};

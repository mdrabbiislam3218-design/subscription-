import React, { useState } from 'react';
import { ShoppingBag, Search, Sun, Moon, Menu, X, ShieldCheck, MessageCircle, User, Package, Key, Briefcase, BookOpen, Award } from 'lucide-react';
import { CartItem } from '../types';
import { BrandLogo } from './BrandLogo';

interface NavbarProps {
  cartItems: CartItem[];
  onOpenCart: () => void;
  onSelectTab: (tab: string) => void;
  currentTab: string;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onOpenWhatsApp: () => void;
  isAdmin: boolean;
  userProfile?: {
    balance: number;
    displayName: string;
    phoneNumber: string;
    email: string;
    isReseller?: boolean;
    shopName?: string;
  } | null;
}

export const Navbar: React.FC<NavbarProps> = ({
  cartItems,
  onOpenCart,
  onSelectTab,
  currentTab,
  searchQuery,
  onSearchChange,
  darkMode,
  onToggleDarkMode,
  onOpenWhatsApp,
  isAdmin,
  userProfile
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const totalCartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <>
      {/* Top Announcement Bar */}
      <div className="bg-blue-600 text-white text-xs py-1.5 px-4 text-center font-medium flex items-center justify-center gap-2">
        <ShieldCheck className="w-4 h-4 shrink-0" />
        <span>Govt Verified Authentic Digital Store · Instant Auto Checkout &amp; 24/7 WhatsApp Support (01307789447)</span>
      </div>

      {/* Main Header / Top Bar Contract */}
      <header className="sticky top-0 z-40 bg-white/90 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
          
          {/* Zone 1: Brand Wordmark */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={() => onSelectTab('shop')}
              className="flex items-center gap-2.5 text-left group focus:outline-none"
            >
              <BrandLogo
                size="lg"
                className="shadow-md shadow-blue-500/15 group-hover:scale-105 transition-transform"
              />
              <div>
                <div className="text-xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-1.5">
                  Net Zen <span className="text-blue-600">Bd</span>
                </div>
                <div className="text-[10px] text-slate-500 dark:text-slate-400 font-medium tracking-wide uppercase">
                  Digital Software & Keys
                </div>
              </div>
            </button>
          </div>

          {/* Search Bar in Desktop Header */}
          <div className="hidden lg:flex flex-1 max-w-md mx-4">
            <div className="relative w-full">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search Windows, Office, ChatGPT, VPN..."
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                className="w-full bg-slate-100 dark:bg-slate-800/80 text-slate-900 dark:text-slate-100 pl-10 pr-4 py-2 text-sm rounded-xl border border-transparent focus:border-blue-500 focus:bg-white dark:focus:bg-slate-900 outline-none transition-all"
              />
            </div>
          </div>

          {/* Zone 2: Navigation Links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-300">
            <button
              onClick={() => onSelectTab('shop')}
              className={`hover:text-blue-600 dark:hover:text-blue-400 transition-colors whitespace-nowrap shrink-0 ${currentTab === 'shop' ? 'text-blue-600 dark:text-blue-400 font-semibold' : ''}`}
            >
              Home
            </button>
            <button
              onClick={() => onSelectTab('shop')}
              className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors whitespace-nowrap shrink-0"
            >
              All Products
            </button>
            <button
              onClick={() => onSelectTab('reseller')}
              className={`hover:text-blue-600 dark:hover:text-blue-400 transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 ${currentTab === 'reseller' ? 'text-blue-600 dark:text-blue-400 font-semibold' : ''}`}
            >
              <Briefcase className="w-3.5 h-3.5" />
              B2B Reseller
            </button>
            <button
              onClick={() => onSelectTab('blog')}
              className={`hover:text-blue-600 dark:hover:text-blue-400 transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 ${currentTab === 'blog' ? 'text-blue-600 dark:text-blue-400 font-semibold' : ''}`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              Guides
            </button>
            <button
              onClick={() => onSelectTab('orders')}
              className={`hover:text-blue-600 dark:hover:text-blue-400 transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 ${currentTab === 'orders' ? 'text-blue-600 dark:text-blue-400 font-semibold' : ''}`}
            >
              <Key className="w-3.5 h-3.5" />
              My Keys &amp; Orders
            </button>
            <button
              onClick={() => onSelectTab('account')}
              className={`hover:text-blue-600 dark:hover:text-blue-400 transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 ${currentTab === 'account' ? 'text-blue-600 dark:text-blue-400 font-semibold' : ''}`}
            >
              <User className="w-3.5 h-3.5" />
              <span>Account</span>
              {userProfile?.isReseller && (
                <span className="inline-flex items-center gap-1 bg-gradient-to-r from-amber-500 to-orange-500 text-white text-[10px] font-extrabold px-2 py-0.5 rounded-full shadow-xs">
                  <Award className="w-3 h-3 text-amber-200" />
                  VIP Reseller
                </span>
              )}
            </button>
            {isAdmin && (
              <button
                onClick={() => onSelectTab('admin')}
                className={`hover:text-blue-600 dark:hover:text-blue-400 transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 bg-blue-50 dark:bg-blue-950/50 text-blue-600 px-3 py-1.5 rounded-lg border border-blue-200 dark:border-blue-900 ${currentTab === 'admin' ? 'font-bold' : ''}`}
              >
                <ShieldCheck className="w-4 h-4" />
                Admin Panel
              </button>
            )}
          </nav>

          {/* Zone 3: Actions & Cart & Theme Toggle */}
          <div className="flex items-center gap-3 shrink-0">
            {/* WhatsApp Quick Button */}
            <button
              onClick={onOpenWhatsApp}
              className="hidden sm:flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-2 rounded-xl text-xs font-semibold shadow-sm transition-colors whitespace-nowrap shrink-0"
            >
              <MessageCircle className="w-4 h-4" />
              <span>WhatsApp</span>
            </button>

            {/* Dark Mode Toggle */}
            <button
              onClick={onToggleDarkMode}
              className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
              aria-label="Toggle theme"
            >
              {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-700" />}
            </button>

            {/* Cart Button */}
            <button
              onClick={onOpenCart}
              className="relative p-2.5 rounded-xl bg-blue-600 text-white hover:bg-blue-700 transition-colors shadow-md shadow-blue-500/20 flex items-center gap-2"
              aria-label="Shopping Cart"
            >
              <ShoppingBag className="w-4 h-4" />
              <span className="hidden sm:inline text-xs font-semibold">Cart</span>
              {totalCartCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-amber-500 text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center shadow-sm animate-pulse">
                  {totalCartCount}
                </span>
              )}
            </button>

            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Search Bar Row */}
        <div className="px-4 pb-3 lg:hidden">
          <div className="relative w-full">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search Windows, Office, ChatGPT, VPN..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 pl-10 pr-4 py-2 text-sm rounded-xl outline-none border border-transparent focus:border-blue-500"
            />
          </div>
        </div>

        {/* Mobile Menu Dropdown */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-4 space-y-3">
            <button
              onClick={() => { onSelectTab('shop'); setMobileMenuOpen(false); }}
              className={`w-full text-left px-3 py-2 rounded-lg text-sm font-medium ${currentTab === 'shop' ? 'bg-blue-50 dark:bg-blue-950/50 text-blue-600' : 'text-slate-700 dark:text-slate-300'}`}
            >
              Home & Storefront
            </button>
            <button
              onClick={() => { onSelectTab('reseller'); setMobileMenuOpen(false); }}
              className={`w-full text-left px-3 py-2 rounded-lg text-sm font-medium flex items-center gap-2 ${currentTab === 'reseller' ? 'bg-blue-50 dark:bg-blue-950/50 text-blue-600' : 'text-slate-700 dark:text-slate-300'}`}
            >
              <Briefcase className="w-4 h-4" />
              B2B Reseller Portal
            </button>
            <button
              onClick={() => { onSelectTab('blog'); setMobileMenuOpen(false); }}
              className={`w-full text-left px-3 py-2 rounded-lg text-sm font-medium flex items-center gap-2 ${currentTab === 'blog' ? 'bg-blue-50 dark:bg-blue-950/50 text-blue-600' : 'text-slate-700 dark:text-slate-300'}`}
            >
              <BookOpen className="w-4 h-4" />
              Activation Guides & Blog
            </button>
            <button
              onClick={() => { onSelectTab('orders'); setMobileMenuOpen(false); }}
              className={`w-full text-left px-3 py-2 rounded-lg text-sm font-medium flex items-center gap-2 ${currentTab === 'orders' ? 'bg-blue-50 dark:bg-blue-950/50 text-blue-600' : 'text-slate-700 dark:text-slate-300'}`}
            >
              <Key className="w-4 h-4" />
              My Keys &amp; Orders
            </button>
            <button
              onClick={() => { onSelectTab('account'); setMobileMenuOpen(false); }}
              className={`w-full text-left px-3 py-2 rounded-lg text-sm font-medium flex items-center justify-between ${currentTab === 'account' ? 'bg-blue-50 dark:bg-blue-950/50 text-blue-600' : 'text-slate-700 dark:text-slate-300'}`}
            >
              <span className="flex items-center gap-2">
                <User className="w-4 h-4" />
                My Account
              </span>
              {userProfile?.isReseller && (
                <span className="inline-flex items-center gap-1 bg-gradient-to-r from-amber-500 to-orange-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                  <Award className="w-3 h-3 text-amber-200" />
                  VIP Reseller
                </span>
              )}
            </button>
            {isAdmin && (
              <button
                onClick={() => { onSelectTab('admin'); setMobileMenuOpen(false); }}
                className={`w-full text-left px-3 py-2 rounded-lg text-sm font-medium flex items-center gap-2 bg-blue-600 text-white`}
              >
                <ShieldCheck className="w-4 h-4" />
                Admin Panel (Control Panel)
              </button>
            )}
            <button
              onClick={() => { onOpenWhatsApp(); setMobileMenuOpen(false); }}
              className="w-full text-left px-3 py-2 rounded-lg text-sm font-medium flex items-center gap-2 bg-emerald-600 text-white"
            >
              <MessageCircle className="w-4 h-4" />
              Chat on WhatsApp (01307789447)
            </button>
          </div>
        )}
      </header>

      {/* Mobile Bottom Navigation Bar */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 px-2 py-2 flex items-center justify-around shadow-lg">
        <button
          onClick={() => onSelectTab('shop')}
          className={`flex flex-col items-center gap-1 text-[11px] font-medium ${currentTab === 'shop' ? 'text-blue-600 dark:text-blue-400' : 'text-slate-500 dark:text-slate-400'}`}
        >
          <div className="p-1">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <span>Home</span>
        </button>

        <button
          onClick={onOpenWhatsApp}
          className="flex flex-col items-center gap-1 text-[11px] font-medium text-emerald-600"
        >
          <div className="p-1">
            <MessageCircle className="w-5 h-5" />
          </div>
          <span>WhatsApp</span>
        </button>

        <button
          onClick={onOpenCart}
          className="relative -top-4 bg-blue-600 text-white p-3 rounded-full shadow-xl shadow-blue-500/30 flex items-center justify-center hover:bg-blue-700 transition-transform active:scale-95"
          aria-label="Open Cart"
        >
          <ShoppingBag className="w-6 h-6" />
          {totalCartCount > 0 && (
            <span className="absolute -top-1 -right-1 bg-amber-500 text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center shadow">
              {totalCartCount}
            </span>
          )}
        </button>

        <button
          onClick={() => onSelectTab('orders')}
          className={`flex flex-col items-center gap-1 text-[11px] font-medium ${currentTab === 'orders' ? 'text-blue-600 dark:text-blue-400' : 'text-slate-500 dark:text-slate-400'}`}
        >
          <div className="p-1">
            <Package className="w-5 h-5" />
          </div>
          <span>Orders</span>
        </button>

        {isAdmin ? (
          <button
            onClick={() => onSelectTab('admin')}
            className={`flex flex-col items-center gap-1 text-[11px] font-medium ${currentTab === 'admin' ? 'text-blue-600 dark:text-blue-400 font-bold' : 'text-slate-500 dark:text-slate-400'}`}
          >
            <div className="p-1 bg-blue-100 dark:bg-blue-950 text-blue-600 rounded-lg">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <span>Admin</span>
          </button>
        ) : (
          <button
            onClick={() => onSelectTab('account')}
            className={`relative flex flex-col items-center gap-1 text-[11px] font-medium ${currentTab === 'account' ? 'text-blue-600 dark:text-blue-400' : 'text-slate-500 dark:text-slate-400'}`}
          >
            <div className="relative p-1">
              <User className="w-5 h-5" />
              {userProfile?.isReseller && (
                <Award className="absolute -top-1 -right-1 w-3.5 h-3.5 text-amber-500 fill-amber-400" />
              )}
            </div>
            <span className="flex items-center gap-0.5">
              Account
              {userProfile?.isReseller && (
                <span className="text-[9px] font-bold text-amber-600 dark:text-amber-400">VIP</span>
              )}
            </span>
          </button>
        )}
      </div>
    </>
  );
};

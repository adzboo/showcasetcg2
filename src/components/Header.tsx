import React from 'react';
import { Currency, SubscriptionTier } from '../types';
import { QrCode, Store, TrendingUp, Sparkles, Shield, DollarSign } from 'lucide-react';
import { Logo } from './Logo';

interface HeaderProps {
  activeTab: 'overview' | 'vendor' | 'customer';
  setActiveTab: (tab: 'overview' | 'vendor' | 'customer') => void;
  currency: Currency;
  setCurrency: (currency: Currency) => void;
  tier: SubscriptionTier;
  setTier: (tier: SubscriptionTier) => void;
  onOpenScanner: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  currency,
  setCurrency,
  tier,
  setTier,
  onOpenScanner,
}) => {
  return (
    <header className="border-b border-blue-900/50 bg-slate-950/90 backdrop-blur-md sticky top-0 z-40 w-full max-w-full">
      <div className="h-16 px-3 sm:px-6 lg:px-8 flex items-center justify-between w-full max-w-full">
        <div className="flex items-center space-x-2 sm:space-x-3 cursor-pointer group shrink-0" onClick={() => setActiveTab('overview')}>
          <Logo className="h-9 sm:h-10 w-auto transition-transform group-hover:scale-105" compact showTagline={true} />
          <span className="hidden xl:inline-block text-[10px] font-semibold tracking-wider text-blue-400 uppercase bg-blue-950/60 border border-blue-800/50 px-2 py-0.5 rounded ml-1">
            SHOWCASE OS
          </span>
        </div>

        {/* Desktop Navigation */}
        <nav className="hidden lg:flex items-center space-x-1 sm:space-x-2 text-sm font-medium">
          <button
            onClick={() => setActiveTab('overview')}
            className={`px-3 py-1.5 rounded-lg transition-colors flex items-center space-x-1.5 ${
              activeTab === 'overview'
                ? 'text-white bg-blue-900/40 border border-blue-500/30'
                : 'text-blue-200/70 hover:text-white hover:bg-slate-900/60'
            }`}
          >
            <Sparkles className="w-4 h-4 text-blue-400" />
            <span>Overview</span>
          </button>

          <button
            onClick={() => setActiveTab('vendor')}
            className={`px-3 py-1.5 rounded-lg transition-colors flex items-center space-x-1.5 ${
              activeTab === 'vendor'
                ? 'text-white bg-blue-900/40 border border-blue-500/30'
                : 'text-blue-200/70 hover:text-white hover:bg-slate-900/60'
            }`}
          >
            <QrCode className="w-4 h-4 text-blue-400" />
            <span>Vendor Portal</span>
          </button>

          <button
            onClick={() => setActiveTab('customer')}
            className={`px-3 py-1.5 rounded-lg transition-colors flex items-center space-x-1.5 ${
              activeTab === 'customer'
                ? 'text-white bg-blue-900/40 border border-blue-500/30'
                : 'text-blue-200/70 hover:text-white hover:bg-slate-900/60'
            }`}
          >
            <Store className="w-4 h-4 text-emerald-400" />
            <span>Marketplace</span>
          </button>
        </nav>

        <div className="flex items-center space-x-2 sm:space-x-3 text-sm font-medium shrink-0">
          {/* Currency selector */}
          <div className="flex items-center space-x-1 bg-slate-900/80 border border-blue-900/50 rounded-lg p-1 text-[11px] sm:text-xs">
            {(['USD', 'GBP', 'EUR'] as Currency[]).map((curr) => (
              <button
                key={curr}
                onClick={() => setCurrency(curr)}
                className={`px-1.5 sm:px-2 py-0.5 rounded transition-all font-mono font-bold ${
                  currency === curr
                    ? 'bg-blue-600 text-white shadow'
                    : 'text-blue-300/60 hover:text-white'
                }`}
              >
                {curr}
              </button>
            ))}
          </div>

          {/* Tier badge toggle */}
          <div className="hidden md:flex items-center space-x-1 bg-slate-900/80 border border-blue-900/50 rounded-lg p-1 text-xs">
            <Shield className="w-3.5 h-3.5 text-blue-400 ml-1" />
            {(['Free', 'Basic', 'Pro'] as SubscriptionTier[]).map((t) => (
              <button
                key={t}
                onClick={() => setTier(t)}
                className={`px-2 py-0.5 rounded transition-all font-semibold ${
                  tier === t
                    ? 'bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow'
                    : 'text-blue-300/60 hover:text-white'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Mobile Navigation Sub-bar */}
      <div className="flex lg:hidden items-center justify-around border-t border-blue-900/40 bg-slate-950/95 px-2 py-1.5 text-xs font-semibold overflow-x-auto w-full max-w-full">
        <button
          onClick={() => setActiveTab('overview')}
          className={`px-2.5 py-1 rounded-lg transition-colors flex items-center space-x-1 shrink-0 ${
            activeTab === 'overview'
              ? 'text-white bg-blue-900/60 border border-blue-500/40 font-bold'
              : 'text-blue-200/70 hover:text-white'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5 text-blue-400" />
          <span>Overview</span>
        </button>

        <button
          onClick={() => setActiveTab('vendor')}
          className={`px-2.5 py-1 rounded-lg transition-colors flex items-center space-x-1 shrink-0 ${
            activeTab === 'vendor'
              ? 'text-white bg-blue-900/60 border border-blue-500/40 font-bold'
              : 'text-blue-200/70 hover:text-white'
          }`}
        >
          <QrCode className="w-3.5 h-3.5 text-cyan-400" />
          <span>Vendor Portal</span>
        </button>

        <button
          onClick={() => setActiveTab('customer')}
          className={`px-2.5 py-1 rounded-lg transition-colors flex items-center space-x-1 shrink-0 ${
            activeTab === 'customer'
              ? 'text-white bg-blue-900/60 border border-blue-500/40 font-bold'
              : 'text-blue-200/70 hover:text-white'
          }`}
        >
          <Store className="w-3.5 h-3.5 text-emerald-400" />
          <span>Marketplace</span>
        </button>
      </div>
    </header>
  );
};

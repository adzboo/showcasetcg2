import React from 'react';
import { SubscriptionTier } from '../types';
import { ArrowRight, Sparkles, ShieldCheck, QrCode, Store } from 'lucide-react';

interface HeroLandingProps {
  onSelectVendor: () => void;
  onSelectCustomer: () => void;
  onOpenScanner: () => void;
  tier: SubscriptionTier;
  setTier: (tier: SubscriptionTier) => void;
}

export const HeroLanding: React.FC<HeroLandingProps> = ({
  onSelectVendor,
  onSelectCustomer,
  onOpenScanner,
  tier,
  setTier,
}) => {
  return (
    <div className="p-4 sm:p-8 lg:p-12 flex flex-col justify-center space-y-6 sm:space-y-8 bg-gradient-to-b from-blue-950/20 to-transparent w-full max-w-full min-w-0 overflow-hidden">
      <div>
        <div className="inline-flex items-center space-x-2 px-3 py-1 bg-blue-950/80 border border-blue-500/30 rounded-full mb-3 text-xs font-semibold text-blue-300">
          <Sparkles className="w-3.5 h-3.5 text-blue-400 shrink-0" />
          <span>DIGITAL SHOWCASE & AI SCANNING</span>
        </div>
        <h1 className="text-2xl sm:text-4xl lg:text-5xl font-extrabold leading-tight mb-3 font-heading break-words">
          The Future of <span className="text-blue-400 bg-gradient-to-r from-blue-400 to-cyan-300 bg-clip-text text-transparent">TCG Showcasing</span>
        </h1>
        <p className="text-blue-200/70 text-sm sm:text-base lg:text-lg leading-relaxed">
          Digitally scan, price, and sell your Pokémon collection. Powered by Gemini AI vision for millisecond card recognition.
        </p>
      </div>

      <div className="space-y-3 sm:space-y-4">
        {/* Vendor Portal Card */}
        <div
          onClick={onSelectVendor}
          className="p-4 sm:p-6 bg-slate-900/60 border border-blue-800/40 rounded-2xl cursor-pointer hover:border-blue-400/60 hover:bg-slate-900/90 transition-all group shadow-lg hover:shadow-blue-500/10"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold uppercase tracking-widest text-blue-400 flex items-center space-x-1">
              <QrCode className="w-3.5 h-3.5 mr-1" />
              Vendor Portal
            </span>
            <ArrowRight className="w-5 h-5 text-blue-400 group-hover:translate-x-1.5 transition-transform shrink-0" />
          </div>
          <h3 className="text-base sm:text-xl font-bold mb-1 text-white font-heading">
            Register or Log in as a Vendor
          </h3>
          <p className="text-xs sm:text-sm text-blue-200/60">
            Manage binders, set prices, and generate QR codes for your digital showcase.
          </p>
        </div>

        {/* Customer Entry Card */}
        <div
          onClick={onSelectCustomer}
          className="p-4 sm:p-6 bg-slate-900/60 border border-blue-800/40 rounded-2xl cursor-pointer hover:border-emerald-400/60 hover:bg-slate-900/90 transition-all group shadow-lg hover:shadow-emerald-500/10"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold uppercase tracking-widest text-emerald-400 flex items-center space-x-1">
              <Store className="w-3.5 h-3.5 mr-1" />
              Customer Entry
            </span>
            <ArrowRight className="w-5 h-5 text-emerald-400 group-hover:translate-x-1.5 transition-transform shrink-0" />
          </div>
          <h3 className="text-base sm:text-xl font-bold mb-1 text-white font-heading">
            Browse Vendor Binders
          </h3>
          <p className="text-xs sm:text-sm text-blue-200/60">
            Scan vendor QR codes to browse showcased collections and buy instantly or place holds.
          </p>
        </div>
      </div>

      {/* Subscription Tier Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-blue-900/40">
        <div className="flex flex-col">
          <span className="text-[10px] font-bold text-blue-400 uppercase tracking-widest mb-1 flex items-center">
            <ShieldCheck className="w-3 h-3 mr-1 shrink-0" />
            Subscription Tier
          </span>
          <div className="flex space-x-2">
            {(['Free', 'Basic', 'Pro'] as SubscriptionTier[]).map((t) => (
              <button
                key={t}
                onClick={() => setTier(t)}
                className={`px-3 py-1 text-[10px] rounded-full border transition-all ${
                  tier === t
                    ? 'bg-blue-500/30 text-blue-200 border-blue-400 font-bold shadow-sm'
                    : 'bg-slate-900/80 text-slate-400 border-slate-800 hover:text-white'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        <div className="text-left sm:text-right text-[11px] text-blue-300/50">
          <div>Unlocked Features: <span className="text-white font-semibold">{tier === 'Pro' ? 'Unlimited Binders + Gemini 2.5' : tier === 'Basic' ? '3 Binders + Auto-Pricer' : '1 Binder'}</span></div>
        </div>
      </div>
    </div>
  );
};

import React from 'react';
import { Currency } from '../types';

interface FooterProps {
  currency: Currency;
}

export const Footer: React.FC<FooterProps> = ({ currency }) => {
  return (
    <footer className="py-2.5 sm:py-0 sm:h-12 bg-slate-950 px-3 sm:px-8 flex flex-col sm:flex-row items-center justify-between border-t border-blue-900/30 text-[9px] sm:text-[10px] uppercase tracking-wider text-blue-200/40 shrink-0 w-full max-w-full overflow-hidden gap-1">
      <div className="flex items-center space-x-1.5 text-center sm:text-left">
        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0"></span>
        <span>&copy; 2026 ShowcaseTCG Labs. All Rights Reserved.</span>
      </div>
      <div className="hidden md:flex items-center space-x-4 lg:space-x-6 italic font-medium">
        <span>Multi-currency: {currency} Selected</span>
        <span className="text-blue-400/60 font-semibold">Real-time Card Lookup Engine</span>
        <span className="bg-blue-950/80 px-2 py-0.5 rounded border border-blue-800/50 text-blue-300">
          Gemini 3.6 AI Vision Integrated
        </span>
      </div>
    </footer>
  );
};

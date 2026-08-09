import React, { useState } from 'react';
import { Binder, VendorUser } from '../types';
import { QrCode, Printer, Copy, Check, Sparkles, Store, Layers, Smartphone, X } from 'lucide-react';

interface QrModalProps {
  isOpen?: boolean;
  vendor?: VendorUser | null;
  binders?: Binder[];
  binder?: Binder | null;
  onClose: () => void;
}

export const QrModal: React.FC<QrModalProps> = ({
  isOpen,
  vendor,
  binders = [],
  binder,
  onClose,
}) => {
  const [copied, setCopied] = useState(false);

  const isVisible = isOpen !== undefined ? isOpen : Boolean(binder);
  if (!isVisible) return null;

  const vendorName = vendor?.companyName || binder?.vendorName || 'Registered Vendor Store';
  const vendorBinders = binders.filter(
    (b) => b.vendorName.toLowerCase() === vendorName.toLowerCase()
  );
  const displayBinders = vendorBinders.length > 0 ? vendorBinders : (binder ? [binder] : binders);
  const totalCardsCount = displayBinders.reduce(
    (sum, b) => sum + b.slots.filter((s) => s.scanned && s.status === 'available').length,
    0
  );

  const vendorSlug = vendorName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const vendorPageUrl = `https://showcasetcg.app/vendor/${vendorSlug}`;
  const qrCodeImageUrl = `https://api.qrserver.com/v1/create-qr-code/?size=350x350&data=${encodeURIComponent(vendorPageUrl)}&color=0f172a&bgcolor=ffffff`;

  const handleCopy = () => {
    navigator.clipboard.writeText(vendorPageUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 bg-slate-950/85 backdrop-blur-md z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto cursor-pointer"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-slate-900 border border-blue-500/40 rounded-3xl max-w-md w-full p-4 sm:p-6 space-y-4 sm:space-y-5 shadow-2xl relative my-auto cursor-default max-h-[95vh] overflow-y-auto"
      >
        {/* Modal Header */}
        <div className="flex justify-between items-center border-b border-blue-900/50 pb-3 sm:pb-4">
          <div className="text-left min-w-0 pr-2">
            <span className="text-[10px] font-mono font-bold text-cyan-400 uppercase tracking-widest flex items-center space-x-1">
              <Store className="w-3 h-3 mr-1 shrink-0" />
              <span>VENDOR KIOSK QR CODE</span>
            </span>
            <h3 className="text-lg sm:text-xl font-extrabold text-white font-heading truncate">{vendorName}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-white bg-slate-800/80 hover:bg-slate-700 p-2 rounded-xl border border-blue-900/60 transition-colors flex items-center justify-center shrink-0"
            aria-label="Close modal"
          >
            <X className="w-5 h-5 text-slate-300 hover:text-white" />
          </button>
        </div>

        {/* Printable Display Sign Card */}
        <div className="p-4 sm:p-6 bg-slate-950 rounded-2xl border-2 border-cyan-500/30 space-y-4 sm:space-y-5 text-center shadow-2xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/10 rounded-full blur-2xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-32 h-32 bg-blue-600/10 rounded-full blur-2xl pointer-events-none" />

          {/* Sign Top Header */}
          <div className="space-y-1">
            <div className="inline-flex items-center space-x-1 px-2.5 py-0.5 bg-blue-950 border border-cyan-500/40 rounded-full text-[9px] sm:text-[10px] font-bold text-cyan-400 uppercase tracking-wider">
              <Sparkles className="w-3 h-3 mr-1 text-cyan-400 shrink-0" />
              <span>SCAN TO BROWSE DIGITAL SHOWCASE</span>
            </div>
            <h4 className="text-base sm:text-lg font-extrabold text-white font-heading truncate">{vendorName}</h4>
            <div className="flex justify-center items-center space-x-3 text-[11px] text-blue-200/70 font-mono">
              <span className="flex items-center space-x-1">
                <Layers className="w-3 h-3 text-cyan-400 shrink-0" />
                <span>{displayBinders.length} Binder{displayBinders.length !== 1 ? 's' : ''}</span>
              </span>
              <span>•</span>
              <span className="text-emerald-400 font-bold">{totalCardsCount} Live Cards</span>
            </div>
          </div>

          {/* Vendor Page QR Code Image */}
          <div className="p-2.5 sm:p-3 bg-white rounded-2xl shadow-xl inline-block border-2 border-cyan-400/50">
            <img
              src={qrCodeImageUrl}
              alt={`${vendorName} Vendor Page QR Code`}
              className="w-36 h-36 sm:w-48 sm:h-48 mx-auto rounded-lg"
            />
          </div>

          {/* Kiosk Instructions */}
          <div className="bg-slate-900/90 p-3 rounded-xl border border-blue-900/60 text-left space-y-2 text-[11px] text-blue-200/80">
            <div className="font-bold text-white uppercase tracking-wider text-[10px] flex items-center space-x-1">
              <Smartphone className="w-3 h-3 text-cyan-400" />
              <span>Customer Scan Guide:</span>
            </div>
            <ol className="list-decimal list-inside space-y-1 font-medium text-[10px] text-blue-200/70">
              <li>Open smartphone camera and scan QR code</li>
              <li>View all available binders & live cards for {vendorName}</li>
              <li>Purchase instantly or place items on hold at counter</li>
            </ol>
          </div>

          {/* Vendor Page URL preview */}
          <div className="text-[11px] text-cyan-300 font-mono truncate px-3 py-1.5 bg-slate-900 rounded-lg border border-blue-900/60">
            {vendorPageUrl}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col space-y-2">
          <div className="flex space-x-2">
            <button
              type="button"
              onClick={handleCopy}
              className="flex-1 py-3 bg-slate-800 hover:bg-slate-700 text-blue-200 rounded-xl text-xs font-bold border border-blue-900/60 flex items-center justify-center space-x-1.5 transition-all"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? 'Copied' : 'Copy Page Link'}</span>
            </button>

            <button
              type="button"
              onClick={handlePrint}
              className="flex-1 py-3 bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white rounded-xl text-xs font-bold shadow-lg shadow-blue-600/30 flex items-center justify-center space-x-1.5 transition-all"
            >
              <Printer className="w-4 h-4" />
              <span>Print Kiosk Sign</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-full py-2.5 bg-slate-950/80 hover:bg-slate-800 text-slate-400 hover:text-white rounded-xl text-xs font-semibold border border-blue-900/40 transition-colors"
          >
            Close Modal
          </button>
        </div>
      </div>
    </div>
  );
};


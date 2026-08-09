import React, { useState } from 'react';
import { CardSlot, Currency } from '../types';
import { formatPrice } from '../utils/currency';
import { Edit3, Check, Scan, Sparkles, RefreshCw, Layers } from 'lucide-react';

interface ScannerWidgetProps {
  slots: CardSlot[];
  selectedSlotId: string;
  onSelectSlot: (slotId: string) => void;
  onUpdatePrice: (slotId: string, newPriceUsd: number) => void;
  onOpenScanner: () => void;
  currency: Currency;
}

export const ScannerWidget: React.FC<ScannerWidgetProps> = ({
  slots,
  selectedSlotId,
  onSelectSlot,
  onUpdatePrice,
  onOpenScanner,
  currency,
}) => {
  const activeSlot = slots.find((s) => s.id === selectedSlotId) || slots[2] || slots[0];
  const [editingPrice, setEditingPrice] = useState(false);
  const [tempPrice, setTempPrice] = useState(activeSlot ? activeSlot.priceUsd.toString() : '150');
  const [isSaved, setIsSaved] = useState(false);

  const handleSelect = (slot: CardSlot) => {
    onSelectSlot(slot.id);
    setTempPrice(slot.priceUsd.toString());
    setEditingPrice(false);
  };

  const handleSavePrice = () => {
    const parsed = parseFloat(tempPrice);
    if (!isNaN(parsed) && parsed >= 0) {
      onUpdatePrice(activeSlot.id, parsed);
      setIsSaved(true);
      setTimeout(() => setIsSaved(false), 2000);
    }
    setEditingPrice(false);
  };

  return (
    <div className="bg-[#010409] relative flex items-center justify-center border-l border-blue-900/30 p-4 sm:p-8 min-h-[500px]">
      {/* Grid pattern overlay */}
      <div className="absolute inset-0 opacity-20 pointer-events-none bg-grid-pattern"></div>

      {/* Main scanner binder window */}
      <div className="relative w-full max-w-[540px] aspect-square bg-slate-900/90 rounded-3xl border border-blue-500/40 shadow-2xl overflow-hidden flex flex-col justify-between">
        
        {/* Header bar */}
        <div className="p-3 sm:p-4 border-b border-blue-900/50 flex justify-between items-center bg-slate-950/80 backdrop-blur-sm shrink-0">
          <div className="flex space-x-2">
            <div className="w-3 h-3 rounded-full bg-red-500/80"></div>
            <div className="w-3 h-3 rounded-full bg-yellow-500/80"></div>
            <div className="w-3 h-3 rounded-full bg-emerald-500/80"></div>
          </div>
          <div className="flex items-center space-x-2">
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping"></span>
            <span className="text-[10px] uppercase font-bold tracking-widest text-blue-400 font-mono">
              AI SCANNER ACTIVE v2.1
            </span>
          </div>
        </div>

        {/* 3x3 Grid of card slots */}
        <div className="p-4 sm:p-6 flex-1 flex flex-col justify-between overflow-y-auto">
          {slots.length === 0 ? (
            <div className="p-8 text-center flex flex-col items-center justify-center my-auto space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-blue-900/40 text-cyan-400 flex items-center justify-center">
                <Scan className="w-6 h-6" />
              </div>
              <div className="text-sm font-bold text-white">No Cards in Display</div>
              <p className="text-xs text-blue-200/60 max-w-xs">
                Scan new cards or add inventory slots to populate your display.
              </p>
              <button
                onClick={onOpenScanner}
                className="px-4 py-2 bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-all shadow-lg shadow-blue-500/20"
              >
                Scan Card Now
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-3 sm:gap-4 mb-4">
            {slots.slice(0, 9).map((slot) => {
              const isSelected = slot.id === activeSlot?.id;
              
              return (
                <div
                  key={slot.id}
                  onClick={() => handleSelect(slot)}
                  className={`aspect-[3/4] bg-blue-950/30 rounded-xl border transition-all cursor-pointer relative overflow-hidden flex flex-col justify-between p-2 group ${
                    isSelected
                      ? 'border-blue-400 shadow-lg shadow-blue-500/20 bg-blue-900/40 ring-2 ring-blue-500/50'
                      : 'border-dashed border-blue-500/30 hover:border-blue-400/60 hover:bg-blue-950/50'
                  }`}
                >
                  {/* Glowing pulse box if selected */}
                  {isSelected && (
                    <div className="absolute inset-0 border-2 border-blue-400 opacity-60 animate-pulse rounded-xl pointer-events-none"></div>
                  )}

                  {/* Price tag badge top right */}
                  <div className="absolute top-1.5 right-1.5 px-1.5 py-0.5 bg-blue-600/90 text-white text-[9px] font-bold rounded shadow z-10 font-mono">
                    {formatPrice(slot.priceUsd, currency)}
                  </div>

                  {/* Card Artwork preview or placeholder */}
                  {slot.imageUrl ? (
                    <div className="w-full h-full relative rounded overflow-hidden mt-1">
                      <img
                        src={slot.imageUrl}
                        alt={slot.cardName}
                        className={`w-full h-full object-cover transition-transform group-hover:scale-105 ${
                          isSelected ? 'brightness-110' : 'brightness-90'
                        }`}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent"></div>
                    </div>
                  ) : (
                    <div className="w-full h-16 bg-blue-400/20 rounded blur-sm my-auto flex items-center justify-center">
                      <Layers className="w-6 h-6 text-blue-300 opacity-50" />
                    </div>
                  )}

                  {/* Card Name bottom overlay */}
                  <div className="z-10 mt-auto">
                    <div className="text-[9px] font-bold text-white truncate leading-tight">
                      {slot.cardName}
                    </div>
                    <div className="text-[8px] text-blue-300/70 truncate font-mono">
                      #{slot.cardNumber}
                    </div>
                  </div>

                  {/* Scanned Badge */}
                  {isSelected && (
                    <div className="absolute -bottom-1 -right-1 bg-gradient-to-r from-blue-500 to-cyan-400 px-2 py-0.5 rounded text-[8px] font-bold uppercase text-slate-950 shadow z-20">
                      Scanned
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          )}

          {/* Active slot detail bar & controls */}
          {activeSlot && (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between p-3 sm:p-4 bg-slate-950/70 border border-blue-900/60 rounded-2xl gap-3">
              <div>
                <div className="text-[10px] text-blue-400 font-bold uppercase tracking-wider flex items-center space-x-1">
                  <span>Binder Slot {activeSlot.slotNumber}, Page {activeSlot.pageNumber}</span>
                  <span className="text-emerald-400 bg-emerald-950/80 px-1.5 py-0.2 rounded border border-emerald-800/40 font-mono text-[9px]">
                    {activeSlot.condition}
                  </span>
                </div>
                <div className="text-sm font-semibold text-white font-heading truncate max-w-[240px]">
                  {activeSlot.cardName}
                </div>
                <div className="text-[11px] text-blue-200/60 font-mono">
                  {activeSlot.setName} • {activeSlot.rarity}
                </div>
              </div>

              <div className="flex items-center space-x-2 shrink-0">
                {editingPrice ? (
                  <div className="flex items-center space-x-1 bg-slate-900 border border-blue-500 rounded-lg p-1">
                    <span className="text-xs text-blue-400 font-mono pl-1">$</span>
                    <input
                      type="number"
                      value={tempPrice}
                      onChange={(e) => setTempPrice(e.target.value)}
                      className="w-16 bg-transparent text-xs text-white focus:outline-none font-mono"
                      autoFocus
                    />
                    <button
                      onClick={handleSavePrice}
                      className="px-2 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded text-[10px] font-bold"
                    >
                      Save
                    </button>
                  </div>
                ) : (
                  <>
                    <button
                      onClick={() => {
                        setTempPrice(activeSlot.priceUsd.toString());
                        setEditingPrice(true);
                      }}
                      className="px-3 py-1.5 bg-blue-900/50 hover:bg-blue-800/60 rounded-md text-[10px] font-bold uppercase text-blue-200 border border-blue-700/60 transition-all flex items-center space-x-1"
                    >
                      <Edit3 className="w-3 h-3" />
                      <span>Edit Slot</span>
                    </button>
                    
                    <button
                      onClick={onOpenScanner}
                      className="px-3 py-1.5 bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 rounded-md text-[10px] font-bold uppercase text-white transition-all shadow shadow-blue-500/20 flex items-center space-x-1"
                    >
                      <RefreshCw className="w-3 h-3" />
                      <span>Re-Scan Slot</span>
                    </button>
                  </>
                )}

                {isSaved && (
                  <span className="text-emerald-400 text-[10px] font-bold flex items-center">
                    <Check className="w-3 h-3 mr-0.5" /> Saved
                  </span>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

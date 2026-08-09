import React, { useState } from 'react';
import { Binder, CardSlot, Currency } from '../types';
import { formatPrice } from '../utils/currency';
import { playBeep, playScanSuccessSound, playDispenseSound } from '../utils/audio';
import { Search, MapPin, QrCode, Clock, ShieldCheck, ShoppingCart, Sparkles, Filter, CheckCircle2, CreditCard, DollarSign } from 'lucide-react';

interface CustomerMarketplaceProps {
  binders: Binder[];
  currency: Currency;
  onHoldCard: (binderId: string, slotId: string, buyerName: string) => void;
  onBuyInstant: (binderId: string, slotId: string, buyerName: string) => void;
}

export const CustomerMarketplace: React.FC<CustomerMarketplaceProps> = ({
  binders,
  currency,
  onHoldCard,
  onBuyInstant,
}) => {
  const [selectedBinderId, setSelectedBinderId] = useState<string>(binders[0]?.id || '');
  const [searchQuery, setSearchQuery] = useState('');
  const [inspectCard, setInspectCard] = useState<{ binder: Binder; slot: CardSlot } | null>(null);
  const [buyerNameInput, setBuyerNameInput] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'hold' | 'instant'>('instant');
  const [holdSuccessModal, setHoldSuccessModal] = useState<{ slot: CardSlot; buyer: string; ticketId: string; mode: 'hold' | 'instant' } | null>(null);

  const activeBinder = binders.find((b) => b.id === selectedBinderId) || binders[0];

  const allSlotsWithBinder = binders.flatMap((b) =>
    b.slots.map((s) => ({ slot: s, binder: b }))
  );

  const filteredItems = allSlotsWithBinder.filter(({ slot, binder }) => {
    if (selectedBinderId && binder.id !== selectedBinderId) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return (
        slot.cardName.toLowerCase().includes(q) ||
        slot.setName.toLowerCase().includes(q) ||
        slot.rarity.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const handleHoldSubmit = (binderId: string, slotId: string) => {
    if (!buyerNameInput.trim()) return;
    playBeep(900, 0.1, 'sine');
    
    if (paymentMethod === 'hold') {
      onHoldCard(binderId, slotId, buyerNameInput);
      playScanSuccessSound();
      const targetSlot = binders.find((b) => b.id === binderId)?.slots.find((s) => s.id === slotId);
      if (targetSlot) {
        setHoldSuccessModal({
          slot: targetSlot,
          buyer: buyerNameInput,
          ticketId: `HOLD-${Math.floor(100000 + Math.random() * 900000)}`,
          mode: 'hold',
        });
      }
    } else {
      onBuyInstant(binderId, slotId, buyerNameInput);
      playDispenseSound();
      const targetSlot = binders.find((b) => b.id === binderId)?.slots.find((s) => s.id === slotId);
      if (targetSlot) {
        setHoldSuccessModal({
          slot: targetSlot,
          buyer: buyerNameInput,
          ticketId: `REC-${Math.floor(100000 + Math.random() * 900000)}`,
          mode: 'instant',
        });
      }
    }
    
    setInspectCard(null);
    setBuyerNameInput('');
  };

  return (
    <div className="p-3 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6 w-full max-w-full min-w-0 overflow-hidden">
      {/* Search & Location Bar */}
      <div className="p-4 sm:p-6 bg-slate-900/80 border border-blue-900/60 rounded-3xl backdrop-blur-md flex flex-col md:flex-row items-start md:items-center justify-between gap-3 w-full min-w-0">
        <div>
          <div className="text-xs text-emerald-400 font-bold uppercase tracking-widest flex items-center space-x-1 mb-1">
            <Sparkles className="w-3.5 h-3.5 mr-1 shrink-0" />
            <span>Vendor Digital Binders & Showcases</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-white font-heading">
            Browse Live Vendor Binders
          </h2>
        </div>

        {/* Search Input */}
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-blue-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search Charizard, PSA 10, Alt Art..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-950/80 border border-blue-800/60 rounded-2xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-blue-300/40 focus:outline-none focus:border-blue-400"
          />
        </div>
      </div>

      {/* Binder Filter Pills */}
      <div className="flex items-center space-x-2 overflow-x-auto pb-2 max-w-full w-full min-w-0">
        <button
          onClick={() => setSelectedBinderId('')}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap shrink-0 ${
            selectedBinderId === ''
              ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/30'
              : 'bg-slate-900/60 text-blue-200/60 hover:text-white'
          }`}
        >
          All Binders ({allSlotsWithBinder.length} Cards)
        </button>

        {binders.map((b) => (
          <button
            key={b.id}
            onClick={() => setSelectedBinderId(b.id)}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center space-x-2 shrink-0 ${
              selectedBinderId === b.id
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30'
                : 'bg-slate-900/60 text-blue-200/60 hover:text-white'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span>{b.vendorName} • {b.name}</span>
          </button>
        ))}
      </div>

      {/* Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6 w-full min-w-0">
        {filteredItems.length === 0 ? (
          <div className="col-span-full p-12 text-center bg-slate-900/40 border border-blue-900/40 rounded-3xl space-y-3">
            <div className="w-12 h-12 bg-blue-900/40 text-cyan-400 rounded-2xl flex items-center justify-center mx-auto">
              <ShoppingCart className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white">No Cards Currently Listed</h3>
            <p className="text-xs text-blue-200/60 max-w-md mx-auto">
              There are no active cards or binders available in the marketplace. Registered vendors can sign in to scan and add inventory to their binders.
            </p>
          </div>
        ) : (
          filteredItems.map(({ slot, binder }) => (
          <div
            key={`${binder.id}-${slot.id}`}
            className="bg-slate-900/60 border border-blue-900/50 hover:border-emerald-500/50 rounded-2xl p-4 transition-all group relative flex flex-col justify-between shadow-xl"
          >
            {/* Top location tag */}
            <div className="flex justify-between items-center mb-2">
              <span className="text-[11px] text-cyan-300 font-semibold font-mono truncate max-w-[170px] flex items-center space-x-1" title={`Vendor Store: ${binder.vendorName}`}>
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 inline-block"></span>
                <span>{binder.vendorName}</span>
              </span>
              <span className={`text-[9px] font-bold px-2 py-0.5 rounded ${
                slot.status === 'available' ? 'bg-emerald-950 text-emerald-400' : 'bg-amber-950 text-amber-400'
              }`}>
                {slot.status === 'available' ? 'AVAILABLE' : 'HELD'}
              </span>
            </div>

            {/* Card Image */}
            <div
              onClick={() => setInspectCard({ binder, slot })}
              className="w-full aspect-[3/4] bg-blue-950/40 rounded-xl overflow-hidden mb-3 relative cursor-pointer border border-blue-800/40 group-hover:border-emerald-400/50 transition-all"
            >
              {slot.imageUrl ? (
                <img
                  src={slot.imageUrl}
                  alt={slot.cardName}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-blue-400/30">
                  <Sparkles className="w-10 h-10" />
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-transparent to-transparent"></div>

              {/* Price badge bottom right */}
              <div className="absolute bottom-2 right-2 bg-emerald-500 text-slate-950 font-mono font-extrabold text-xs px-2.5 py-1 rounded-lg shadow-lg">
                {formatPrice(slot.priceUsd, currency)}
              </div>
            </div>

            {/* Title & Set info */}
            <div>
              <h4 className="text-sm font-bold text-white font-heading truncate">
                {slot.cardName}
              </h4>
              <div className="flex items-center justify-between text-[11px] text-blue-200/60 font-mono mt-1">
                <span>{slot.setName}</span>
                <span className="text-cyan-300 font-bold">{slot.condition}</span>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center space-x-2 pt-3 mt-3 border-t border-blue-900/40">
              <button
                onClick={() => setInspectCard({ binder, slot })}
                className="flex-1 py-2 bg-blue-900/50 hover:bg-blue-800/80 rounded-xl text-[11px] font-bold text-white border border-blue-700/50 transition-all text-center"
              >
                Inspect
              </button>

              <button
                onClick={() => setInspectCard({ binder, slot })}
                disabled={slot.status !== 'available'}
                className={`px-3 py-2 rounded-xl text-[11px] font-bold transition-all flex items-center space-x-1 ${
                  slot.status === 'available'
                    ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-600/30'
                    : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                }`}
              >
                <Clock className="w-3.5 h-3.5" />
                <span>Hold</span>
              </button>
            </div>
          </div>
        ))
      )}
      </div>

      {/* Inspect Card Modal */}
      {inspectCard && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-blue-500/40 rounded-3xl max-w-lg w-full p-6 space-y-6 shadow-2xl relative overflow-hidden">
            <div className="flex justify-between items-center border-b border-blue-900/50 pb-4">
              <div>
                <span className="text-[10px] text-emerald-400 font-mono font-bold uppercase">
                  Kiosk: {inspectCard.binder.kioskLocation}
                </span>
                <h3 className="text-xl font-bold text-white font-heading">{inspectCard.slot.cardName}</h3>
              </div>
              <button onClick={() => setInspectCard(null)} className="text-slate-400 hover:text-white">✕</button>
            </div>

            <div className="flex flex-col sm:flex-row gap-6 items-center">
              <div className="w-48 h-64 bg-blue-950/40 rounded-2xl overflow-hidden border-2 border-blue-400/50 shadow-2xl shrink-0">
                <img src={inspectCard.slot.imageUrl} alt={inspectCard.slot.cardName} className="w-full h-full object-cover" />
              </div>

              <div className="flex-1 space-y-3 text-xs">
                <div className="p-3 bg-slate-950/60 rounded-xl border border-blue-900/60 space-y-1">
                  <div className="text-blue-300 font-semibold">Card Metadata</div>
                  <div className="text-white font-mono text-sm">{inspectCard.slot.setName} (#{inspectCard.slot.cardNumber})</div>
                  <div className="text-cyan-300">Rarity: {inspectCard.slot.rarity}</div>
                  <div className="text-emerald-400 font-bold">Grade: {inspectCard.slot.condition}</div>
                </div>

                <div className="text-2xl font-extrabold text-emerald-400 font-mono">
                  {formatPrice(inspectCard.slot.priceUsd, currency)}
                </div>

                {/* Option selector */}
                {inspectCard.slot.status === 'available' ? (
                  <div className="space-y-3 pt-2">
                    <div className="grid grid-cols-2 gap-2 p-1 bg-slate-950 rounded-xl border border-blue-900/60 text-[11px]">
                      <button
                        onClick={() => setPaymentMethod('instant')}
                        className={`py-1.5 rounded-lg font-bold transition-all flex items-center justify-center space-x-1 ${
                          paymentMethod === 'instant'
                            ? 'bg-blue-600 text-white shadow'
                            : 'text-blue-300/60 hover:text-white'
                        }`}
                      >
                        <CreditCard className="w-3.5 h-3.5" />
                        <span>Instant Buy</span>
                      </button>
                      <button
                        onClick={() => setPaymentMethod('hold')}
                        className={`py-1.5 rounded-lg font-bold transition-all flex items-center justify-center space-x-1 ${
                          paymentMethod === 'hold'
                            ? 'bg-emerald-600 text-white shadow'
                            : 'text-blue-300/60 hover:text-white'
                        }`}
                      >
                        <Clock className="w-3.5 h-3.5" />
                        <span>Cash Hold</span>
                      </button>
                    </div>

                    <label className="block text-blue-200 font-semibold text-[11px]">
                      Customer Name / Handle:
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Alex Morgan"
                      value={buyerNameInput}
                      onChange={(e) => setBuyerNameInput(e.target.value)}
                      className="w-full bg-slate-950 border border-blue-900/80 rounded-xl p-2.5 text-white focus:outline-none focus:border-emerald-400"
                    />

                    {paymentMethod === 'instant' ? (
                      <button
                        onClick={() => handleHoldSubmit(inspectCard.binder.id, inspectCard.slot.id)}
                        disabled={!buyerNameInput.trim()}
                        className="w-full py-3 bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 disabled:opacity-50 text-white rounded-xl font-bold shadow-lg shadow-blue-600/30 flex items-center justify-center space-x-2"
                      >
                        <ShoppingCart className="w-4 h-4" />
                        <span>Pay {formatPrice(inspectCard.slot.priceUsd, currency)} & Dispense</span>
                      </button>
                    ) : (
                      <button
                        onClick={() => handleHoldSubmit(inspectCard.binder.id, inspectCard.slot.id)}
                        disabled={!buyerNameInput.trim()}
                        className="w-full py-3 bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 disabled:opacity-50 text-white rounded-xl font-bold shadow-lg shadow-emerald-600/30 flex items-center justify-center space-x-2"
                      >
                        <Clock className="w-4 h-4" />
                        <span>Request 30-Min Cash Hold</span>
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="p-3 bg-amber-950/60 border border-amber-500/40 rounded-xl text-amber-300 text-xs">
                    Card currently held or sold.
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Hold Confirmation Claim Ticket Modal */}
      {holdSuccessModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-emerald-500/50 rounded-3xl max-w-sm w-full p-6 space-y-6 text-center shadow-2xl relative">
            <div className="w-12 h-12 bg-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <div>
              <span className={`text-[10px] font-mono font-bold uppercase tracking-widest ${holdSuccessModal.mode === 'instant' ? 'text-blue-400' : 'text-emerald-400'}`}>
                {holdSuccessModal.mode === 'instant' ? 'CARD DISPENSED AT KIOSK' : 'KIOSK HOLD CONFIRMED'}
              </span>
              <h3 className="text-xl font-bold text-white font-heading mt-1">
                {holdSuccessModal.slot.cardName}
              </h3>
              <p className="text-xs text-blue-200/60 mt-1">
                {holdSuccessModal.mode === 'instant' ? 'Purchased by' : 'Reserved for'} <span className="text-white font-bold">{holdSuccessModal.buyer}</span>
              </p>
            </div>

            <div className="p-4 bg-slate-950 rounded-2xl border border-blue-900/60 space-y-3 font-mono text-xs">
              <div className="text-slate-400 text-[10px]">
                {holdSuccessModal.mode === 'instant' ? 'DIGITAL RECEIPT ID' : 'CLAIM TICKET ID'}
              </div>
              <div className="text-cyan-400 font-extrabold text-base tracking-wider">{holdSuccessModal.ticketId}</div>
              <img
                src={`https://api.qrserver.com/v1/create-qr-code/?size=140x140&data=${holdSuccessModal.ticketId}`}
                alt="Ticket QR"
                className="w-32 h-32 mx-auto rounded-lg border border-blue-500/30"
              />
              <div className="text-[10px] text-blue-300/70">
                {holdSuccessModal.mode === 'instant'
                  ? 'Kiosk robotic slot unlocked! Please retrieve your sleeved card from slot door.'
                  : 'Show this QR code at physical kiosk window to pay cash & collect card within 30 minutes.'}
              </div>
            </div>

            <button
              onClick={() => setHoldSuccessModal(null)}
              className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

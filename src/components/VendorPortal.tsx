import React, { useState } from 'react';
import { Binder, BinderGridSize, CardSlot, Currency, KioskSale, SubscriptionTier, VendorUser } from '../types';
import { formatPrice } from '../utils/currency';
import { playBeep, playScanSuccessSound } from '../utils/audio';
import { Plus, Edit2, QrCode, Trash2, Camera, Check, DollarSign, Layers, ArrowUpRight, ShieldAlert, Sparkles, Download, RefreshCw, LogOut, Store, Phone, Mail, UserCog, X, Save, Building } from 'lucide-react';

interface VendorPortalProps {
  binders: Binder[];
  activeBinderId: string;
  setActiveBinderId: (id: string) => void;
  onUpdateSlot: (binderId: string, updatedSlot: CardSlot) => void;
  onAddSlot: (binderId: string, newSlot: Omit<CardSlot, 'id'>) => void;
  onDeleteSlot: (binderId: string, slotId: string) => void;
  onAddBinder: (newBinder: Binder) => void;
  onOpenScannerForSlot: (slotNumber: number) => void;
  onOpenQrModal: (binder: Binder) => void;
  currency: Currency;
  tier: SubscriptionTier;
  sales: KioskSale[];
  currentVendor?: VendorUser | null;
  onUpdateVendor?: (updatedVendor: VendorUser) => void;
  onLogoutVendor?: () => void;
}

export const VendorPortal: React.FC<VendorPortalProps> = ({
  binders,
  activeBinderId,
  setActiveBinderId,
  onUpdateSlot,
  onAddSlot,
  onDeleteSlot,
  onAddBinder,
  onOpenScannerForSlot,
  onOpenQrModal,
  currency,
  tier,
  sales,
  currentVendor,
  onUpdateVendor,
  onLogoutVendor,
}) => {
  const activeBinder = binders.find((b) => b.id === activeBinderId) || binders[0];
  const [editingSlot, setEditingSlot] = useState<CardSlot | null>(null);
  const [filterRarity, setFilterRarity] = useState<string>('all');
  const [isRepricing, setIsRepricing] = useState(false);
  const [showAddBinderModal, setShowAddBinderModal] = useState(false);
  const [newBinderName, setNewBinderName] = useState('');
  const [newBinderLocation, setNewBinderLocation] = useState('');
  const [newBinderGridSize, setNewBinderGridSize] = useState<BinderGridSize>('3x3');
  const [newBinderPages, setNewBinderPages] = useState<number>(1);
  const [selectedPageFilter, setSelectedPageFilter] = useState<number>(0);

  // Edit Profile Modal State
  const [showEditProfileModal, setShowEditProfileModal] = useState(false);
  const [editCompanyName, setEditCompanyName] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editTelephone, setEditTelephone] = useState('');
  const [profileSaveSuccess, setProfileSaveSuccess] = useState(false);

  const activeGridSize = activeBinder?.gridSize || '3x3';
  const slotsPerPage = activeGridSize === '5x5' ? 25 : activeGridSize === '4x4' ? 16 : 9;
  const totalPagesCount = activeBinder?.totalPages || 1;

  const filteredSlots = activeBinder?.slots.filter((slot) => {
    if (filterRarity !== 'all' && slot.rarity !== filterRarity) return false;
    if (selectedPageFilter > 0) {
      const calculatedPage = slot.pageNumber || Math.floor((slot.slotNumber - 1) / slotsPerPage) + 1;
      if (calculatedPage !== selectedPageFilter) return false;
    }
    return true;
  }) || [];

  const totalValueUsd = activeBinder?.slots.reduce((acc, slot) => acc + slot.priceUsd, 0) || 0;

  const handleSaveSlotEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingSlot && activeBinder) {
      onUpdateSlot(activeBinder.id, editingSlot);
      playBeep(1000, 0.1, 'sine');
      setEditingSlot(null);
    }
  };

  const handleCreateBinder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBinderName) return;

    const binderId = `binder-${Date.now()}`;
    const binderSlotsPerPage = newBinderGridSize === '5x5' ? 25 : newBinderGridSize === '4x4' ? 16 : 9;
    
    // Initialize empty pockets for page 1
    const initialSlots: CardSlot[] = Array.from({ length: binderSlotsPerPage }, (_, idx) => ({
      id: `slot-${binderId}-${idx + 1}`,
      slotNumber: idx + 1,
      pageNumber: 1,
      binderId,
      cardName: `Empty Pocket #${idx + 1}`,
      setName: 'Ready to Scan',
      cardNumber: '---',
      rarity: 'Common',
      condition: 'Raw (NM)',
      priceUsd: 0,
      marketPriceUsd: 0,
      scanned: false,
      status: 'available',
    }));

    const createdBinder: Binder = {
      id: binderId,
      name: newBinderName,
      vendorName: currentVendor?.companyName || 'Registered Vendor Store',
      gridSize: newBinderGridSize,
      totalPages: newBinderPages,
      kioskLocation: newBinderLocation || 'Digital Showcase',
      qrCodeUrl: `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=SHOWCASE_BINDER_${Date.now()}`,
      totalCards: binderSlotsPerPage,
      isPublic: true,
      slots: initialSlots,
    };

    onAddBinder(createdBinder);
    setActiveBinderId(createdBinder.id);
    setShowAddBinderModal(false);
    setNewBinderName('');
    setNewBinderLocation('');
    setNewBinderGridSize('3x3');
    setNewBinderPages(1);
    setSelectedPageFilter(0);
    playScanSuccessSound();
  };

  const handleAiBatchReprice = () => {
    if (!activeBinder) return;
    setIsRepricing(true);
    playBeep(600, 0.1, 'triangle');

    setTimeout(() => {
      // Fluctuate prices by +/- 3-8% representing live AI market sync
      activeBinder.slots.forEach((slot) => {
        const factor = 0.95 + Math.random() * 0.1;
        const newPrice = Math.round(slot.priceUsd * factor * 100) / 100;
        onUpdateSlot(activeBinder.id, {
          ...slot,
          priceUsd: newPrice,
          marketPriceUsd: Math.round(newPrice * 0.96 * 100) / 100,
        });
      });
      setIsRepricing(false);
      playScanSuccessSound();
    }, 1200);
  };

  const handleExportCsv = () => {
    if (!activeBinder) return;
    const headers = ['SlotNumber', 'Page', 'CardName', 'Set', 'CardNumber', 'Rarity', 'Condition', 'PriceUSD', 'Status'];
    const rows = activeBinder.slots.map(s => [
      s.slotNumber,
      s.pageNumber,
      `"${s.cardName.replace(/"/g, '""')}"`,
      `"${s.setName.replace(/"/g, '""')}"`,
      s.cardNumber,
      s.rarity,
      s.condition,
      s.priceUsd,
      s.status
    ]);
    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(','), ...rows.map(e => e.join(','))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `${activeBinder.name.replace(/\s+/g, '_')}_Inventory.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    playBeep(1200, 0.08, 'sine');
  };

  return (
    <div className="p-3 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6 w-full max-w-full min-w-0 overflow-hidden">
      {/* Vendor Profile Account Bar */}
      {currentVendor && (
        <div className="p-3.5 sm:p-5 bg-gradient-to-r from-blue-950/80 via-slate-900 to-slate-900 border border-blue-500/40 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xl w-full min-w-0">
          <div className="flex items-start sm:items-center space-x-3 min-w-0">
            <div className="w-10 h-10 sm:w-11 sm:h-11 bg-gradient-to-br from-blue-600 to-cyan-500 rounded-xl flex items-center justify-center text-white shrink-0 shadow-lg shadow-blue-500/20">
              <Store className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-1.5 mb-0.5">
                <span className="text-[11px] sm:text-xs text-cyan-400 font-bold uppercase tracking-wider">Registered Vendor</span>
                <span className="text-[10px] text-emerald-400 bg-emerald-950/80 px-1.5 py-0.5 rounded border border-emerald-800/40 font-mono">
                  Verified Store
                </span>
                <span className="text-[10px] text-cyan-300 bg-blue-950/90 px-1.5 py-0.5 rounded border border-blue-500/40 font-mono flex items-center space-x-1">
                  <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-ping mr-0.5" />
                  <span>Auto-Saved</span>
                </span>
              </div>
              <h3 className="text-base sm:text-lg font-bold text-white font-heading truncate">
                {currentVendor.companyName}
              </h3>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-blue-200/70 font-mono mt-0.5">
                <span className="flex items-center space-x-1 truncate max-w-[200px] sm:max-w-none">
                  <Mail className="w-3 h-3 text-blue-400 shrink-0" />
                  <span className="truncate">{currentVendor.email}</span>
                </span>
                <span className="flex items-center space-x-1">
                  <Phone className="w-3 h-3 text-blue-400 shrink-0" />
                  <span>{currentVendor.telephone}</span>
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 self-start sm:self-center">
            <button
              onClick={() => activeBinder && onOpenQrModal(activeBinder)}
              className="px-3 py-1.5 sm:px-3.5 sm:py-2 bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white rounded-xl text-xs font-bold transition-all flex items-center space-x-1.5 shadow-lg shadow-blue-500/20"
              title="Print Vendor Page Kiosk QR Sign for display"
            >
              <QrCode className="w-3.5 h-3.5 text-white" />
              <span>Print Vendor QR</span>
            </button>

            {onLogoutVendor && (
              <button
                onClick={onLogoutVendor}
                className="px-3 py-1.5 sm:px-3.5 sm:py-2 bg-slate-950/80 hover:bg-slate-800 border border-blue-900/60 rounded-xl text-blue-300 hover:text-white text-xs font-semibold transition-all flex items-center space-x-1.5"
                title="Sign out or switch vendor account"
              >
                <LogOut className="w-3.5 h-3.5 text-blue-400" />
                <span>Switch Account</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 sm:p-6 bg-slate-900/80 border border-blue-900/60 rounded-3xl backdrop-blur-md w-full min-w-0">
        <div>
          <div className="flex items-center space-x-2 mb-1">
            <span className="px-2.5 py-0.5 bg-blue-500/20 text-blue-400 rounded-full border border-blue-500/30 text-xs font-bold uppercase tracking-wider">
              Vendor Control Center
            </span>
            <span className="text-xs text-blue-300/60 font-mono">Tier: {tier}</span>
          </div>
          <h2 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-white font-heading">
            {activeBinder?.name || 'Binder Manager'}
          </h2>
          <p className="text-xs sm:text-sm text-blue-200/60">
            {activeBinder?.kioskLocation} • Portfolio: <span className="text-emerald-400 font-bold font-mono">{formatPrice(totalValueUsd, currency)}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <button
            onClick={() => onOpenScannerForSlot(activeBinder?.slots.length ? activeBinder.slots.length + 1 : 1)}
            className="px-3.5 py-1.5 sm:px-4 sm:py-2 bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 rounded-xl text-white text-xs font-bold uppercase tracking-wider transition-all flex items-center space-x-2 shadow-lg shadow-blue-500/20"
          >
            <Camera className="w-4 h-4" />
            <span>AI Scan New Card</span>
          </button>
        </div>
      </div>

      {/* Binder Tabs & Specs */}
      <div className="flex flex-col space-y-3 border-b border-blue-900/50 pb-4 w-full min-w-0">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 min-w-0">
          {/* Binder Switcher */}
          <div className="flex items-center space-x-2 overflow-x-auto pb-2 sm:pb-0 max-w-full w-full min-w-0">
            {binders.map((binder) => (
              <button
                key={binder.id}
                onClick={() => {
                  setActiveBinderId(binder.id);
                  setSelectedPageFilter(0);
                }}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center space-x-2 shrink-0 ${
                  activeBinderId === binder.id
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30 border border-blue-400'
                    : 'bg-slate-900/60 text-blue-200/60 hover:text-white hover:bg-slate-900'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>{binder.name}</span>
                <span className="ml-1 px-1.5 py-0.2 bg-slate-950/80 rounded text-[10px] text-blue-300 font-mono">
                  {binder.slots.length}
                </span>
              </button>
            ))}

            <button
              onClick={() => setShowAddBinderModal(true)}
              className="px-3 py-2 bg-slate-900/80 hover:bg-slate-800 border border-dashed border-blue-600/50 rounded-xl text-xs font-bold text-blue-300 hover:text-white flex items-center space-x-1 whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New Showcase Binder</span>
            </button>
          </div>

          {/* Filter dropdown */}
          <div className="flex items-center space-x-2 text-xs shrink-0 self-start sm:self-auto">
            <span className="text-blue-300/60 font-medium">Filter Rarity:</span>
            <select
              value={filterRarity}
              onChange={(e) => setFilterRarity(e.target.value)}
              className="bg-slate-900 border border-blue-900/60 rounded-lg px-2.5 py-1.5 text-blue-200 focus:outline-none focus:border-blue-400 font-medium"
            >
              <option value="all">All Rarities</option>
              <option value="Secret Rare">Secret Rare</option>
              <option value="Special Illustration Rare">Special Illustration Rare</option>
              <option value="Ultra Rare">Ultra Rare</option>
              <option value="Holo Rare">Holo Rare</option>
            </select>
          </div>
        </div>

        {/* Active Binder Configuration Specs & Page Navigator */}
        {activeBinder && (
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-2.5 pt-2 text-xs w-full min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="px-2.5 py-1 bg-cyan-950/80 border border-cyan-500/40 text-cyan-300 rounded-lg font-mono font-bold text-[11px]">
                {activeGridSize} Grid Layout ({slotsPerPage} Pockets/Pg)
              </span>
              <span className="px-2.5 py-1 bg-blue-950/80 border border-blue-700/50 text-blue-300 rounded-lg font-mono font-bold text-[11px]">
                {totalPagesCount} Page{totalPagesCount > 1 ? 's' : ''} ({slotsPerPage * totalPagesCount} Max)
              </span>
            </div>

            {/* Page Navigation Tabs */}
            {totalPagesCount > 0 && (
              <div className="flex items-center space-x-1 overflow-x-auto pb-1 sm:pb-0 max-w-full min-w-0">
                <span className="text-blue-300/60 font-semibold text-[11px] mr-1 shrink-0">Binder Page:</span>
                <button
                  onClick={() => setSelectedPageFilter(0)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold transition-all whitespace-nowrap shrink-0 ${
                    selectedPageFilter === 0
                      ? 'bg-blue-500 text-white shadow-sm'
                      : 'bg-slate-900/80 text-blue-300/60 hover:text-white hover:bg-slate-800'
                  }`}
                >
                  All Pages
                </button>

                {Array.from({ length: totalPagesCount }, (_, i) => i + 1).map((pgNum) => (
                  <button
                    key={pgNum}
                    onClick={() => setSelectedPageFilter(pgNum)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold transition-all whitespace-nowrap shrink-0 ${
                      selectedPageFilter === pgNum
                        ? 'bg-cyan-500 text-slate-950 shadow-sm'
                        : 'bg-slate-900/80 text-blue-300/60 hover:text-white hover:bg-slate-800'
                    }`}
                  >
                    Page {pgNum}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Dynamic Binder Grid (3x3, 4x4, 5x5) */}
      <div className={`grid gap-4 ${
        activeGridSize === '5x5'
          ? 'grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5'
          : activeGridSize === '4x4'
          ? 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4'
          : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
      }`}>
        {binders.length === 0 ? (
          <div className="col-span-full p-12 text-center bg-slate-900/40 border border-blue-900/40 rounded-3xl space-y-4">
            <div className="w-14 h-14 bg-blue-900/40 text-cyan-400 rounded-2xl flex items-center justify-center mx-auto">
              <Layers className="w-7 h-7" />
            </div>
            <h3 className="text-xl font-bold text-white">No Showcase Binders Registered</h3>
            <p className="text-xs text-blue-200/60 max-w-md mx-auto">
              You don't have any showcase binders setup yet. Click "New Showcase Binder" below to create a binder and start scanning inventory cards.
            </p>
            <button
              onClick={() => setShowAddBinderModal(true)}
              className="px-5 py-2.5 bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white font-bold text-xs rounded-xl shadow-lg shadow-blue-500/20 inline-flex items-center space-x-2"
            >
              <Plus className="w-4 h-4" />
              <span>Create Your First Binder</span>
            </button>
          </div>
        ) : (
          filteredSlots.map((slot) => (
          <div
            key={slot.id}
            className="p-3.5 sm:p-5 bg-slate-900/60 border border-blue-900/50 hover:border-blue-500/50 rounded-2xl transition-all group relative flex flex-col justify-between shadow-xl w-full min-w-0"
          >
            {/* Slot Header */}
            <div className="flex items-center justify-between mb-2 sm:mb-3 min-w-0 gap-1">
              <span className="text-[10px] font-mono font-bold text-blue-400 uppercase tracking-widest bg-blue-950/80 px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-md border border-blue-800/40 truncate">
                Slot #{slot.slotNumber} • Pg {slot.pageNumber}
              </span>
              
              <div className="flex items-center space-x-1 shrink-0">
                <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                  slot.status === 'available' ? 'bg-emerald-950 text-emerald-400 border border-emerald-800/40' :
                  slot.status === 'held' ? 'bg-amber-950 text-amber-400 border border-amber-800/40' :
                  'bg-red-950 text-red-400 border border-red-800/40'
                }`}>
                  {slot.status.toUpperCase()}
                </span>
              </div>
            </div>

            {/* Card Content Display */}
            <div className="flex flex-col sm:flex-row gap-2.5 sm:gap-4 mb-3 min-w-0">
              <div className="w-16 h-22 sm:w-20 sm:h-28 bg-blue-950/40 rounded-lg overflow-hidden border border-blue-800/40 shrink-0 relative mx-auto sm:mx-0">
                {slot.imageUrl ? (
                  <img src={slot.imageUrl} alt={slot.cardName} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-blue-400/40">
                    <Layers className="w-6 h-6 sm:w-8 sm:h-8" />
                  </div>
                )}
              </div>

              <div className="flex-1 flex flex-col justify-between min-w-0 text-center sm:text-left">
                <div>
                  <h4 className="text-sm sm:text-base font-bold text-white font-heading leading-snug line-clamp-2">
                    {slot.cardName}
                  </h4>
                  <p className="text-[11px] sm:text-xs text-blue-200/60 font-mono mt-0.5 truncate">
                    {slot.setName} ({slot.cardNumber})
                  </p>
                  <p className="text-[10px] sm:text-[11px] text-cyan-300 mt-0.5 font-semibold">
                    Grade: <span className="text-white">{slot.condition}</span>
                  </p>
                </div>

                <div className="text-base sm:text-lg font-extrabold text-emerald-400 font-mono mt-1 sm:mt-0">
                  {formatPrice(slot.priceUsd, currency)}
                </div>
              </div>
            </div>

            {/* Hold info if pending pick up */}
            {slot.status === 'held' && (
              <div className="mb-3 p-2 bg-amber-950/40 border border-amber-500/30 rounded-lg text-xs text-amber-300 flex items-center justify-between">
                <span>Hold: {slot.heldBy}</span>
                <span className="font-mono text-[10px] bg-amber-900/60 px-1.5 py-0.5 rounded">{slot.holdExpiresAt}</span>
              </div>
            )}

            {/* Actions Bar */}
            <div className="flex items-center justify-between pt-3 border-t border-blue-900/40 text-xs">
              <button
                onClick={() => setEditingSlot(slot)}
                className="px-3 py-1.5 bg-blue-950 hover:bg-blue-900 text-blue-300 rounded-lg border border-blue-800/50 transition-colors flex items-center space-x-1 font-semibold"
              >
                <Edit2 className="w-3.5 h-3.5" />
                <span>Edit Details</span>
              </button>

              <button
                onClick={() => onOpenScannerForSlot(slot.slotNumber)}
                className="px-3 py-1.5 bg-cyan-950 hover:bg-cyan-900 text-cyan-300 rounded-lg border border-cyan-800/50 transition-colors flex items-center space-x-1 font-semibold"
              >
                <Camera className="w-3.5 h-3.5" />
                <span>Re-Scan</span>
              </button>

              <button
                onClick={() => onDeleteSlot(activeBinder.id, slot.id)}
                className="p-1.5 text-slate-500 hover:text-red-400 transition-colors"
                title="Remove slot"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))
      )}
      </div>

      {/* Kiosk Sales Log Table */}
      <div className="p-6 bg-slate-900/60 border border-blue-900/50 rounded-3xl space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xl font-bold text-white font-heading flex items-center space-x-2">
              <DollarSign className="w-5 h-5 text-emerald-400" />
              <span>Recent Kiosk Sales & Cash Holds</span>
            </h3>
            <p className="text-xs text-blue-200/60">Live feed from physical kiosk optical scanner</p>
          </div>
          <span className="text-xs font-mono font-semibold text-emerald-400 bg-emerald-950/80 px-3 py-1 rounded-full border border-emerald-800/40">
            Kiosk Online & Active
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-blue-900/50 text-blue-400 font-mono uppercase tracking-wider">
                <th className="py-3 px-4">Card Title</th>
                <th className="py-3 px-4">Expansion Set</th>
                <th className="py-3 px-4">Price</th>
                <th className="py-3 px-4">Buyer / Hold</th>
                <th className="py-3 px-4">Payment Method</th>
                <th className="py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-blue-900/30 text-blue-100">
              {sales.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-blue-300/60 font-mono text-xs">
                    No sales or cash holds recorded yet.
                  </td>
                </tr>
              ) : (
                sales.map((sale) => (
                  <tr key={sale.id} className="hover:bg-blue-950/30 transition-colors">
                    <td className="py-3 px-4 font-bold text-white">{sale.cardName}</td>
                    <td className="py-3 px-4 text-blue-300">{sale.setName}</td>
                    <td className="py-3 px-4 font-mono font-bold text-emerald-400">
                      {formatPrice(sale.priceUsd, currency)}
                    </td>
                    <td className="py-3 px-4">{sale.buyerName}</td>
                    <td className="py-3 px-4 font-mono text-blue-300">{sale.paymentMethod}</td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        sale.status === 'Completed' ? 'bg-emerald-950 text-emerald-400' : 'bg-amber-950 text-amber-400'
                      }`}>
                        {sale.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit Slot Modal */}
      {editingSlot && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-blue-500/40 rounded-3xl max-w-md w-full p-6 space-y-6 shadow-2xl relative">
            <div className="flex justify-between items-center border-b border-blue-900/50 pb-4">
              <h3 className="text-xl font-bold text-white font-heading">Edit Slot #{editingSlot.slotNumber}</h3>
              <button
                onClick={() => setEditingSlot(null)}
                className="text-slate-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveSlotEdit} className="space-y-4 text-xs">
              <div>
                <label className="block text-blue-300 font-semibold mb-1">Card Name</label>
                <input
                  type="text"
                  value={editingSlot.cardName}
                  onChange={(e) => setEditingSlot({ ...editingSlot, cardName: e.target.value })}
                  className="w-full bg-slate-950 border border-blue-900/80 rounded-xl p-3 text-white focus:outline-none focus:border-blue-400"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-blue-300 font-semibold mb-1">Set Name</label>
                  <input
                    type="text"
                    value={editingSlot.setName}
                    onChange={(e) => setEditingSlot({ ...editingSlot, setName: e.target.value })}
                    className="w-full bg-slate-950 border border-blue-900/80 rounded-xl p-3 text-white focus:outline-none focus:border-blue-400"
                  />
                </div>
                <div>
                  <label className="block text-blue-300 font-semibold mb-1">Card #</label>
                  <input
                    type="text"
                    value={editingSlot.cardNumber}
                    onChange={(e) => setEditingSlot({ ...editingSlot, cardNumber: e.target.value })}
                    className="w-full bg-slate-950 border border-blue-900/80 rounded-xl p-3 text-white focus:outline-none focus:border-blue-400"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-blue-300 font-semibold mb-1">Condition/Grade</label>
                  <select
                    value={editingSlot.condition}
                    onChange={(e) => setEditingSlot({ ...editingSlot, condition: e.target.value as any })}
                    className="w-full bg-slate-950 border border-blue-900/80 rounded-xl p-3 text-white focus:outline-none focus:border-blue-400"
                  >
                    <option value="Raw (NM)">Raw (NM)</option>
                    <option value="Raw (LP)">Raw (LP)</option>
                    <option value="PSA 9">PSA 9</option>
                    <option value="PSA 10">PSA 10</option>
                    <option value="BGS 9.5">BGS 9.5</option>
                  </select>
                </div>

                <div>
                  <label className="block text-blue-300 font-semibold mb-1">Price (USD $)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={editingSlot.priceUsd}
                    onChange={(e) => setEditingSlot({ ...editingSlot, priceUsd: parseFloat(e.target.value) || 0 })}
                    className="w-full bg-slate-950 border border-blue-900/80 rounded-xl p-3 text-white focus:outline-none focus:border-blue-400 font-mono font-bold text-emerald-400"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-blue-300 font-semibold mb-1">Card Artwork Image URL</label>
                <input
                  type="text"
                  value={editingSlot.imageUrl || ''}
                  onChange={(e) => setEditingSlot({ ...editingSlot, imageUrl: e.target.value })}
                  className="w-full bg-slate-950 border border-blue-900/80 rounded-xl p-3 text-white focus:outline-none focus:border-blue-400 font-mono text-[11px]"
                />
              </div>

              <div className="flex justify-end space-x-3 pt-4 border-t border-blue-900/50">
                <button
                  type="button"
                  onClick={() => setEditingSlot(null)}
                  className="px-4 py-2 bg-slate-800 text-slate-300 rounded-xl font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold shadow-lg shadow-blue-600/30"
                >
                  Save Slot
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Add New Binder Modal */}
      {showAddBinderModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-blue-500/40 rounded-3xl max-w-lg w-full p-6 space-y-6 shadow-2xl relative">
            <div className="flex justify-between items-center border-b border-blue-900/50 pb-4">
              <div>
                <span className="text-[10px] font-mono font-bold text-cyan-400 uppercase tracking-widest">SHOWCASE BUILDER</span>
                <h3 className="text-xl font-bold text-white font-heading">Provision New Showcase Binder</h3>
              </div>
              <button
                onClick={() => setShowAddBinderModal(false)}
                className="text-slate-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateBinder} className="space-y-5 text-xs">
              <div>
                <label className="block text-blue-300 font-semibold mb-1">Binder Identifier Name</label>
                <input
                  type="text"
                  placeholder="e.g. Vintage Holos Vault #1"
                  value={newBinderName}
                  onChange={(e) => setNewBinderName(e.target.value)}
                  className="w-full bg-slate-950 border border-blue-900/80 rounded-xl p-3 text-white focus:outline-none focus:border-blue-400 font-medium"
                  required
                />
              </div>

              <div>
                <label className="block text-blue-300 font-semibold mb-1">Showcase Tag / Category (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. Modern Alt-Arts, PSA Graded, Secret Rares"
                  value={newBinderLocation}
                  onChange={(e) => setNewBinderLocation(e.target.value)}
                  className="w-full bg-slate-950 border border-blue-900/80 rounded-xl p-3 text-white focus:outline-none focus:border-blue-400"
                />
              </div>

              {/* Grid Size Selection: 3x3, 4x4, 5x5 */}
              <div>
                <label className="block text-blue-300 font-semibold mb-2">
                  Pocket Grid Layout per Page
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(['3x3', '4x4', '5x5'] as BinderGridSize[]).map((size) => {
                    const capacity = size === '5x5' ? 25 : size === '4x4' ? 16 : 9;
                    const isSelected = newBinderGridSize === size;
                    return (
                      <button
                        type="button"
                        key={size}
                        onClick={() => setNewBinderGridSize(size)}
                        className={`p-3 rounded-xl border transition-all text-center flex flex-col items-center justify-center space-y-1 ${
                          isSelected
                            ? 'bg-blue-600/30 border-blue-400 text-white ring-2 ring-blue-500/50 shadow-lg shadow-blue-500/20'
                            : 'bg-slate-950/60 border-blue-900/50 text-blue-300/70 hover:border-blue-500/40 hover:text-white'
                        }`}
                      >
                        <span className="text-base font-extrabold font-mono">{size}</span>
                        <span className="text-[10px] text-cyan-300 font-semibold">{capacity} Pockets</span>
                        <span className="text-[9px] text-blue-200/50">per page</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Total Pages Selection */}
              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="text-blue-300 font-semibold">Number of Pages in Binder</label>
                  <span className="text-cyan-400 font-mono font-bold text-xs">{newBinderPages} Page{newBinderPages > 1 ? 's' : ''}</span>
                </div>
                <div className="flex items-center space-x-3">
                  <input
                    type="range"
                    min={1}
                    max={20}
                    value={newBinderPages}
                    onChange={(e) => setNewBinderPages(parseInt(e.target.value) || 1)}
                    className="flex-1 accent-cyan-400 cursor-pointer h-2 bg-slate-950 rounded-lg border border-blue-900/80"
                  />
                  <input
                    type="number"
                    min={1}
                    max={50}
                    value={newBinderPages}
                    onChange={(e) => setNewBinderPages(Math.max(1, parseInt(e.target.value) || 1))}
                    className="w-16 bg-slate-950 border border-blue-900/80 rounded-xl p-2 text-center text-white font-mono font-bold focus:outline-none focus:border-blue-400"
                  />
                </div>
                <div className="flex items-center space-x-1.5 mt-2 overflow-x-auto pb-1">
                  {[1, 2, 4, 5, 10, 12, 20].map((pg) => (
                    <button
                      key={pg}
                      type="button"
                      onClick={() => setNewBinderPages(pg)}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold transition-all ${
                        newBinderPages === pg
                          ? 'bg-cyan-500 text-slate-950'
                          : 'bg-slate-950 text-blue-300/70 border border-blue-900/50 hover:text-white'
                      }`}
                    >
                      {pg} {pg === 1 ? 'Page' : 'Pgs'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Total Capacity Summary Box */}
              <div className="p-3.5 bg-gradient-to-r from-blue-950/80 via-slate-900 to-blue-950/80 rounded-2xl border border-blue-500/30 text-xs flex items-center justify-between shadow-inner">
                <div>
                  <div className="text-[10px] text-cyan-400 font-bold uppercase tracking-wider">TOTAL BINDER CAPACITY</div>
                  <div className="text-white font-medium text-xs mt-0.5">
                    {newBinderGridSize} Grid Layout × {newBinderPages} Page{newBinderPages > 1 ? 's' : ''}
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-lg font-extrabold text-white font-mono">
                    {(newBinderGridSize === '5x5' ? 25 : newBinderGridSize === '4x4' ? 16 : 9) * newBinderPages}
                  </span>
                  <span className="text-[10px] text-blue-300/70 block">Total Pocket Slots</span>
                </div>
              </div>

              <div className="flex justify-end space-x-3 pt-3 border-t border-blue-900/50">
                <button
                  type="button"
                  onClick={() => setShowAddBinderModal(false)}
                  className="px-4 py-2 bg-slate-800 text-slate-300 rounded-xl font-bold hover:bg-slate-700 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white rounded-xl font-bold shadow-lg shadow-blue-600/30"
                >
                  Provision Binder
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

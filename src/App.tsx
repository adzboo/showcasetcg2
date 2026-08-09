import React, { useState, useEffect } from 'react';
import { Binder, CardSlot, Currency, KioskSale, ScanResult, SubscriptionTier, VendorUser } from './types';
import { MOCK_BINDERS, MOCK_RECENT_SALES } from './data/mockData';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { HeroLanding } from './components/HeroLanding';
import { ScannerWidget } from './components/ScannerWidget';
import { VendorAuth } from './components/VendorAuth';
import { VendorPortal } from './components/VendorPortal';
import { CustomerMarketplace } from './components/CustomerMarketplace';
import { AiScannerModal } from './components/AiScannerModal';
import { QrModal } from './components/QrModal';

const VENDOR_STORAGE_KEY = 'showcasetcg_current_vendor';
const BINDERS_STORAGE_KEY = 'showcasetcg_binders';
const SALES_STORAGE_KEY = 'showcasetcg_sales';

export default function App() {
  const [activeTab, setActiveTab] = useState<'overview' | 'vendor' | 'customer'>('overview');
  const [currency, setCurrency] = useState<Currency>('USD');
  const [tier, setTier] = useState<SubscriptionTier>('Pro');
  
  // Registered Vendor Session (Loaded from permanent Local Storage)
  const [currentVendor, setCurrentVendor] = useState<VendorUser | null>(() => {
    try {
      const saved = localStorage.getItem(VENDOR_STORAGE_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch (e) {
      console.warn('Failed to load current vendor session:', e);
      return null;
    }
  });

  // Binders and Cards Inventory (Loaded from permanent Local Storage)
  const [binders, setBinders] = useState<Binder[]>(() => {
    try {
      const saved = localStorage.getItem(BINDERS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch (e) {
      console.warn('Failed to load saved binders:', e);
    }
    return MOCK_BINDERS;
  });

  const [activeBinderId, setActiveBinderId] = useState<string>(() => binders[0]?.id || 'binder-1');
  const [selectedSlotId, setSelectedSlotId] = useState<string>(() => binders[0]?.slots[0]?.id || '');

  // Sales History (Loaded from permanent Local Storage)
  const [sales, setSales] = useState<KioskSale[]>(() => {
    try {
      const saved = localStorage.getItem(SALES_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch (e) {
      console.warn('Failed to load saved sales:', e);
    }
    return MOCK_RECENT_SALES;
  });

  // Persistent Auto-Save Effects
  useEffect(() => {
    try {
      if (currentVendor) {
        localStorage.setItem(VENDOR_STORAGE_KEY, JSON.stringify(currentVendor));
      } else {
        localStorage.removeItem(VENDOR_STORAGE_KEY);
      }
    } catch (e) {
      console.warn('Error saving current vendor session:', e);
    }
  }, [currentVendor]);

  useEffect(() => {
    try {
      localStorage.setItem(BINDERS_STORAGE_KEY, JSON.stringify(binders));
    } catch (e) {
      console.warn('Error saving binders inventory:', e);
    }
  }, [binders]);

  useEffect(() => {
    try {
      localStorage.setItem(SALES_STORAGE_KEY, JSON.stringify(sales));
    } catch (e) {
      console.warn('Error saving sales history:', e);
    }
  }, [sales]);

  const handleVendorRegisterOrLogin = (vendor: VendorUser) => {
    setCurrentVendor(vendor);
    // Update existing binders vendorName to match newly registered company name
    setBinders((prev) =>
      prev.map((b) => ({
        ...b,
        vendorName: vendor.companyName,
      }))
    );
    setActiveTab('vendor');
  };

  // Modals state
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [targetScanSlotNumber, setTargetScanSlotNumber] = useState<number>(3);
  const [qrModalBinder, setQrModalBinder] = useState<Binder | null>(null);

  const activeBinder = binders.find((b) => b.id === activeBinderId) || binders[0];

  // Update a card slot price or details
  const handleUpdateSlot = (binderId: string, updatedSlot: CardSlot) => {
    setBinders((prev) =>
      prev.map((binder) => {
        if (binder.id === binderId) {
          return {
            ...binder,
            slots: binder.slots.map((s) => (s.id === updatedSlot.id ? updatedSlot : s)),
          };
        }
        return binder;
      })
    );
  };

  const handleUpdateSlotPrice = (slotId: string, newPriceUsd: number) => {
    if (activeBinder) {
      const slot = activeBinder.slots.find((s) => s.id === slotId);
      if (slot) {
        handleUpdateSlot(activeBinder.id, { ...slot, priceUsd: newPriceUsd });
      }
    }
  };

  // Apply Gemini AI Scan result to a slot
  const handleApplyScanToSlot = (scan: ScanResult, slotNumber: number) => {
    let targetBinder = activeBinder;

    if (!targetBinder) {
      const newBinderId = `binder-${Date.now()}`;
      targetBinder = {
        id: newBinderId,
        name: currentVendor ? `${currentVendor.companyName} Vault 1` : 'Main Showcase Binder',
        vendorName: currentVendor?.companyName || 'Registered Vendor Store',
        kioskLocation: 'Digital Showcase',
        qrCodeUrl: `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=SHOWCASE_BINDER_${Date.now()}`,
        totalCards: 1,
        slots: [],
        isPublic: true,
      };
      setBinders([targetBinder]);
      setActiveBinderId(newBinderId);
    }

    const existingSlot = targetBinder.slots.find((s) => s.slotNumber === slotNumber);

    if (existingSlot) {
      const updated: CardSlot = {
        ...existingSlot,
        cardName: scan.cardName,
        setName: scan.setName,
        cardNumber: scan.cardNumber,
        rarity: scan.rarity,
        condition: scan.condition,
        priceUsd: scan.priceUsd,
        scanned: true,
        scannedAt: 'Just now',
        imageUrl: scan.imageUrl || existingSlot.imageUrl,
        status: 'available',
      };
      handleUpdateSlot(targetBinder.id, updated);
      setSelectedSlotId(updated.id);
    } else {
      // Create new slot
      const newSlot: CardSlot = {
        id: `slot-${Date.now()}`,
        slotNumber,
        pageNumber: 1,
        binderId: targetBinder.id,
        cardName: scan.cardName,
        setName: scan.setName,
        cardNumber: scan.cardNumber,
        rarity: scan.rarity,
        condition: scan.condition,
        priceUsd: scan.priceUsd,
        scanned: true,
        scannedAt: 'Just now',
        imageUrl: scan.imageUrl,
        status: 'available',
      };
      setBinders((prev) =>
        prev.map((b) => (b.id === targetBinder!.id ? { ...b, slots: [...b.slots, newSlot] } : b))
      );
      setSelectedSlotId(newSlot.id);
    }
  };

  // Handle cash hold from customer marketplace
  const handleHoldCard = (binderId: string, slotId: string, buyerName: string) => {
    setBinders((prev) =>
      prev.map((binder) => {
        if (binder.id === binderId) {
          return {
            ...binder,
            slots: binder.slots.map((s) => {
              if (s.id === slotId) {
                return {
                  ...s,
                  status: 'held',
                  heldBy: `${buyerName} (Kiosk Hold)`,
                  holdExpiresAt: 'In 30 mins',
                };
              }
              return s;
            }),
          };
        }
        return binder;
      })
    );

    const targetSlot = binders.find((b) => b.id === binderId)?.slots.find((s) => s.id === slotId);
    if (targetSlot) {
      const newSale: KioskSale = {
        id: `hold-${Date.now()}`,
        cardName: targetSlot.cardName,
        setName: targetSlot.setName,
        priceUsd: targetSlot.priceUsd,
        timestamp: 'Just now',
        buyerName,
        paymentMethod: 'Cash (Kiosk Hold)',
        status: 'Pending Pick-up',
      };
      setSales((prev) => [newSale, ...prev]);
    }
  };

  // Handle instant buy from customer marketplace
  const handleBuyInstant = (binderId: string, slotId: string, buyerName: string) => {
    setBinders((prev) =>
      prev.map((binder) => {
        if (binder.id === binderId) {
          return {
            ...binder,
            slots: binder.slots.map((s) => {
              if (s.id === slotId) {
                return {
                  ...s,
                  status: 'sold',
                  heldBy: buyerName,
                };
              }
              return s;
            }),
          };
        }
        return binder;
      })
    );

    const targetSlot = binders.find((b) => b.id === binderId)?.slots.find((s) => s.id === slotId);
    if (targetSlot) {
      const newSale: KioskSale = {
        id: `sale-${Date.now()}`,
        cardName: targetSlot.cardName,
        setName: targetSlot.setName,
        priceUsd: targetSlot.priceUsd,
        timestamp: 'Just now',
        buyerName: buyerName || 'Kiosk Customer',
        paymentMethod: 'Apple Pay',
        status: 'Completed',
      };
      setSales((prev) => [newSale, ...prev]);
    }
  };

  const handleAddBinder = (newBinder: Binder) => {
    setBinders((prev) => [...prev, newBinder]);
  };

  // Delete slot
  const handleDeleteSlot = (binderId: string, slotId: string) => {
    setBinders((prev) =>
      prev.map((binder) => {
        if (binder.id === binderId) {
          return {
            ...binder,
            slots: binder.slots.filter((s) => s.id !== slotId),
          };
        }
        return binder;
      })
    );
  };

  return (
    <div className="min-h-screen w-full max-w-full bg-[#020617] text-white font-sans flex flex-col justify-between overflow-x-hidden selection:bg-blue-500 selection:text-white">
      {/* Sleek Header */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        currency={currency}
        setCurrency={setCurrency}
        tier={tier}
        setTier={setTier}
        onOpenScanner={() => {
          setTargetScanSlotNumber(3);
          setIsScannerOpen(true);
        }}
      />

      {/* Main View Area */}
      <main className="flex-1 w-full max-w-full overflow-x-hidden flex flex-col justify-between">
        {activeTab === 'overview' && (
          <div className="flex-1 flex flex-col justify-center items-center py-6 sm:py-10 max-w-5xl mx-auto w-full">
            <HeroLanding
              onSelectVendor={() => setActiveTab('vendor')}
              onSelectCustomer={() => setActiveTab('customer')}
              onOpenScanner={() => {
                setTargetScanSlotNumber(3);
                setIsScannerOpen(true);
              }}
              tier={tier}
              setTier={setTier}
            />
          </div>
        )}

        {activeTab === 'vendor' && (
          currentVendor ? (
            <VendorPortal
              binders={binders}
              activeBinderId={activeBinderId}
              setActiveBinderId={setActiveBinderId}
              onUpdateSlot={handleUpdateSlot}
              onAddSlot={() => {}}
              onDeleteSlot={handleDeleteSlot}
              onAddBinder={handleAddBinder}
              onOpenScannerForSlot={(slotNum) => {
                setTargetScanSlotNumber(slotNum);
                setIsScannerOpen(true);
              }}
              onOpenQrModal={(binder) => setQrModalBinder(binder)}
              currency={currency}
              tier={tier}
              sales={sales}
              currentVendor={currentVendor}
              onLogoutVendor={() => setCurrentVendor(null)}
            />
          ) : (
            <VendorAuth onLoginSuccess={handleVendorRegisterOrLogin} />
          )
        )}

        {activeTab === 'customer' && (
          <CustomerMarketplace
            binders={binders}
            currency={currency}
            onHoldCard={handleHoldCard}
            onBuyInstant={handleBuyInstant}
          />
        )}
      </main>

      {/* Sleek Footer */}
      <Footer currency={currency} />

      {/* Gemini AI Optical Scanner Modal */}
      {(() => {
        const activeB = binders.find((b) => b.id === activeBinderId) || binders[0];
        const spp = activeB?.gridSize === '5x5' ? 25 : activeB?.gridSize === '4x4' ? 16 : 9;
        const maxCapacity = (activeB?.totalPages || 1) * spp;

        return (
          <AiScannerModal
            isOpen={isScannerOpen}
            onClose={() => setIsScannerOpen(false)}
            targetSlotNumber={targetScanSlotNumber}
            maxSlots={maxCapacity}
            onApplyScanToSlot={handleApplyScanToSlot}
          />
        );
      })()}

      {/* Vendor Storefront Kiosk QR Code Modal */}
      <QrModal
        isOpen={qrModalBinder !== null}
        vendor={currentVendor}
        binders={binders}
        binder={qrModalBinder}
        onClose={() => setQrModalBinder(null)}
      />
    </div>
  );
}

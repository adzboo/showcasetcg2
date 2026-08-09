export interface VendorUser {
  id: string;
  companyName: string; // Viewable by customer
  email: string;
  telephone: string;
  registeredAt: string;
}

export type SubscriptionTier = 'Free' | 'Basic' | 'Pro';

export type Currency = 'USD' | 'GBP' | 'EUR';

export type CardRarity = 'Common' | 'Uncommon' | 'Rare' | 'Holo Rare' | 'Ultra Rare' | 'Secret Rare' | 'Illustration Rare' | 'Special Illustration Rare';

export type CardCondition = 'Raw (NM)' | 'Raw (LP)' | 'Raw (MP)' | 'PSA 9' | 'PSA 10' | 'BGS 9.5' | 'CGC 10';

export interface CardSlot {
  id: string;
  slotNumber: number; // 1 through 9 for 3x3 binder page
  pageNumber: number;
  binderId: string;
  cardName: string;
  setName: string;
  cardNumber: string;
  rarity: CardRarity;
  condition: CardCondition;
  priceUsd: number;
  marketPriceUsd?: number;
  scanned: boolean;
  scannedAt?: string;
  imageUrl?: string;
  status: 'available' | 'held' | 'sold';
  heldBy?: string;
  holdExpiresAt?: string;
}

export type BinderGridSize = '3x3' | '4x4' | '5x5';

export interface Binder {
  id: string;
  name: string;
  vendorName: string;
  gridSize?: BinderGridSize;
  totalPages?: number;
  kioskLocation?: string;
  kioskCity?: string;
  distanceKm?: number;
  qrCodeUrl: string;
  totalCards: number;
  slots: CardSlot[];
  isPublic: boolean;
}

export interface ScanResult {
  cardName: string;
  setName: string;
  cardNumber: string;
  rarity: CardRarity;
  condition: CardCondition;
  priceUsd: number;
  confidence: number;
  summary: string;
  imageUrl?: string;
}

export interface KioskSale {
  id: string;
  cardName: string;
  setName: string;
  priceUsd: number;
  timestamp: string;
  buyerName: string;
  paymentMethod: 'Cash (Kiosk Hold)' | 'Card (Instant QR)' | 'Apple Pay';
  status: 'Completed' | 'Pending Pick-up';
}

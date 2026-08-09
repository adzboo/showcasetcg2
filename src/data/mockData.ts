import { Binder, CardSlot, KioskSale } from '../types';

export const INITIAL_SLOTS_PAGE1: CardSlot[] = [];

export const MOCK_BINDERS: Binder[] = [];

export const MOCK_RECENT_SALES: KioskSale[] = [];

export const SAMPLE_SCAN_PRESETS: Array<{
  cardName: string;
  setName: string;
  cardNumber: string;
  rarity: 'Common' | 'Uncommon' | 'Rare' | 'Ultra Rare' | 'Secret Rare' | 'Special Illustration Rare';
  condition: 'PSA 10' | 'PSA 9' | 'BGS 9.5' | 'Raw (NM)' | 'Raw (LP)';
  priceUsd: number;
  confidence: number;
  summary: string;
  imageUrl: string;
}> = [];


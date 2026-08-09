import { Currency } from '../types';

const RATES: Record<Currency, number> = {
  USD: 1.0,
  GBP: 0.79,
  EUR: 0.92,
};

const SYMBOLS: Record<Currency, string> = {
  USD: '$',
  GBP: '£',
  EUR: '€',
};

export function formatPrice(priceInUsd: number, currency: Currency = 'USD'): string {
  const rate = RATES[currency] || 1.0;
  const converted = priceInUsd * rate;
  const symbol = SYMBOLS[currency] || '$';
  
  return `${symbol}${converted.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function convertFromUsd(priceInUsd: number, currency: Currency): number {
  return priceInUsd * (RATES[currency] || 1.0);
}

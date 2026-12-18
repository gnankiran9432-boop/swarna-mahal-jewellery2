import { TaxBreakdown } from '../types/store';

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
}

export function calculateOrderTotals(subtotal: number): TaxBreakdown {
  const cgst = Math.round(subtotal * 0.015);
  const sgst = Math.round(subtotal * 0.015);
  const transitFee = subtotal === 0 || subtotal >= 100000 ? 0 : 1500;
  const transitTax = transitFee > 0 ? Math.round(transitFee * 0.18) : 0;
  const totalGst = cgst + sgst + transitTax;
  const grandTotal = subtotal + totalGst + transitFee;

  return {
    subtotal,
    cgst,
    sgst,
    transitFee,
    transitTax,
    totalGst,
    grandTotal,
  };
}

export async function hashPassword(password: string): Promise<string> {
  if (typeof window !== 'undefined' && window.crypto?.subtle) {
    const encoder = new TextEncoder();
    const data = encoder.encode(`swarna-mahal:${password}`);
    const hashBuffer = await window.crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
  }
  return btoa(password);
}

export function generateTempOtp(): string {
  return String(Math.floor(100000 + Math.random() * 900000));
}

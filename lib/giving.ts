import type { GiftStatus } from '@/types/church';

/** "£25" or "£10.50" */
export function formatMoney(amount: number, currency: string) {
  return new Intl.NumberFormat('en-GB', {
    style: 'currency',
    currency,
    ...(Number.isInteger(amount) ? { minimumFractionDigits: 0 } : {})
  }).format(amount);
}

export const currencySymbol = (currency: string) =>
  new Intl.NumberFormat('en-GB', { style: 'currency', currency }).formatToParts(0).find(({ type }) => type === 'currency')?.value ?? currency;

/** The amount as a number, or null if it is not one that can be given. Jerur checks it again. */
export function toAmount(value: string) {
  const text = value.trim();
  return /^\d{1,6}(\.\d{1,2})?$/.test(text) && Number(text) > 0 ? Number(text) : null;
}

/** "building_fund" -> "Building fund" */
export const fundLabel = (fund: string) => fund.replace(/_/g, ' ').replace(/^./, (letter) => letter.toUpperCase());

export type GiftView = 'paid' | 'unpaid' | 'checking' | 'unknown';

/** What the thank-you page may say. Only Jerur's own word makes a gift "paid". */
export function giftView(gift: GiftStatus | 'unknown' | 'unreachable'): GiftView {
  if (gift === 'unknown') return 'unknown';
  if (gift === 'unreachable') return 'checking';
  if (gift.status === 'complete') return 'paid';
  return gift.status === 'not_completed' || gift.unpaid ? 'unpaid' : 'checking';
}

/**
 * The gift being made in this tab. Its id stays the same until it is paid or
 * changed, so however often it is sent, Jerur opens one payment for it.
 */
export type GiftInProgress = { id: string; amount: string; fund: string };
const KEY = 'gift-in-progress';

export function readGift(): GiftInProgress | null {
  try {
    const gift = JSON.parse(sessionStorage.getItem(KEY) ?? 'null');
    return gift && [gift.id, gift.amount, gift.fund].every((value) => typeof value === 'string') ? gift : null;
  } catch {
    return null;
  }
}

export function saveGift(gift: GiftInProgress | null) {
  try {
    if (gift) sessionStorage.setItem(KEY, JSON.stringify(gift));
    else sessionStorage.removeItem(KEY);
  } catch {
    // Storage is switched off. The page itself still remembers the id.
  }
}

/** Random, and also available where crypto.randomUUID is not (plain http). */
export const newGiftId = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) => byte.toString(16).padStart(2, '0')).join('');

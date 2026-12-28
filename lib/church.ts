import { churchConfig } from '@/church.config';
import type { ChurchSettings, RegularService } from '@/types/church';

type Settings = ChurchSettings | null | undefined;

const text = (value?: string | null) => value?.trim() ?? '';

/** The name saved in Jerur. "Mfm Goshen Assembly Peterborough" there is still written our way here. */
export function churchName(settings: Settings) {
  const saved = text(settings?.name);
  const same = saved.toLowerCase().startsWith(churchConfig.name.toLowerCase());
  return saved && !same ? saved : churchConfig.name;
}

/** The parts of the address that are saved, or an empty list. */
export function addressLines(settings: Settings) {
  const { addressLine1, town, postcode } = settings?.address ?? {};
  return [text(addressLine1), [text(town), text(postcode)].filter(Boolean).join(', ')].filter(Boolean);
}

export const churchPhone = (settings: Settings) => text(settings?.mobile);
export const churchEmail = (settings: Settings) => text(settings?.email);

function formatSortCode(value: string) {
  const digits = value.replace(/\D/g, '');
  return digits.length === 6 ? digits.replace(/(..)(..)(..)/, '$1-$2-$3') : value;
}

/** Rows for a bank transfer. Empty unless there is enough saved to make one. */
export function bankDetails(settings: Settings) {
  const sortCode = text(settings?.sort_code);
  const accountNumber = text(settings?.account_number);
  if (!settings || !sortCode || !accountNumber) return [];
  return [
    { label: 'Bank', value: text(settings.bank_name) },
    { label: 'Account name', value: text(settings.account_name) },
    { label: 'Sort code', value: formatSortCode(sortCode) },
    { label: 'Account number', value: accountNumber },
    { label: 'Reference', value: text(settings.reference) }
  ].filter(({ value }) => value);
}

/** "9:00 – 11:00" */
export const serviceHours = ({ start_time, end_time }: RegularService) =>
  [text(start_time), text(end_time)].filter(Boolean).join(' – ');

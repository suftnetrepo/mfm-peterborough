import { cache } from 'react';
import { api } from '@/lib/api-client';
import { churchName } from '@/lib/church';
import type {
  ChurchEvent,
  ChurchPhoto,
  ChurchSettings,
  FellowshipGroup,
  GiftStatus,
  GivingConfig,
  RegularService
} from '@/types/church';

// These run only on the server (inside async Server Components) to fetch the data
// needed for the initial HTML render. Most return the exact shape the matching
// SWR hook expects, so it can be dropped straight into <SwrProvider fallback={...}>.

/** Jerur's answer, or null if it could not be read. A refused key gets a login page, not JSON. */
async function read<T>(path: string): Promise<{ data: T } | null> {
  try {
    const { data } = await api.get<{ data: T }>(path);
    return data && typeof data === 'object' && data.data ? data : null;
  } catch {
    return null;
  }
}

// cache(): the layout, the page and its metadata ask once between them.
export const getChurchSettings = cache(() => read<ChurchSettings>('/church/get'));
export const getChurchName = async () => churchName((await getChurchSettings())?.data);

export const getRegularServices = cache(() => read<RegularService[]>('/regularService/get'));
export const getPrayerTimes = () => read<RegularService[]>('/regularService/get/prayer');
export const getFellowshipGroups = () => read<FellowshipGroup[]>('/fellowship/get');
export const getEvents = () => read<ChurchEvent[]>('/event/get');

/** Newest first, as Jerur sends them. Empty if there are none or they could not be read. */
export async function getPhotos() {
  const photos = (await read<ChurchPhoto[]>('/photoGallery/get'))?.data;
  return Array.isArray(photos) ? photos.filter(({ secure_url }) => secure_url) : [];
}

/** Card giving is off unless Jerur says that it is on. */
export async function getGivingConfig(): Promise<GivingConfig> {
  return (await read<GivingConfig>('/giving/config'))?.data ?? { available: false };
}

/** How a card gift went; 'unknown' if there is no such gift, 'unreachable' if we could not ask. */
export async function getGiftStatus(reference: unknown): Promise<GiftStatus | 'unknown' | 'unreachable'> {
  if (typeof reference !== 'string' || !/^[\w-]{32}$/.test(reference)) return 'unknown';
  try {
    const { data } = await api.get<{ data?: GiftStatus }>('/giving/checkout/status', { params: { reference } });
    return data?.data?.status ? data.data : 'unreachable';
  } catch (error) {
    const notFound = (error as { response?: { status?: number } }).response?.status === 404;
    return notFound ? 'unknown' : 'unreachable';
  }
}

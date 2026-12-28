'use client';

import { useEffect } from 'react';
import { saveGift } from '@/lib/giving';

/** The gift is paid, so the next one made in this tab is a new gift. */
export function ForgetGift() {
  useEffect(() => saveGift(null), []);
  return null;
}

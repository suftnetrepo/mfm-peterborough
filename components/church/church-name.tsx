'use client';

import { useSettings } from '@/hooks/use-settings';
import { churchName } from '@/lib/church';

/** The church's name as saved in Jerur, for use inside a sentence. */
export function ChurchName() {
  return <>{churchName(useSettings().settings)}</>;
}

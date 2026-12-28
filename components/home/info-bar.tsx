'use client';

import { Clock, Phone, MapPin } from 'lucide-react';
import { useRegularServices } from '@/hooks/use-regular-services';
import { useSettings } from '@/hooks/use-settings';
import { addressLines, churchPhone, serviceHours } from '@/lib/church';
import { cn } from '@/lib/utils';

const COLUMNS = ['', 'sm:grid-cols-1', 'sm:grid-cols-2', 'sm:grid-cols-3'];

export function InfoBar() {
  const { settings } = useSettings();
  const { services } = useRegularServices();
  const [first, ...others] = services;

  // Only what is saved in Jerur.
  const items = [
    {
      icon: Clock, iconBg: '#F4E3C1', iconColor: '#8C6420',
      main: first ? [first.title, serviceHours(first)].filter(Boolean).join(': ') : '',
      sub: others.length ? 'More on our service times page' : 'Service times'
    },
    { icon: Phone, iconBg: '#EDE6F5', iconColor: '#5B0FA8', main: churchPhone(settings), sub: 'Main Line' },
    { icon: MapPin, iconBg: '#FDEBD8', iconColor: '#B24500', main: addressLines(settings).join(', '), sub: '' }
  ].filter(({ main }) => main);

  if (items.length === 0) return null;

  return (
    <div className="w-full bg-[#F5F0E8] py-5">
      <div className="max-w-[1200px] mx-auto px-8">
        <div className={cn('grid grid-cols-1 gap-4', COLUMNS[items.length])}>
          {items.map(({ icon: Icon, iconBg, iconColor, main, sub }) => (
            <div key={iconBg} className="bg-white rounded-lg px-5 py-4 flex items-center gap-4 shadow-sm border border-[rgba(0,0,0,0.07)]">
              <div className="w-11 h-11 rounded-full flex items-center justify-center shrink-0" style={{ background: iconBg }}>
                <Icon size={19} style={{ color: iconColor }} />
              </div>
              <div>
                <div className="font-semibold text-[14px] text-ink leading-snug">{main}</div>
                {sub && <div className="text-[12.5px] text-ink-soft mt-0.5">{sub}</div>}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

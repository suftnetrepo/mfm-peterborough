'use client';

import type { ReactNode } from 'react';
import { MapPin, Phone, Mail, type LucideIcon } from 'lucide-react';
import { useSettings } from '@/hooks/use-settings';
import { addressLines, churchEmail, churchPhone } from '@/lib/church';

function ContactRow({ Icon, label, children }: { Icon: LucideIcon; label: string; children: ReactNode }) {
  return (
    <div className="flex gap-4">
      <div className="w-10 h-10 rounded-full bg-sage-soft flex items-center justify-center shrink-0 mt-0.5">
        <Icon size={18} className="text-indigo" />
      </div>
      <div>
        <div className="text-[11.5px] font-semibold font-mono uppercase tracking-[0.1em] text-ink-soft mb-1">{label}</div>
        {children}
      </div>
    </div>
  );
}

/** What is saved in Jerur, and nothing for what is not. */
export function ContactInfo() {
  const { settings } = useSettings();
  const address = addressLines(settings);
  const phone = churchPhone(settings);
  const email = churchEmail(settings);
  if (!address.length && !phone && !email) return null;

  return (
    <div>
      <h2 className="font-display text-[26px] font-semibold text-ink mb-8">Visit or reach us</h2>
      <div className="flex flex-col gap-7">
        {address.length > 0 && (
          <ContactRow Icon={MapPin} label="Address">
            <address className="not-italic text-[14.5px] text-ink-soft">
              {address.map((line) => <div key={line}>{line}</div>)}
            </address>
          </ContactRow>
        )}
        {phone && (
          <ContactRow Icon={Phone} label="Phone">
            <a href={`tel:${phone}`} className="text-[14.5px] text-ink-soft">{phone}</a>
          </ContactRow>
        )}
        {email && (
          <ContactRow Icon={Mail} label="Email">
            <a href={`mailto:${email}`} className="text-[14.5px] text-indigo hover:text-indigo-deep">{email}</a>
          </ContactRow>
        )}
      </div>
    </div>
  );
}

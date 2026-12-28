import type { Metadata } from 'next';
import { GiveHeader } from './give-header';
import { CardGiftForm } from './card-gift-form';
import { BankTransferCard } from './bank-transfer-card';
import { bankDetails } from '@/lib/church';
import { getChurchSettings, getGivingConfig } from '@/lib/server-data';
import { cn } from '@/lib/utils';

const DESCRIPTION = 'When you give your tithe and offering, you unlock kingdom blessings — prepare for divine provision.';

export const metadata: Metadata = { title: 'Give', description: DESCRIPTION };

// Asked each time, so the form goes as soon as the church turns card giving off.
export const dynamic = 'force-dynamic';

export default async function GivePage() {
  const [settings, giving] = await Promise.all([getChurchSettings(), getGivingConfig()]);
  const bank = bankDetails(settings?.data);

  return (
    <main>
      <GiveHeader title="Covenant of blessing" description={DESCRIPTION} />

      <section className="px-6 pt-16 pb-20">
        <div className={cn('mx-auto grid gap-7 items-start', giving.available ? 'max-w-[1112px] lg:grid-cols-[minmax(0,1fr)_320px]' : 'max-w-[480px]')}>
          {giving.available && <CardGiftForm currency={giving.currency} funds={giving.funds} />}

          <div className="flex flex-col gap-7">
            {bank.length > 0 && <BankTransferCard rows={bank} />}
            <section className="bg-white border border-ink/10 rounded-md px-6 py-7">
              <h2 className="text-[22px] mb-2.5">Giving envelope</h2>
              <p className="text-[14.5px] text-ink-soft">
                Available during any of our services. You&apos;ll find these at the back of the church.
              </p>
            </section>
          </div>
        </div>
      </section>
    </main>
  );
}

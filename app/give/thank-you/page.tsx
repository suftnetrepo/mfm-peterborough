import type { Metadata } from 'next';
import Link from 'next/link';
import { GiveHeader } from '../give-header';
import { CheckAgain } from './check-again';
import { ForgetGift } from './forget-gift';
import { churchName } from '@/lib/church';
import { formatMoney, fundLabel, giftView } from '@/lib/giving';
import { getChurchSettings, getGiftStatus } from '@/lib/server-data';

export const metadata: Metadata = { title: 'Your gift', robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';

const TITLES = {
  paid: 'Thank you for your gift',
  unpaid: 'No payment has been taken',
  checking: 'Checking your payment',
  unknown: 'We could not find this gift'
};

const formatDate = (value: string) =>
  new Date(value).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/London' });

// Where Stripe sends the giver afterwards. Anyone can open this address with
// any values, so it only says which gift to ask Jerur about, never how it went.
export default async function ThankYouPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { reference } = await searchParams;
  const [gift, settings] = await Promise.all([getGiftStatus(reference), getChurchSettings()]);
  const view = giftView(gift);
  const details = typeof gift === 'object' ? gift : null;

  return (
    <main>
      <GiveHeader title={TITLES[view]} />
      <section className="px-6 pt-16 pb-20">
        <div className="max-w-[480px] mx-auto bg-white border border-ink/10 rounded-md px-6 py-8 text-[15px]">
          <div role="status" className="text-ink-soft">
            {view === 'paid' && <p>Your payment to {churchName(settings?.data)} has been received. God bless you.</p>}
            {view === 'unpaid' && <p>The payment was not completed, so you have not been charged. You can try again when you are ready.</p>}
            {view === 'checking' && <CheckAgain />}
            {view === 'unknown' && (
              <p>If you have just given, please check your email or bank before you try again, or ask us and we will look into it.</p>
            )}
          </div>

          {details && (
            <dl className="mt-5">
              {[
                { label: 'Amount', value: formatMoney(details.amount, details.currency) },
                { label: 'For', value: fundLabel(details.fund) },
                ...(view === 'paid' && details.date ? [{ label: 'Date', value: formatDate(details.date) }] : [])
              ].map(({ label, value }) => (
                <div key={label} className="flex justify-between gap-4 py-3 border-b border-ink/10 last:border-0">
                  <dt className="text-ink-soft">{label}</dt>
                  <dd className="font-semibold text-right">{value}</dd>
                </div>
              ))}
            </dl>
          )}

          <Link
            href={{ paid: '/', unpaid: '/give', checking: '/contact', unknown: '/contact' }[view]}
            className="mt-6 w-full min-h-12 rounded border border-indigo text-indigo font-semibold flex items-center justify-center hover:bg-sage-soft transition-colors"
          >
            {{ paid: 'Back to home', unpaid: 'Try again', checking: 'Contact us', unknown: 'Contact us' }[view]}
          </Link>
        </div>
      </section>
      {view === 'paid' && <ForgetGift />}
    </main>
  );
}

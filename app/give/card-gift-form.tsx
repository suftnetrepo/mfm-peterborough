'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ChurchName } from '@/components/church/church-name';
import { currencySymbol, formatMoney, newGiftId, readGift, saveGift, toAmount } from '@/lib/giving';
import { cn } from '@/lib/utils';
import type { GivingFund } from '@/types/church';

const AMOUNTS = ['10', '25', '50', '100'];
const FIELD =
  'w-full h-[52px] px-4 bg-white border border-[#B6B6B6] rounded text-base text-ink focus:outline-none focus:border-indigo focus:ring-2 focus:ring-indigo/30';
const LABEL = 'block text-[14.5px] font-semibold mb-2';

export function CardGiftForm({ currency, funds }: { currency: string; funds: GivingFund[] }) {
  const [gift, setGift] = useState({ amount: '25', fund: funds[0]?.value ?? '', name: '', email: '' });
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const sending = useRef(false);
  const id = useRef('');
  const amount = toAmount(gift.amount);

  useEffect(() => {
    // Back on the page after leaving Stripe, or after a reload: carry on with the same gift.
    const saved = readGift();
    if (saved && funds.some(({ value }) => value === saved.fund)) {
      id.current = saved.id;
      setGift((current) => ({ ...current, amount: saved.amount, fund: saved.fund }));
    }
    // The browser can bring this page back exactly as it was left, still waiting.
    const onShow = ({ persisted }: PageTransitionEvent) => {
      if (!persisted) return;
      sending.current = false;
      setBusy(false);
      // Empty if the gift has since been paid; the next one is then a new gift.
      id.current = readGift()?.id ?? '';
    };
    window.addEventListener('pageshow', onShow);
    return () => window.removeEventListener('pageshow', onShow);
  }, [funds]);

  /** A changed gift is a different gift. */
  function change(field: keyof typeof gift, value: string) {
    id.current = '';
    saveGift(null);
    setError(null);
    setGift((current) => ({ ...current, [field]: value }));
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (sending.current) return;
    if (!amount) return setError('Please enter an amount, such as 25 or 10.50.');

    sending.current = true;
    setBusy(true);
    setError(null);
    id.current ||= newGiftId();
    saveGift({ id: id.current, amount: gift.amount, fund: gift.fund });

    try {
      const [first_name, ...rest] = gift.name.trim().split(/\s+/);
      const response = await fetch('/api/giving/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: gift.amount.trim(), fund: gift.fund, first_name, last_name: rest.join(' '), email: gift.email.trim(), request_id: id.current
        })
      });
      const result = await response.json();
      if (response.ok) return window.location.assign(result.url);
      // That payment can no longer be used, so the next press starts a new one.
      if (response.status === 409) {
        id.current = '';
        saveGift(null);
      }
      setError(response.status === 409 ? 'That payment page has closed. Please press the button again.' : result.error);
    } catch {
      setError('We could not reach the payment page. Please check your connection and press the button again. You will not be charged twice.');
    }
    sending.current = false;
    setBusy(false);
  }

  return (
    <section className="bg-white border border-ink/10 rounded-md px-6 py-8">
      <h2 className="text-[26px]">Give by card</h2>
      <p className="text-[14.5px] text-ink-soft mb-6">Your gift goes straight to <ChurchName />.</p>

      <form onSubmit={submit} noValidate>
        <fieldset disabled={busy} className="mb-6">
          <legend className={LABEL}>Amount</legend>
          <div className="grid grid-cols-4 gap-2.5 mb-2.5">
            {AMOUNTS.map((preset) => {
              const chosen = amount === Number(preset);
              return (
                <button key={preset} type="button" aria-pressed={chosen} onClick={() => change('amount', preset)}
                  className={cn('h-12 rounded border font-semibold text-[15px] transition-colors',
                    chosen ? 'bg-indigo-deep border-indigo-deep text-white' : 'bg-white border-[#B6B6B6] text-ink hover:border-indigo')}>
                  {formatMoney(Number(preset), currency)}
                </button>
              );
            })}
          </div>
          <div className="flex items-center h-[54px] px-3.5 gap-2.5 border border-[#B6B6B6] rounded text-lg font-semibold focus-within:border-indigo focus-within:ring-2 focus-within:ring-indigo/30">
            <span aria-hidden="true">{currencySymbol(currency)}</span>
            <input aria-label={`Amount in ${currency}`} inputMode="decimal" autoComplete="off" value={gift.amount}
              aria-invalid={Boolean(error) && !amount} onChange={(event) => change('amount', event.target.value)}
              className="w-full h-full bg-transparent focus:outline-none" />
          </div>
        </fieldset>

        <fieldset disabled={busy} className="flex flex-col gap-6">
          <div>
            <label htmlFor="gift-fund" className={LABEL}>What is it for?</label>
            <select id="gift-fund" value={gift.fund} onChange={(event) => change('fund', event.target.value)} className={FIELD}>
              {funds.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="gift-name" className={LABEL}>Your name (optional)</label>
            <input id="gift-name" autoComplete="name" maxLength={100} value={gift.name}
              onChange={(event) => change('name', event.target.value)} className={FIELD} />
          </div>
          <div>
            <label htmlFor="gift-email" className={LABEL}>Email (optional)</label>
            <input id="gift-email" type="email" autoComplete="email" maxLength={100} value={gift.email}
              onChange={(event) => change('email', event.target.value)} className={FIELD} />
          </div>
        </fieldset>

        {error && <p role="alert" className="mt-6 bg-red-50 text-red-700 rounded px-4 py-3 text-sm font-medium">{error}</p>}

        <button type="submit" disabled={busy}
          className="mt-6 w-full min-h-[54px] rounded bg-indigo hover:bg-indigo-deep text-white font-semibold text-base transition-colors disabled:opacity-70">
          {busy ? 'Opening Stripe…' : `Continue to pay${amount ? ` ${formatMoney(amount, currency)}` : ''}`}
        </button>
        <p className="mt-6 text-center text-[13px] text-ink-soft">You&apos;ll pay securely on Stripe&apos;s page. We never see your card number.</p>
      </form>
    </section>
  );
}

'use client';

import { useState } from 'react';

type Row = { label: string; value: string };

/** Browsers offer navigator.clipboard only over https; the older way works everywhere. */
async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const box = document.createElement('textarea');
    box.value = text;
    box.style.position = 'fixed';
    box.style.opacity = '0';
    document.body.append(box);
    box.select();
    const copied = document.execCommand('copy');
    box.remove();
    return copied;
  }
}

export function BankTransferCard({ rows }: { rows: Row[] }) {
  const [message, setMessage] = useState('');

  async function copy() {
    const copied = await copyText(rows.map(({ label, value }) => `${label}: ${value}`).join('\n'));
    setMessage(copied ? 'Copied' : 'Could not copy — please select the details above');
    setTimeout(() => setMessage(''), 2500);
  }

  return (
    <section className="bg-white border border-ink/10 rounded-md px-6 py-7">
      <h2 className="text-[22px] mb-4">Bank transfer</h2>
      <dl>
        {rows.map(({ label, value }) => (
          <div key={label} className="flex justify-between gap-4 py-3 text-[15px] border-b border-ink/10 last:border-0">
            <dt className="text-ink-soft shrink-0">{label}</dt>
            <dd className="font-semibold text-right break-words min-w-0">{value}</dd>
          </div>
        ))}
      </dl>
      <button type="button" onClick={copy}
        className="mt-3 w-full min-h-12 px-3 rounded border border-indigo text-indigo font-semibold text-[15px] hover:bg-sage-soft transition-colors">
        <span aria-live="polite">{message || 'Copy bank details'}</span>
      </button>
    </section>
  );
}

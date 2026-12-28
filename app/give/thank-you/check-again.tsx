'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

const EVERY_MS = 2500;
const TRIES = 8;

/** Asks the server again for about 20 seconds. The page replaces this once it knows. */
export function CheckAgain() {
  const router = useRouter();
  const [tries, setTries] = useState(0);
  const waiting = tries < TRIES;

  useEffect(() => {
    if (!waiting) return;
    const timer = setTimeout(() => {
      router.refresh();
      setTries(tries + 1);
    }, EVERY_MS);
    return () => clearTimeout(timer);
  }, [router, tries, waiting]);

  if (waiting) return <p>This usually takes a few seconds. Please don&apos;t pay again.</p>;
  return (
    <>
      <p>We can&apos;t confirm your payment yet. Please don&apos;t pay again until you have checked.</p>
      <button type="button" onClick={() => setTries(0)} className="mt-4 text-indigo font-semibold underline">Check again</button>
    </>
  );
}

import Link from 'next/link';
import { churchEmail } from '@/lib/church';
import { getChurchSettings } from '@/lib/server-data';

/** Ends "contact us …" with the church's saved email address, or our contact form when none is saved. */
export async function LegalContact() {
  const email = churchEmail((await getChurchSettings())?.data);
  const className = 'text-indigo hover:text-indigo-deep';
  return email ? (
    <>at <a href={`mailto:${email}`} className={className}>{email}</a></>
  ) : (
    <>through <Link href="/contact#form" className={className}>our contact form</Link></>
  );
}

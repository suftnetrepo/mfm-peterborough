import type { Metadata } from 'next';
import { PageHeader } from '@/components/layout/page-header';
import { LegalContact } from '@/components/layout/legal-contact';
import { LegalSection } from '@/components/layout/legal-section';

export const metadata: Metadata = { title: 'Cookies' };

const LAST_UPDATED = 'December 2026';

export default function CookiesPage() {
  return (
    <main>
      <PageHeader eyebrow="Legal" title="Cookie policy" description="How we use cookies on this website." />
      <section className="px-8 py-16">
        <div className="max-w-[720px] mx-auto">
          <p className="text-[13px] text-ink-soft mb-10">Last updated: {LAST_UPDATED}</p>

          <LegalSection title="1. What are cookies?">
            <p>
              Cookies are small text files placed on your device when you visit a website. They&apos;re commonly used to remember your
              preferences, keep you signed in, or track how you use a site over time.
            </p>
          </LegalSection>

          <LegalSection title="2. Do we use cookies?">
            <p>
              No — not currently. This website does not use cookies, or similar technologies like local storage or tracking pixels, for
              analytics, advertising, or marketing purposes. We haven&apos;t added any analytics or advertising tools to this site.
            </p>
          </LegalSection>

          <LegalSection title="3. Essential functionality">
            <p>
              This site doesn&apos;t require you to log in and doesn&apos;t remember any personal preferences between visits, so it doesn&apos;t
              need to set any cookies to function.
            </p>
            <p>
              When you start a card gift, your browser&apos;s session storage keeps the amount, what the gift is for, and a random number for
              that gift. This stops the same gift being taken twice if you press the button again or come back to the page. It does not
              hold your name, email address, or card details, and it is cleared when the gift is paid or you close the tab.
            </p>
          </LegalSection>

          <LegalSection title="4. Third-party links">
            <p>
              Some pages link out to third-party services — for example, Stripe&apos;s payment page when you give by card, or a video-conferencing link for our
              prayer line. Once you leave our website and visit one of these external sites, their own cookie and privacy policies apply,
              not ours. We encourage you to review those before you carry on.
            </p>
          </LegalSection>

          <LegalSection title="5. If this changes">
            <p>
              If we ever add analytics, embedded video, or other tools that use cookies, we will update this page and, where the law
              requires it, ask for your consent first.
            </p>
          </LegalSection>

          <LegalSection title="6. Questions">
            <p>
              If you have any questions about this policy, contact us <LegalContact />.
            </p>
          </LegalSection>
        </div>
      </section>
    </main>
  );
}

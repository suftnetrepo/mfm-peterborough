import type { Metadata } from 'next';
import { Playfair_Display, Inter, IBM_Plex_Mono, Lora } from 'next/font/google';
import './globals.css';
import { Navbar } from '@/components/layout/navbar';
import { Footer } from '@/components/layout/footer';
import { SwrProvider } from '@/components/providers/swr-provider';
import { getChurchName, getChurchSettings, getRegularServices } from '@/lib/server-data';
import { addressLines, churchName } from '@/lib/church';
import { churchConfig } from '@/church.config';

const displayFont = Playfair_Display({ subsets: ['latin'], variable: '--font-display', weight: ['400', '500', '600'] });
const sansFont = Inter({ subsets: ['latin'], variable: '--font-sans', weight: ['400', '500', '600', '700'] });
const monoFont = IBM_Plex_Mono({ subsets: ['latin'], variable: '--font-mono', weight: ['500'] });
// Used only for the home page hero title.
const heroFont = Lora({ subsets: ['latin'], variable: '--font-hero', weight: ['500'], style: ['normal', 'italic'] });

// Set NEXT_PUBLIC_SITE_URL once the site has a real production domain —
// it backs canonical links, Open Graph/Twitter cards, and sitemap.xml/robots.txt.
// Falls back to localhost so metadata resolution doesn't break in dev.
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3001';
const OG_IMAGE = 'https://images.unsplash.com/photo-1609234656388-0ff363383899?w=1200&h=630&fit=crop&q=80';

// Pages are rebuilt with fresh details from Jerur at most every five minutes.
export const revalidate = 300;

export async function generateMetadata(): Promise<Metadata> {
  const name = await getChurchName();

  return {
    metadataBase: new URL(SITE_URL),
    title: {
      // Every page's <title> reads "<Page> — MFM Goshen Assembly"; the home page,
      // which sets no page-specific title, falls back to just the name.
      default: name,
      template: `%s — ${name}`
    },
    description: churchConfig.tagline,
    keywords: [
      name,
      'Mountain of Fire and Miracles Ministries',
      'MFM UK',
      'Church in Peterborough',
      'Pentecostal church Peterborough',
      'Prayer meeting Peterborough',
      'Sunday service Peterborough',
      'Deliverance ministry UK'
    ],
    robots: { index: true, follow: true },
    icons: {
      icon: '/logo.png',
      shortcut: '/logo.png',
      apple: '/logo.png'
    },
    openGraph: {
      title: name,
      description: churchConfig.tagline,
      siteName: name,
      type: 'website',
      locale: 'en_GB',
      images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: name }]
    },
    twitter: {
      card: 'summary_large_image',
      title: name,
      description: churchConfig.tagline,
      images: [OG_IMAGE]
    }
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [settings, services] = await Promise.all([getChurchSettings(), getRegularServices()]);
  const fallback: Record<string, unknown> = {};
  if (settings) fallback['/api/settings'] = settings;
  if (services) fallback['/api/regular-services'] = services;

  // Local-business structured data for search engines (Google's rich results,
  // knowledge panels). Address/phone/email come from the live backend where
  // available so this stays accurate without a separate edit.
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Church',
    name: churchName(settings?.data),
    url: SITE_URL,
    logo: `${SITE_URL}/logo.png`,
    ...(addressLines(settings?.data).length > 0 && {
      address: {
        '@type': 'PostalAddress',
        streetAddress: settings?.data.address?.addressLine1 || undefined,
        addressLocality: settings?.data.address?.town || undefined,
        postalCode: settings?.data.address?.postcode || undefined,
        addressCountry: 'GB'
      }
    }),
    ...(settings?.data?.mobile && { telephone: settings.data.mobile }),
    ...(settings?.data?.email && { email: settings.data.email })
  };

  return (
    <html lang="en" className={`${displayFont.variable} ${sansFont.variable} ${monoFont.variable} ${heroFont.variable}`}>
      <body className="min-h-screen flex flex-col">
        {/* eslint-disable-next-line react/no-danger */}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
        <SwrProvider fallback={fallback}>
          <Navbar />
          <div className="flex-1 flex flex-col">{children}</div>
          <Footer />
        </SwrProvider>
      </body>
    </html>
  );
}

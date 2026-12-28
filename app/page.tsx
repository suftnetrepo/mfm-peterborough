import type { Metadata } from 'next';
import { Hero } from '@/components/home/hero';
import { InfoBar } from '@/components/home/info-bar';
import { WelcomeStatement } from '@/components/home/welcome-statement';
import { QuickCards } from '@/components/home/quick-cards';
import { GetInvolved } from '@/components/home/get-involved';
import { TestimonyBand } from '@/components/home/testimony-band';
import { PhotoGallery } from '@/components/home/photo-gallery';
import { hasFeature } from '@/lib/features';
import { getPhotos } from '@/lib/server-data';
import { churchConfig } from '@/church.config';

export const metadata: Metadata = {
  // No page-specific title here — the home page should just read the church's
  // name in the tab/search result, which is the root layout's title.default.
  // Every other page gets "<Page> — <name>" via the title.template there.
  description: churchConfig.tagline
};

export default async function Home() {
  const photos = await getPhotos();

  return (
    <main>
      <Hero />
      <InfoBar />
      <WelcomeStatement />
      <QuickCards />
      {photos.length > 0 && <PhotoGallery photos={photos} />}
      <GetInvolved />
      {hasFeature('writtenTestimonies') && <TestimonyBand />}
    </main>
  );
}

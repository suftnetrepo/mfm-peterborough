'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { PhotoSlideShow } from '@/components/home/photo-slide-show';
import { churchConfig } from '@/church.config';
import { cn } from '@/lib/utils';
import type { ChurchPhoto } from '@/types/church';

// Lines the first photo up with the page, and lets the row run on to the right.
const GUTTER = 'max(0px, calc((100% - 1160px) / 2))';

/** The church's photos in a row that slides sideways, by arrow or by swipe. Nothing moves by itself. */
export function PhotoGallery({ photos: all }: { photos: ChurchPhoto[] }) {
  const [broken, setBroken] = useState<string[]>([]);
  const [open, setOpen] = useState<number | null>(null);
  const [overflows, setOverflows] = useState(false);
  const row = useRef<HTMLUListElement>(null);
  const photos = all.filter(({ id }) => !broken.includes(id));
  const close = useCallback(() => setOpen(null), []);

  useEffect(() => {
    const list = row.current;
    if (!list) return;
    const measure = () => setOverflows(list.scrollWidth > list.clientWidth + 1);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(list);
    return () => observer.disconnect();
  }, [photos.length]);

  if (photos.length === 0) return null;

  function slide(direction: 1 | -1) {
    const list = row.current;
    const card = list?.querySelector('li');
    if (!list || !card) return;
    const gap = parseFloat(getComputedStyle(list).columnGap) || 0;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    list.scrollBy({ left: direction * (card.offsetWidth + gap), behavior: calm ? 'auto' : 'smooth' });
  }

  const arrow = 'w-12 h-12 rounded-full flex items-center justify-center transition-colors';

  return (
    <section aria-labelledby="gallery-title" className="bg-paper px-8 py-20">
      <div className="max-w-[1160px] mx-auto flex items-end justify-between gap-5 mb-8">
        <div>
          <div className="eyebrow text-sage mb-3.5">Gallery</div>
          <h2 id="gallery-title" className="text-[32px] leading-tight">Life at {churchConfig.shortName}</h2>
        </div>
        {overflows && (
          <div className="flex gap-3 shrink-0">
            <button type="button" onClick={() => slide(-1)} aria-label="Previous photos"
              className={cn(arrow, 'bg-white border border-ink/20 text-indigo-deep hover:bg-sage-soft')}>
              <ChevronLeft size={20} />
            </button>
            <button type="button" onClick={() => slide(1)} aria-label="More photos"
              className={cn(arrow, 'bg-indigo text-white hover:bg-indigo-deep')}>
              <ChevronRight size={20} />
            </button>
          </div>
        )}
      </div>

      <ul ref={row} style={{ paddingInline: GUTTER, scrollPaddingInline: GUTTER }}
        className="flex gap-5 overflow-x-auto overscroll-x-contain snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {photos.map((photo, i) => (
          <li key={photo.id} className="snap-start shrink-0 w-[min(400px,82%)]">
            <button type="button" onClick={() => setOpen(i)} aria-label={`Open photo ${i + 1} of ${photos.length}`}
              className="relative block w-full aspect-[4/3] rounded-md overflow-hidden bg-sage-soft cursor-zoom-in focus-visible:outline focus-visible:outline-[3px] focus-visible:-outline-offset-[3px] focus-visible:outline-gold">
              <Image src={photo.secure_url} alt="" fill sizes="400px" draggable={false} className="object-cover"
                onError={() => setBroken((ids) => [...ids, photo.id])} />
            </button>
          </li>
        ))}
      </ul>

      {open !== null && <PhotoSlideShow photos={photos} start={Math.min(open, photos.length - 1)} onClose={close} />}
    </section>
  );
}

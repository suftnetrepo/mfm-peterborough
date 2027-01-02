'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';
import { useSettings } from '@/hooks/use-settings';
import type { Slider } from '@/types/church';
import { churchConfig } from '@/church.config';

const FALLBACK_FLYERS: Slider[] = [
  { title: churchConfig.name, message: '', status: true, imageOnly: true,
    secure_url: 'https://images.unsplash.com/photo-1415201364774-f6f0bb35f28f?w=800&q=80' },
  { title: 'Prayer Warriors', message: '', status: true, imageOnly: true,
    secure_url: 'https://images.unsplash.com/photo-1504052434569-70ad5836ab65?w=800&q=80' },
  { title: 'Revival Fire', message: '', status: true, imageOnly: true,
    secure_url: 'https://images.unsplash.com/photo-1519558260268-cde7e03a0152?w=800&q=80' },
];

export function Hero() {
  const { settings } = useSettings();
  const sliders = settings?.sliders ?? [];
  const flyers = sliders.filter(s => s.status).length > 0
    ? sliders.filter(s => s.status)
    : FALLBACK_FLYERS;

  const [idx, setIdx] = useState(0);
  const [lightbox, setLightbox] = useState(false);
  const [lbIdx, setLbIdx] = useState(0);
  const [imgErrors, setImgErrors] = useState<Set<string>>(new Set());
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  function markImgError(url: string) {
    setImgErrors(prev => new Set(prev).add(url));
  }

  useEffect(() => {
    if (lightbox) return;
    timer.current = setInterval(() => setIdx(i => (i + 1) % flyers.length), 5000);
    return () => { if (timer.current) clearInterval(timer.current); };
  }, [flyers.length, lightbox]);

  // Close lightbox on Escape
  useEffect(() => {
    if (!lightbox) return;
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') setLightbox(false); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [lightbox]);

  function openLightbox(i: number) {
    setLbIdx(i);
    setLightbox(true);
  }

  function lbPrev() { setLbIdx(i => (i - 1 + flyers.length) % flyers.length); }
  function lbNext() { setLbIdx(i => (i + 1) % flyers.length); }

  const current = flyers[idx];
  const lbCurrent = flyers[lbIdx];

  return (
    <>
      {/* Hero — calm deep purple over a heavily blurred photo, two columns */}
      <div className="w-full relative bg-[#14092c]">
        {/* Background photo — blurred past recognition; scaled up so the soft edges stay out of view */}
        <div className="absolute inset-0 overflow-hidden">
          <Image
            src="https://images.unsplash.com/photo-1609234656388-0ff363383899?w=1600&q=80"
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover object-center blur-[14px] scale-[1.2]"
          />
          {/* Deep purple overlay — slightly lighter on the right */}
          <div className="absolute inset-0"
            style={{ background: 'linear-gradient(to right, rgba(20,9,44,0.95), rgba(30,14,62,0.86))' }}
          />
        </div>
        <div className="relative max-w-[1200px] mx-auto px-8 py-16 grid grid-cols-1 lg:grid-cols-[1.05fr_0.95fr] gap-12 items-center">

          {/* Left — text */}
          <div>
            <h1 className="text-white font-medium mb-5"
              style={{
                fontFamily: 'var(--font-hero), Georgia, serif',
                fontSize: 'clamp(32px, 3.4vw, 44px)',
                lineHeight: 1.22,
                letterSpacing: '-0.01em'
              }}>
              Come as you are.
              <br />Pray with us.
              <br /><em className="italic" style={{ color: '#F3B38A' }}>A God who answers.</em>
            </h1>
            <p className="text-[16px] leading-[1.7] mb-9 max-w-[440px] text-[#E9E4F0]">
              A warm, Bible-believing community devoted to revival, answered prayer, and the
              unlimited demonstration of God&apos;s power. Come and experience it for yourself.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href="/new-here"
                className="inline-flex items-center justify-center h-[46px] px-5 min-[390px]:px-7 rounded-[6px] border border-transparent bg-[#C2500F] hover:bg-[#A8440C] font-semibold text-sm text-white transition-colors">
                Plan your visit
              </Link>
              <Link href="/service-times"
                className="inline-flex items-center justify-center h-[46px] px-5 min-[390px]:px-7 rounded-[6px] border border-[rgba(255,255,255,0.45)] font-semibold text-sm text-white transition-colors">
                Service times
              </Link>
            </div>
          </div>

          {/* Right — flyer carousel as a neat stack, with lightbox */}
          <div className="flex flex-col items-center">
            {/* The extra 24px holds the offset cards, so the whole stack is centred */}
            <div className="pr-6 pb-6" style={{ width: 'calc(78% + 24px)' }}>
              <div className="relative" style={{ aspectRatio: '3/4' }}>
                <div className="absolute inset-0 rounded-[6px] translate-x-6 translate-y-6 bg-[#3b1a78] opacity-[0.55]" />
                <div className="absolute inset-0 rounded-[6px] translate-x-3 translate-y-3 bg-[#4a2196]" />

                {/* Main flyer card — clickable */}
                <button
                  onClick={() => openLightbox(idx)}
                  className="absolute inset-0 rounded-[6px] overflow-hidden cursor-zoom-in focus:outline-none"
                  style={{ boxShadow: '0 14px 32px rgba(0,0,0,0.35)' }}
                  aria-label="View full flyer"
                >
                  {current.secure_url && !imgErrors.has(current.secure_url) ? (
                    <Image
                      key={current.secure_url}
                      src={current.secure_url}
                      alt={current.title || 'MFM flyer'}
                      fill
                      sizes="360px"
                      className="object-cover"
                      priority={idx === 0}
                      onError={() => markImgError(current.secure_url!)}
                    />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center"
                      style={{ background: 'linear-gradient(135deg,#3A0870,#1A0A2E)' }}>
                      <span className="font-display text-white/50 text-lg px-4 text-center">{current.title}</span>
                    </div>
                  )}
                </button>
              </div>
            </div>

            {/* Dots */}
            <div className="mt-6 flex items-center gap-1.5">
              {flyers.map((_, i) => (
                <button key={i} onClick={() => setIdx(i)} aria-label={`Slide ${i + 1}`}
                  className={`rounded-full transition-all ${i === idx ? 'w-5 h-2 bg-gold' : 'w-2 h-2 bg-white/30 hover:bg-white/50'}`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Lightbox */}
      {lightbox && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center"
          style={{ background: 'rgba(8,3,20,0.92)', backdropFilter: 'blur(6px)' }}
          onClick={e => { if (e.target === e.currentTarget) setLightbox(false); }}
        >
          {/* Close */}
          <button onClick={() => setLightbox(false)}
            className="absolute top-5 right-5 w-10 h-10 rounded-full flex items-center justify-center text-white transition-colors z-10"
            style={{ background: 'rgba(255,255,255,0.1)' }}
            aria-label="Close">
            <X size={20} />
          </button>

          {/* Prev */}
          <button onClick={lbPrev}
            className="absolute left-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full flex items-center justify-center text-white z-10 transition-colors"
            style={{ background: 'rgba(255,255,255,0.1)' }}
            aria-label="Previous">
            <ChevronLeft size={22} />
          </button>

          {/* Full-size flyer */}
          <div className="relative rounded-md overflow-hidden shadow-2xl"
            style={{ maxHeight: '88vh', maxWidth: '520px', width: '90vw', aspectRatio: '3/4' }}>
            {lbCurrent.secure_url && !imgErrors.has(lbCurrent.secure_url) ? (
              <Image
                key={lbCurrent.secure_url}
                src={lbCurrent.secure_url}
                alt={lbCurrent.title || 'MFM flyer'}
                fill
                sizes="520px"
                className="object-cover"
                priority
                onError={() => markImgError(lbCurrent.secure_url!)}
              />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center"
                style={{ background: 'linear-gradient(135deg,#3A0870,#1A0A2E)' }}>
                <span className="font-display text-white/50 text-lg px-4 text-center">{lbCurrent.title}</span>
              </div>
            )}
          </div>

          {/* Next */}
          <button onClick={lbNext}
            className="absolute right-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full flex items-center justify-center text-white z-10 transition-colors"
            style={{ background: 'rgba(255,255,255,0.1)' }}
            aria-label="Next">
            <ChevronRight size={22} />
          </button>

          {/* Lightbox dots */}
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-2">
            {flyers.map((_, i) => (
              <button key={i} onClick={() => setLbIdx(i)} aria-label={`Flyer ${i + 1}`}
                className={`rounded-full transition-all ${i === lbIdx ? 'w-5 h-2 bg-gold' : 'w-2 h-2 bg-white/30 hover:bg-white/50'}`}
              />
            ))}
          </div>
        </div>
      )}
    </>
  );
}

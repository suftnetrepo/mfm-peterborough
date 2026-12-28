'use client';

import { useEffect, useRef, useState, type KeyboardEvent, type TouchEvent } from 'react';
import Image from 'next/image';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { ChurchPhoto } from '@/types/church';

const SWIPE = 50;

/** One photo at a time, over the whole screen. It moves only when asked to. */
export function PhotoSlideShow({ photos, start, onClose }: { photos: ChurchPhoto[]; start: number; onClose: () => void }) {
  const [index, setIndex] = useState(start);
  const dialog = useRef<HTMLDialogElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const count = photos.length;
  const move = (by: number) => setIndex((i) => (i + by + count) % count);

  const close = () => dialog.current?.close();

  // The browser's own dialog keeps the keyboard inside it, closes on Escape
  // and puts the focus back on the photo that was tapped.
  useEffect(() => {
    const { overflow } = document.body.style;
    if (!dialog.current?.open) dialog.current?.showModal();
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = overflow;
    };
  }, []);

  function onKeyDown(event: KeyboardEvent) {
    if (event.key === 'ArrowLeft') move(-1);
    if (event.key === 'ArrowRight') move(1);
  }

  function onTouchStart({ touches }: TouchEvent) {
    touch.current = touches.length === 1 ? { x: touches[0].clientX, y: touches[0].clientY } : null;
  }

  function onTouchEnd({ changedTouches }: TouchEvent) {
    if (!touch.current) return;
    const end = changedTouches[0];
    const across = end.clientX - touch.current.x;
    const down = end.clientY - touch.current.y;
    touch.current = null;
    if (Math.abs(across) > SWIPE && Math.abs(across) > Math.abs(down)) move(across > 0 ? -1 : 1);
  }

  const photo = photos[Math.min(index, count - 1)];
  const button =
    'absolute z-10 w-12 h-12 rounded-full bg-black/50 hover:bg-black/70 border border-white/30 text-white flex items-center justify-center transition-colors';

  return (
    <dialog ref={dialog} aria-label="Church photos" onClose={onClose} onKeyDown={onKeyDown} onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}
      className="fixed inset-0 m-0 w-screen h-dvh max-w-none max-h-none p-0 bg-[#080314] text-white backdrop:bg-[#080314]">
      <Image key={photo.id} src={photo.secure_url} alt={`Church photo ${index + 1} of ${count}`} fill sizes="100vw" priority
        draggable={false} className="object-contain" />

      <p aria-live="polite" className="absolute z-10 top-5 left-5 rounded-full bg-black/50 px-4 py-2.5 text-[14.5px] font-medium">
        {index + 1} of {count}
      </p>
      <button type="button" autoFocus onClick={close} aria-label="Close" className={cn(button, 'top-4 right-4')}>
        <X size={22} />
      </button>
      {count > 1 && (
        <>
          <button type="button" onClick={() => move(-1)} aria-label="Previous photo" className={cn(button, 'left-4 top-1/2 -translate-y-1/2')}>
            <ChevronLeft size={24} />
          </button>
          <button type="button" onClick={() => move(1)} aria-label="Next photo" className={cn(button, 'right-4 top-1/2 -translate-y-1/2')}>
            <ChevronRight size={24} />
          </button>
        </>
      )}
    </dialog>
  );
}

import { useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { categoryLabel } from '../../data/categories';
import type { ProjectItem } from '../../context/SiteContext';

export default function Lightbox({ items, index, onClose, onIndex }: { items: ProjectItem[]; index: number; onClose: () => void; onIndex: (i: number) => void }) {
  const item = items[index];
  const closeRef = useRef<HTMLButtonElement>(null);
  const prev = () => onIndex((index - 1 + items.length) % items.length);
  const next = () => onIndex((index + 1) % items.length);

  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
      before?.focus?.();
    };
  }, []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') prev();
      if (e.key === 'ArrowRight') next();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  // simple swipe support
  const touch = useRef<number | null>(null);
  if (!item) return null;
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={item.title}
      className="fixed inset-0 z-[80] flex items-center justify-center bg-navy/90 p-3 backdrop-blur-sm sm:p-8"
      onClick={onClose}
      onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touch.current === null) return;
        const dx = e.changedTouches[0].clientX - touch.current;
        if (Math.abs(dx) > 50) (dx > 0 ? prev : next)();
        touch.current = null;
      }}
    >
      <figure className="relative w-full max-w-5xl" onClick={(e) => e.stopPropagation()}>
        <img src={item.image} alt={item.title} className="mx-auto max-h-[75vh] w-auto rounded-xl bg-white object-contain shadow-lift" />
        <figcaption className="mt-3 text-center text-white">
          <p className="font-display text-base font-semibold sm:text-lg">{item.title}</p>
          <p className="text-xs text-white/70 sm:text-sm">
            {categoryLabel(item.category)}
            {item.location ? ` · ${item.location}` : ''} · {index + 1} / {items.length}
          </p>
          {item.description && <p className="mx-auto mt-2 max-w-2xl text-sm text-white/85">{item.description}</p>}
        </figcaption>
      </figure>
      <button ref={closeRef} type="button" onClick={onClose} className="absolute right-3 top-3 flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25" aria-label="Close preview">
        <X className="h-5 w-5" />
      </button>
      {items.length > 1 && (
        <>
          <button type="button" onClick={(e) => { e.stopPropagation(); prev(); }} className="absolute left-2 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25 sm:left-5" aria-label="Previous image">
            <ChevronLeft className="h-6 w-6" />
          </button>
          <button type="button" onClick={(e) => { e.stopPropagation(); next(); }} className="absolute right-2 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25 sm:right-5" aria-label="Next image">
            <ChevronRight className="h-6 w-6" />
          </button>
        </>
      )}
    </div>
  );
}

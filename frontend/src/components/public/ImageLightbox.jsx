import { useEffect } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import SmartImage from '../common/SmartImage';

export default function ImageLightbox({ images, activeIndex, onClose, onChangeIndex }) {
  useEffect(() => {
    if (activeIndex === null) return undefined;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onChangeIndex((activeIndex + 1) % images.length);
      if (e.key === 'ArrowLeft') onChangeIndex((activeIndex - 1 + images.length) % images.length);
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeIndex, images.length, onClose, onChangeIndex]);

  if (activeIndex === null || !images[activeIndex]) return null;

  const current = images[activeIndex];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close lightbox"
        className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-md border border-zinc-700 bg-zinc-900 text-white hover:bg-zinc-800"
      >
        <X className="h-5 w-5" />
      </button>

      {images.length > 1 && (
        <>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onChangeIndex((activeIndex - 1 + images.length) % images.length);
            }}
            aria-label="Previous image"
            className="absolute left-4 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-md border border-zinc-700 bg-zinc-900 text-white hover:bg-zinc-800"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onChangeIndex((activeIndex + 1) % images.length);
            }}
            aria-label="Next image"
            className="absolute right-4 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-md border border-zinc-700 bg-zinc-900 text-white hover:bg-zinc-800"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </>
      )}

      <div
        className="max-h-[88vh] max-w-5xl text-center"
        onClick={(e) => e.stopPropagation()}
      >
        <SmartImage
          src={current.url}
          alt={current.caption || `Preview ${activeIndex + 1}`}
          decoding="async"
          wrapperClassName="flex min-h-[260px] min-w-[280px] items-center justify-center rounded-md border border-zinc-800 bg-zinc-950"
          className="max-h-[80vh] w-auto object-contain"
        />
        <div className="mt-3 flex items-center justify-between font-mono text-xs text-zinc-400">
          <span>{current.caption || ''}</span>
          <span>
            {activeIndex + 1} / {images.length}
          </span>
        </div>
      </div>
    </div>
  );
}

import { useCallback, useState } from 'react';
import { ImageOff, Loader2 } from 'lucide-react';

export default function SmartImage({
  src,
  alt = '',
  className = '',
  wrapperClassName = 'h-full w-full',
  compact = false,
  ...imgProps
}) {
  const [loadedSrc, setLoadedSrc] = useState(null);
  const [errorSrc, setErrorSrc] = useState(null);

  const imgRef = useCallback(
    (node) => {
      if (node && src && node.complete && node.naturalWidth > 0) {
        setLoadedSrc(src);
      }
    },
    [src]
  );

  const status = !src || errorSrc === src ? 'error' : loadedSrc === src ? 'loaded' : 'loading';

  return (
    <div className={`relative overflow-hidden ${wrapperClassName}`}>
      {status === 'loading' && (
        <div
          aria-hidden="true"
          className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-zinc-100/90 dark:bg-zinc-900/90"
        >
          <Loader2
            className={`${compact ? 'h-3.5 w-3.5' : 'h-5 w-5'} animate-spin text-accent dark:text-accent-dark`}
          />
          {!compact && (
            <span className="font-mono text-[10px] uppercase tracking-widest text-muted dark:text-muted-dark">
              Loading preview...
            </span>
          )}
        </div>
      )}

      {status === 'error' && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 bg-zinc-100 text-muted dark:bg-zinc-900 dark:text-muted-dark">
          <ImageOff className={compact ? 'h-3.5 w-3.5' : 'h-5 w-5'} />
          {!compact && <span className="font-mono text-[10px] uppercase tracking-wider">Preview unavailable</span>}
        </div>
      )}

      {src && (
        <img
          ref={imgRef}
          src={src}
          alt={alt}
          onLoad={() => setLoadedSrc(src)}
          onError={() => setErrorSrc(src)}
          className={`${className} transition-opacity duration-300 ${
            status === 'loaded' ? 'opacity-100' : 'opacity-0'
          }`}
          {...imgProps}
        />
      )}
    </div>
  );
}

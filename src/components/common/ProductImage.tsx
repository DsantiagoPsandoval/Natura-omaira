import React, { useState, useEffect } from 'react';
import { Sparkles } from 'lucide-react';

interface ProductImageProps {
  src?: string;
  alt: string;
  brandLine?: string;
  reference?: string;
  compact?: boolean;
  className?: string;
  imgClassName?: string;
  loading?: 'lazy' | 'eager';
}

export const ProductImage: React.FC<ProductImageProps> = ({
  src,
  alt,
  brandLine,
  reference,
  compact = false,
  className = '',
  imgClassName = '',
  loading = 'lazy',
}) => {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [src]);

  const cleanSrc = src?.trim();
  const showPlaceholder = !cleanSrc || hasError;

  if (showPlaceholder) {
    if (compact) {
      return (
        <div
          role="img"
          aria-label={alt}
          className={`w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-cream via-beige/60 to-rose-pastel/40 text-coffee p-1 text-center select-none ${className}`}
        >
          <Sparkles className="w-4 h-4 text-rose-deep/80 mb-0.5 shrink-0" />
          <span className="text-[8px] font-bold uppercase tracking-wider text-coffee-light leading-tight line-clamp-1">
            {brandLine ? brandLine.replace(/^Natura\s+/i, '') : 'Natura'}
          </span>
        </div>
      );
    }

    return (
      <div
        role="img"
        aria-label={`${alt} — Fotografía oficial próximamente`}
        className={`w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#FAF6F1] via-[#F4ECE4] to-[#EEDDD4] text-coffee p-6 text-center select-none ${className}`}
      >
        <div className="w-16 h-16 rounded-full bg-white/85 border border-rose-accent/40 shadow-sm flex items-center justify-center mb-3">
          <Sparkles className="w-7 h-7 text-rose-deep" />
        </div>
        <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-sage-dark mb-1">
          {brandLine || 'Natura Omaira'}
        </span>
        <span className="font-serif text-base font-bold text-coffee leading-snug line-clamp-2 max-w-[210px]">
          {alt}
        </span>
        <span className="mt-2.5 inline-flex items-center px-3 py-1 rounded-full bg-white/80 border border-beige-dark text-[10px] font-semibold text-coffee-light">
          Fotografía oficial próximamente
        </span>
        {reference && (
          <span className="mt-1.5 text-[10px] font-mono text-coffee-light/80">
            Ref. {reference}
          </span>
        )}
      </div>
    );
  }

  return (
    <div className={`w-full h-full bg-[#FAF7F3] flex items-center justify-center ${className}`}>
      <img
        src={cleanSrc}
        alt={alt}
        loading={loading}
        onError={() => setHasError(true)}
        className={`w-full h-full object-contain ${imgClassName}`}
      />
    </div>
  );
};

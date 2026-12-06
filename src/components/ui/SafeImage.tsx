import React, { useState } from 'react';
import { Layers } from '@/src/components/ui/lucideIcons';

interface SafeImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export function SafeImage({ src, alt, className = '', fallbackTitle }: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#182235] via-[#111827] to-[#1e1b4b] border border-white/10 text-center p-4 ${className}`}
      >
        <Layers className="w-7 h-7 text-[#8B5CF6] mb-2" aria-hidden="true" />
        {fallbackTitle && (
          <span className="text-xs font-medium text-[#F3F4F6]/80 max-w-[16ch] leading-snug">
            {fallbackTitle}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

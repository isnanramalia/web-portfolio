"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { ImageOff } from "lucide-react";

interface SafeImageProps {
  src?: string | null;
  alt: string;
  width?: number;
  height?: number;
  quality?: number;
  className?: string;
  fallbackClassName?: string;
  fallbackLabel?: string;
  compact?: boolean;
}

export function SafeImage({
  src,
  alt,
  width,
  height,
  quality,
  className = "",
  fallbackClassName = "",
  fallbackLabel,
  compact = false,
}: SafeImageProps) {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [src]);

  if (!src || hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`w-full h-full flex flex-col items-center justify-center bg-[var(--bg-tile)] text-[var(--text-muted)] select-none ${
          compact ? "p-1" : "p-4 gap-1.5 text-center"
        } ${fallbackClassName}`}
      >
        <ImageOff
          className={compact ? "w-4 h-4 opacity-60" : "w-6 h-6 opacity-50"}
        />
        {!compact && (
          <span className="text-[11px] font-mono leading-snug max-w-[180px] line-clamp-2 opacity-80">
            {fallbackLabel || alt}
          </span>
        )}
      </div>
    );
  }

  if (width && height) {
    return (
      <Image
        src={src}
        alt={alt}
        width={width}
        height={height}
        quality={quality}
        onError={() => setHasError(true)}
        className={className}
      />
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      onError={() => setHasError(true)}
      className={className}
    />
  );
}

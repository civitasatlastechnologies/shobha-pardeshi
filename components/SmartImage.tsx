"use client";

// SmartImage — renders an image at its natural aspect ratio.
// On load it reads the intrinsic width/height and sets the container's
// padding-bottom to match, so the image is never cropped or distorted.
// Before load a 16:9 skeleton is shown.

import { useState } from "react";

interface SmartImageProps {
  src: string;
  alt: string;
  className?: string;
  containerClassName?: string;
}

export default function SmartImage({
  src,
  alt,
  className = "",
  containerClassName = "",
}: SmartImageProps) {
  // paddingBottom drives the aspect ratio. null = loading state (16:9 default).
  const [paddingBottom, setPaddingBottom] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);

  function handleLoad(e: React.SyntheticEvent<HTMLImageElement>) {
    const img = e.currentTarget;
    const { naturalWidth, naturalHeight } = img;
    if (naturalWidth > 0 && naturalHeight > 0) {
      const ratio = (naturalHeight / naturalWidth) * 100;
      setPaddingBottom(`${ratio.toFixed(2)}%`);
    }
    setLoaded(true);
  }

  return (
    <div
      className={`relative w-full overflow-hidden ${containerClassName}`}
      style={{ paddingBottom: paddingBottom ?? "56.25%" /* 16:9 skeleton */ }}
    >
      {/* Skeleton shimmer shown until loaded */}
      {!loaded && (
        <div className="absolute inset-0 animate-pulse bg-gradient-to-r from-saffron/10 via-white/5 to-saffron/10" />
      )}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={alt}
        onLoad={handleLoad}
        className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-300 ${
          loaded ? "opacity-100" : "opacity-0"
        } ${className}`}
        loading="lazy"
      />
    </div>
  );
}

"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import Image from "next/image";

export type CarouselItem = {
  id: string;
  type: "PHOTO" | "VIDEO";
  url: string;
  captionEn: string | null;
  captionMr: string | null;
};

type Props = {
  items: CarouselItem[];
  locale?: string;
};

export default function FeaturedCarousel({ items, locale = "en" }: Props) {
  const [current, setCurrent] = useState(0);
  const [videoPlaying, setVideoPlaying] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const touchStartX = useRef<number | null>(null);

  const count = items.length;

  const goTo = useCallback(
    (index: number) => {
      setCurrent(((index % count) + count) % count);
    },
    [count],
  );

  const advance = useCallback(() => {
    setCurrent((prev) => (prev + 1) % count);
  }, [count]);

  // Reset timer whenever the user manually navigates
  const startTimer = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(advance, 4500);
  }, [advance]);

  useEffect(() => {
    if (count <= 1) return;
    startTimer();
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [count, startTimer]);

  // Pause auto-advance while the centered video is playing
  useEffect(() => {
    if (count <= 1) return;
    if (videoPlaying) {
      if (timerRef.current) clearInterval(timerRef.current);
    } else {
      startTimer();
    }
  }, [videoPlaying, count, startTimer]);

  const handleDotClick = (index: number) => {
    goTo(index);
    startTimer();
  };

  if (count === 0) return null;

  // Indices of left, center, right cards
  const leftIdx = (current - 1 + count) % count;
  const rightIdx = (current + 1) % count;

  function getPosition(idx: number): "left" | "center" | "right" | "hidden" {
    if (idx === current) return "center";
    if (idx === leftIdx) return "left";
    if (idx === rightIdx) return "right";
    return "hidden";
  }

  function caption(item: CarouselItem) {
    return locale === "mr"
      ? (item.captionMr ?? item.captionEn ?? "")
      : (item.captionEn ?? item.captionMr ?? "");
  }

  return (
    <div className="relative w-full overflow-hidden select-none">
      {/* Carousel viewport */}
      <div
        className="relative z-10 flex h-[340px] items-center justify-center sm:h-[460px] md:h-[560px] lg:h-[620px]"
        tabIndex={0}
        role="group"
        aria-roledescription="carousel"
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") {
            e.preventDefault();
            handleDotClick(leftIdx);
          }
          if (e.key === "ArrowRight") {
            e.preventDefault();
            handleDotClick(rightIdx);
          }
        }}
        onTouchStart={(e) => {
          touchStartX.current = e.touches[0]?.clientX ?? null;
        }}
        onTouchEnd={(e) => {
          const startX = touchStartX.current;
          touchStartX.current = null;
          if (startX === null) return;
          const endX = e.changedTouches[0]?.clientX ?? startX;
          const delta = endX - startX;
          if (Math.abs(delta) < 40) return;
          if (delta < 0) handleDotClick(rightIdx);
          else handleDotClick(leftIdx);
        }}
      >
        {items.map((item, idx) => {
          const pos = getPosition(idx);
          if (pos === "hidden" && count > 3) return null;

          const isCenter = pos === "center";
          const isLeft = pos === "left";
          const isRight = pos === "right";

          return (
            <div
              key={item.id}
              onClick={() => {
                if (isLeft) handleDotClick(leftIdx);
                if (isRight) handleDotClick(rightIdx);
              }}
              style={{
                position: "absolute",
                transition:
                  "transform 0.6s cubic-bezier(0.25,0.46,0.45,0.94), opacity 0.6s ease, z-index 0s",
                transform: isCenter
                  ? "translateX(0%) scale(1)"
                  : isLeft
                  ? "translateX(-72%) scale(0.85)"
                  : isRight
                  ? "translateX(72%) scale(0.85)"
                  : "translateX(0%) scale(0.7)",
                opacity: isCenter ? 1 : 0.55,
                zIndex: isCenter ? 20 : 10,
                cursor: isCenter ? "default" : "pointer",
                width: "min(86vw, 860px)",
              }}
            >
              <div
                className="relative overflow-hidden rounded-2xl"
                style={{
                  border: isCenter
                    ? "2px solid rgba(255,107,0,0.7)"
                    : "1px solid rgba(255,107,0,0.2)",
                  boxShadow: isCenter
                    ? "0 20px 60px rgba(0,0,0,0.6), 0 0 40px rgba(255,107,0,0.18)"
                    : "0 8px 24px rgba(0,0,0,0.4)",
                  aspectRatio: "16/9",
                }}
              >
                {/* Dark overlay on side cards */}
                {!isCenter && (
                  <div className="absolute inset-0 z-10 bg-[#0a0f2e]/50 rounded-2xl" />
                )}

                {item.type === "VIDEO" ? (
                  <video
                    src={item.url}
                    preload="metadata"
                    controls={isCenter}
                    muted
                    playsInline
                    onPlay={isCenter ? () => setVideoPlaying(true) : undefined}
                    onPause={isCenter ? () => setVideoPlaying(false) : undefined}
                    onEnded={isCenter ? () => setVideoPlaying(false) : undefined}
                    className="h-full w-full bg-black object-contain"
                    style={{ display: "block" }}
                  />
                ) : (
                  <Image
                    src={item.url}
                    alt={caption(item)}
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 95vw, 860px"
                    priority={isCenter}
                  />
                )}
              </div>

              {/* Caption — only on center card */}
              {isCenter && caption(item) && (
                <p className="mt-3 text-center text-base text-[var(--text-secondary)] line-clamp-1">
                  {caption(item)}
                </p>
              )}
            </div>
          );
        })}
      </div>

      {/* Navigation dots */}
      {count > 1 && (
        <div className="relative z-10 mt-6 flex items-center justify-center gap-2">
          {items.map((_, idx) => (
            <button
              key={idx}
              type="button"
              aria-label={`Go to slide ${idx + 1}`}
              onClick={() => handleDotClick(idx)}
              className={`carousel-dot${idx === current ? " active" : ""}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}

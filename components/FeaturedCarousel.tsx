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
  const touchStartY = useRef<number | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const count = items.length;

  const advance = useCallback(() => {
    setCurrent((prev) => (prev + 1) % count);
  }, [count]);

  const startTimer = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(advance, 3000);
  }, [advance]);

  const stopTimer = useCallback(() => {
    if (timerRef.current) { clearInterval(timerRef.current); timerRef.current = null; }
  }, []);

  useEffect(() => {
    if (count <= 1) return;
    startTimer();
    return stopTimer;
  }, [count, startTimer, stopTimer]);

  // Pause auto-advance while a video is playing
  useEffect(() => {
    if (count <= 1) return;
    if (videoPlaying) stopTimer();
    else startTimer();
  }, [videoPlaying, count, startTimer, stopTimer]);

  const goTo = useCallback((index: number) => {
    // Stop any playing video when navigating away
    if (videoRef.current) { videoRef.current.pause(); setVideoPlaying(false); }
    setCurrent(((index % count) + count) % count);
    startTimer();
  }, [count, startTimer]);

  if (count === 0) return null;

  const leftIdx  = (current - 1 + count) % count;
  const rightIdx = (current + 1) % count;

  function getPos(idx: number): "left" | "center" | "right" | "hidden" {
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
    <div className="relative w-full select-none">
      {/* ── Viewport ── */}
      <div
        className="relative z-10 flex h-[300px] items-center justify-center overflow-hidden sm:h-[420px] md:h-[520px] lg:h-[580px]"
        role="region"
        aria-label="Featured media carousel"
        onTouchStart={(e) => {
          touchStartX.current = e.touches[0]?.clientX ?? null;
          touchStartY.current = e.touches[0]?.clientY ?? null;
        }}
        onTouchEnd={(e) => {
          const sx = touchStartX.current; const sy = touchStartY.current;
          touchStartX.current = null; touchStartY.current = null;
          if (sx === null || sy === null) return;
          const dx = (e.changedTouches[0]?.clientX ?? sx) - sx;
          const dy = (e.changedTouches[0]?.clientY ?? sy) - sy;
          if (Math.abs(dx) < 40 || Math.abs(dy) > Math.abs(dx)) return; // ignore vertical swipes
          goTo(dx < 0 ? rightIdx : leftIdx);
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") { e.preventDefault(); goTo(leftIdx); }
          if (e.key === "ArrowRight") { e.preventDefault(); goTo(rightIdx); }
        }}
        tabIndex={0}
      >
        {items.map((item, idx) => {
          const pos = getPos(idx);
          if (pos === "hidden" && count > 3) return null;
          const isCenter = pos === "center";
          const isLeft   = pos === "left";
          const isRight  = pos === "right";

          return (
            <div
              key={item.id}
              onClick={() => {
                if (isLeft)  goTo(leftIdx);
                if (isRight) goTo(rightIdx);
              }}
              style={{
                position: "absolute",
                width: "min(84vw, 840px)",
                transition: "transform 0.55s cubic-bezier(0.25,0.46,0.45,0.94), opacity 0.55s ease",
                transform: isCenter
                  ? "translateX(0%) scale(1)"
                  : isLeft  ? "translateX(-74%) scale(0.84)"
                  : isRight ? "translateX(74%)  scale(0.84)"
                  : "translateX(0%) scale(0.7)",
                opacity: isCenter ? 1 : 0.5,
                zIndex: isCenter ? 20 : 10,
                cursor: isCenter ? "default" : "pointer",
              }}
            >
              <div
                className="relative overflow-hidden rounded-2xl"
                style={{
                  aspectRatio: "16/9",
                  border: isCenter ? "2px solid rgba(255,107,0,0.8)" : "1px solid rgba(255,107,0,0.2)",
                  boxShadow: isCenter
                    ? "0 20px 60px rgba(0,0,0,0.65), 0 0 40px rgba(255,107,0,0.22)"
                    : "0 8px 24px rgba(0,0,0,0.4)",
                }}
              >
                {/* dark vignette on side cards */}
                {!isCenter && (
                  <div className="absolute inset-0 z-10 rounded-2xl bg-[#0a0f2e]/55 pointer-events-none" />
                )}

                {item.type === "VIDEO" ? (
                  <video
                    ref={isCenter ? videoRef : undefined}
                    src={item.url}
                    preload="metadata"
                    controls={isCenter}
                    muted={!isCenter}
                    playsInline
                    onPlay={isCenter ? () => setVideoPlaying(true) : undefined}
                    onPause={isCenter ? () => setVideoPlaying(false) : undefined}
                    onEnded={isCenter ? () => { setVideoPlaying(false); startTimer(); } : undefined}
                    className="h-full w-full bg-black object-contain"
                  />
                ) : (
                  <Image
                    src={item.url}
                    alt={caption(item)}
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 90vw, 840px"
                    priority={isCenter && idx === 0}
                  />
                )}
              </div>

              {isCenter && caption(item) && (
                <p className="mt-3 text-center text-sm font-medium text-[var(--text-secondary)] line-clamp-2 px-4">
                  {caption(item)}
                </p>
              )}
            </div>
          );
        })}
      </div>

      {/* ── Arrows (large, high-contrast) ── */}
      {count > 1 && (
        <>
          <button
            type="button"
            aria-label="Previous slide"
            onClick={() => goTo(leftIdx)}
            className="absolute left-1 top-1/2 z-30 -translate-y-1/2 sm:left-2 md:left-4
              flex h-12 w-12 sm:h-14 sm:w-14 items-center justify-center
              rounded-full
              bg-black/70 text-white
              border-2 border-white/40
              shadow-[0_0_20px_rgba(255,107,0,0.5)]
              transition-all duration-150
              hover:bg-saffron hover:border-saffron hover:scale-110
              active:scale-95"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6 sm:h-7 sm:w-7">
              <polyline points="15 18 9 12 15 6" />
            </svg>
          </button>
          <button
            type="button"
            aria-label="Next slide"
            onClick={() => goTo(rightIdx)}
            className="absolute right-1 top-1/2 z-30 -translate-y-1/2 sm:right-2 md:right-4
              flex h-12 w-12 sm:h-14 sm:w-14 items-center justify-center
              rounded-full
              bg-black/70 text-white
              border-2 border-white/40
              shadow-[0_0_20px_rgba(255,107,0,0.5)]
              transition-all duration-150
              hover:bg-saffron hover:border-saffron hover:scale-110
              active:scale-95"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6 sm:h-7 sm:w-7">
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </button>
        </>
      )}

      {/* ── Dots ── */}
      {count > 1 && (
        <div className="relative z-10 mt-5 flex items-center justify-center gap-2">
          {items.map((_, idx) => (
            <button
              key={idx}
              type="button"
              aria-label={`Go to slide ${idx + 1}`}
              onClick={() => goTo(idx)}
              className={`carousel-dot${idx === current ? " active" : ""}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}

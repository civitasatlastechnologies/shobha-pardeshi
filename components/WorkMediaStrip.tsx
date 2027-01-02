"use client";

// Instagram-style swipeable media strip for a single gallery work: one media
// item fully visible (snap-centered) with neighbours peeking at the sides,
// arrows + dots + native swipe/scroll to move between items.

import { useRef, useState } from "react";
import Image from "next/image";

export type WorkMediaItem = {
  id: string;
  type: "PHOTO" | "VIDEO";
  url: string;
  captionEn: string | null;
  captionMr: string | null;
};

type Props = {
  media: WorkMediaItem[];
  locale: string;
  swipeHint?: string;
  priority?: boolean;
};

function caption(item: WorkMediaItem, locale: string): string {
  return locale === "mr"
    ? (item.captionMr ?? item.captionEn ?? "")
    : (item.captionEn ?? item.captionMr ?? "");
}

export default function WorkMediaStrip({ media, locale, swipeHint, priority = false }: Props) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<Array<HTMLDivElement | null>>([]);
  const [active, setActive] = useState(0);
  const count = media.length;

  if (count === 0) return null;

  function scrollToIndex(index: number) {
    const clamped = ((index % count) + count) % count;
    setActive(clamped);
    const card = cardRefs.current[clamped];
    if (card) {
      card.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
    }
  }

  function step(direction: 1 | -1) {
    scrollToIndex(active + direction);
  }

  function onScroll() {
    const container = scrollRef.current;
    if (!container) return;
    const center = container.scrollLeft + container.clientWidth / 2;
    let best = active;
    let bestDistance = Number.POSITIVE_INFINITY;
    for (let i = 0; i < count; i++) {
      const card = cardRefs.current[i];
      if (!card) continue;
      const cardCenter = card.offsetLeft + card.offsetWidth / 2;
      const distance = Math.abs(cardCenter - center);
      if (distance < bestDistance) {
        bestDistance = distance;
        best = i;
      }
    }
    if (best !== active) setActive(best);
  }

  return (
    <div className="relative w-full">
      {/* Strip viewport */}
      <div
        ref={scrollRef}
        onScroll={onScroll}
        className="snap-x snap-mandatory overflow-x-auto scroll-smooth px-[calc(50%_-_min(46vw,430px))] py-2"
        style={{ scrollbarWidth: "none" }}
      >
        <div className="flex items-stretch gap-4">
          {media.map((item, idx) => (
            <div
              key={item.id}
              ref={(el) => {
                cardRefs.current[idx] = el;
              }}
              className="w-[92vw] shrink-0 snap-center sm:w-[860px]"
            >
              <div
                className="relative overflow-hidden rounded-2xl"
                style={{
                  border: idx === active
                    ? "2px solid rgba(255,107,0,0.7)"
                    : "1px solid rgba(255,107,0,0.2)",
                  boxShadow: idx === active
                    ? "0 20px 60px rgba(0,0,0,0.6), 0 0 40px rgba(255,107,0,0.18)"
                    : "0 8px 24px rgba(0,0,0,0.4)",
                  aspectRatio: "16/9",
                }}
              >
                {item.type === "VIDEO" ? (
                  <video
                    src={item.url}
                    controls
                    preload="metadata"
                    muted
                    playsInline
                    className="h-full w-full bg-black object-contain"
                  />
                ) : (
                  <Image
                    src={item.url}
                    alt={caption(item, locale)}
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 95vw, 860px"
                    priority={priority && idx === 0}
                    quality={100}
                  />
                )}
              </div>

              {caption(item, locale) && (
                <p className="mt-3 text-center text-base leading-relaxed text-[var(--text-secondary)]">
                  {caption(item, locale)}
                </p>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Arrows */}
      {count > 1 && (
        <>
          <button
            type="button"
            aria-label="Previous media"
            onClick={() => step(-1)}
            className="absolute left-0 top-[calc(50%-40px)] z-30 -translate-y-1/2 rounded-full border border-saffron/30 bg-[#0a0f2e]/70 p-2 text-xl leading-none text-saffron backdrop-blur-sm transition-colors hover:border-saffron/60 hover:bg-saffron/10"
          >
            ‹
          </button>
          <button
            type="button"
            aria-label="Next media"
            onClick={() => step(1)}
            className="absolute right-0 top-[calc(50%-40px)] z-30 -translate-y-1/2 rounded-full border border-saffron/30 bg-[#0a0f2e]/70 p-2 text-xl leading-none text-saffron backdrop-blur-sm transition-colors hover:border-saffron/60 hover:bg-saffron/10"
          >
            ›
          </button>
        </>
      )}

      {/* Dots */}
      {count > 1 && (
        <div className="mt-4 flex items-center justify-center gap-2">
          {media.map((_, idx) => (
            <button
              key={idx}
              type="button"
              aria-label={`Go to media ${idx + 1}`}
              onClick={() => scrollToIndex(idx)}
              className={`carousel-dot${idx === active ? " active" : ""}`}
            />
          ))}
        </div>
      )}

      {swipeHint && count > 1 && (
        <p className="mt-3 text-center text-xs uppercase tracking-[0.2em] text-[var(--text-secondary)]/70">
          {swipeHint}
        </p>
      )}
    </div>
  );
}

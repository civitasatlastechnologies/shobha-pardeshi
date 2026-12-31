"use client";

import { useState, useCallback } from "react";
import Image from "next/image";

export type GalleryItemData = {
  id: string;
  type: "PHOTO" | "VIDEO";
  url: string;
  captionEn: string | null;
  captionMr: string | null;
};

type Props = {
  title: string;
  items: GalleryItemData[];
  locale: string;
};

function caption(item: GalleryItemData, locale: string): string {
  return locale === "mr"
    ? (item.captionMr ?? item.captionEn ?? "")
    : (item.captionEn ?? item.captionMr ?? "");
}

export default function GalleryWork({ title, items, locale }: Props) {
  const [current, setCurrent] = useState(0);
  const count = items.length;

  const goTo = useCallback(
    (index: number) => {
      setCurrent(((index % count) + count) % count);
    },
    [count],
  );

  if (count === 0) return null;

  const leftIdx = (current - 1 + count) % count;
  const rightIdx = (current + 1) % count;

  function getPos(idx: number): "left" | "center" | "right" | "hidden" {
    if (idx === current) return "center";
    if (idx === leftIdx) return "left";
    if (idx === rightIdx) return "right";
    return "hidden";
  }

  return (
    <div className="mb-16">
      {/* Work title */}
      <div className="mb-6 flex items-center gap-4">
        <div className="h-px flex-1 bg-gradient-to-r from-transparent via-saffron/40 to-transparent" />
        <h2 className="shrink-0 text-lg font-bold text-saffron sm:text-xl">{title}</h2>
        <div className="h-px flex-1 bg-gradient-to-l from-transparent via-saffron/40 to-transparent" />
      </div>

      {/* Horizontal scroll carousel */}
      <div className="relative overflow-hidden">
        <div
          className="relative flex h-[240px] items-center justify-center sm:h-[320px] md:h-[400px]"
        >
          {items.map((item, idx) => {
            const pos = getPos(idx);
            if (pos === "hidden" && count > 3) return null;

            const isCenter = pos === "center";
            const isLeft = pos === "left";
            const isRight = pos === "right";

            return (
              <div
                key={item.id}
                onClick={() => {
                  if (isLeft) goTo(leftIdx);
                  if (isRight) goTo(rightIdx);
                }}
                style={{
                  position: "absolute",
                  transition:
                    "transform 0.55s cubic-bezier(0.25,0.46,0.45,0.94), opacity 0.55s ease",
                  transform: isCenter
                    ? "translateX(0%) scale(1)"
                    : isLeft
                    ? "translateX(-65%) scale(0.8)"
                    : isRight
                    ? "translateX(65%) scale(0.8)"
                    : "translateX(0%) scale(0.65)",
                  opacity: isCenter ? 1 : 0.45,
                  zIndex: isCenter ? 20 : 10,
                  cursor: isCenter ? "default" : "pointer",
                  width: "min(78vw, 680px)",
                }}
              >
                <div
                  className="relative overflow-hidden rounded-xl"
                  style={{
                    aspectRatio: "16/9",
                    border: isCenter
                      ? "2px solid rgba(255,107,0,0.6)"
                      : "1px solid rgba(255,107,0,0.15)",
                    boxShadow: isCenter
                      ? "0 16px 48px rgba(0,0,0,0.5), 0 0 30px rgba(255,107,0,0.14)"
                      : "0 6px 20px rgba(0,0,0,0.3)",
                  }}
                >
                  {!isCenter && (
                    <div className="absolute inset-0 z-10 rounded-xl bg-[#0a0f2e]/60" />
                  )}

                  {item.type === "VIDEO" ? (
                    <video
                      src={item.url}
                      crossOrigin="anonymous"
                      preload="metadata"
                      controls={isCenter}
                      muted
                      playsInline
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <Image
                      src={item.url}
                      alt={caption(item, locale)}
                      fill
                      className="object-cover"
                      sizes="(max-width: 768px) 90vw, 680px"
                    />
                  )}
                </div>

                {isCenter && caption(item, locale) && (
                  <p className="mt-2 text-center text-xs text-[var(--text-secondary)] line-clamp-1">
                    {caption(item, locale)}
                  </p>
                )}
              </div>
            );
          })}
        </div>

        {/* Navigation arrows */}
        {count > 1 && (
          <>
            <button
              type="button"
              aria-label="Previous"
              onClick={() => goTo(leftIdx)}
              className="absolute left-2 top-1/2 z-30 -translate-y-1/2 rounded-full border border-saffron/30 bg-[#0a0f2e]/70 p-2 text-saffron backdrop-blur-sm hover:border-saffron/60 hover:bg-saffron/10 transition-colors"
            >
              ‹
            </button>
            <button
              type="button"
              aria-label="Next"
              onClick={() => goTo(rightIdx)}
              className="absolute right-2 top-1/2 z-30 -translate-y-1/2 rounded-full border border-saffron/30 bg-[#0a0f2e]/70 p-2 text-saffron backdrop-blur-sm hover:border-saffron/60 hover:bg-saffron/10 transition-colors"
            >
              ›
            </button>
          </>
        )}
      </div>

      {/* Dots */}
      {count > 1 && (
        <div className="mt-4 flex justify-center gap-2">
          {items.map((_, idx) => (
            <button
              key={idx}
              type="button"
              aria-label={`Slide ${idx + 1}`}
              onClick={() => goTo(idx)}
              className={`carousel-dot${idx === current ? " active" : ""}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}

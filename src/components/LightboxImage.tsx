"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, X, ZoomIn } from "lucide-react";

export interface LightboxItem {
  src: string;
  title?: string;
  caption?: string;
  alt?: string;
}

interface LightboxGridProps {
  items: LightboxItem[];
  className?: string;
  aspectClass?: string;
  zoomHint?: string;
}

export function LightboxGallery({
  items,
  className = "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5",
  aspectClass = "aspect-[4/3]",
  zoomHint,
}: LightboxGridProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  useEffect(() => {
    if (activeIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveIndex(null);
      if (e.key === "ArrowRight") setActiveIndex((i) => (i === null ? null : (i + 1) % items.length));
      if (e.key === "ArrowLeft") setActiveIndex((i) => (i === null ? null : (i - 1 + items.length) % items.length));
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [activeIndex, items.length]);

  const active = activeIndex !== null ? items[activeIndex] : null;

  return (
    <>
      <div className={className}>
        {items.map((item, idx) => (
          <button
            key={`${item.src}-${idx}`}
            type="button"
            onClick={() => setActiveIndex(idx)}
            className="group relative text-left luxury-card rounded-2xl overflow-hidden cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#c9a24b]/60"
          >
            <div className={`relative w-full ${aspectClass} overflow-hidden bg-[#0e0e12]`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.src}
                alt={item.alt || item.title || ""}
                loading="lazy"
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent opacity-80 group-hover:opacity-100 transition" />
              <div className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/55 border border-white/15 flex items-center justify-center text-[#e6cb85] opacity-0 group-hover:opacity-100 transition">
                <ZoomIn className="w-4 h-4" />
              </div>
              {(item.title || zoomHint) && (
                <div className="absolute inset-x-0 bottom-0 p-4">
                  {item.title && (
                    <p className="font-serif text-lg text-[#f5f2eb] leading-snug">
                      {item.title}
                    </p>
                  )}
                  {item.caption && (
                    <p className="text-xs text-[#c9c4b8] mt-1 line-clamp-2">
                      {item.caption}
                    </p>
                  )}
                </div>
              )}
            </div>
          </button>
        ))}
      </div>

      {active && activeIndex !== null && (
        <div
          className="fixed inset-0 z-50 bg-black/95 backdrop-blur-md flex items-center justify-center p-4 sm:p-8"
          onClick={() => setActiveIndex(null)}
        >
          <button
            type="button"
            onClick={() => setActiveIndex(null)}
            className="absolute top-5 right-5 w-11 h-11 rounded-full border border-white/20 bg-black/60 text-white hover:border-[#c9a24b] flex items-center justify-center cursor-pointer"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>

          {items.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveIndex((activeIndex - 1 + items.length) % items.length);
                }}
                className="absolute left-3 sm:left-6 w-11 h-11 rounded-full border border-white/20 bg-black/60 text-white hover:border-[#c9a24b] flex items-center justify-center cursor-pointer"
                aria-label="Previous"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveIndex((activeIndex + 1) % items.length);
                }}
                className="absolute right-3 sm:right-6 w-11 h-11 rounded-full border border-white/20 bg-black/60 text-white hover:border-[#c9a24b] flex items-center justify-center cursor-pointer"
                aria-label="Next"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </>
          )}

          <div
            className="max-w-5xl max-h-[88vh] flex flex-col items-center gap-4"
            onClick={(e) => e.stopPropagation()}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={active.src}
              alt={active.alt || active.title || ""}
              className="max-h-[75vh] w-auto rounded-xl border border-white/10 shadow-2xl object-contain"
            />
            {(active.title || active.caption) && (
              <div className="text-center max-w-2xl">
                {active.title && (
                  <p className="font-serif text-xl text-[#f5f2eb]">{active.title}</p>
                )}
                {active.caption && (
                  <p className="text-sm text-[#b7b2a7] mt-1">{active.caption}</p>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}

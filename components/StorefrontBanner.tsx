"use client";
import { useEffect, useState } from "react";
import { useSite } from "@/lib/site-context";

export function StorefrontBanner({ compact = false }: { compact?: boolean }) {
  const { banners, name, tagline } = useSite();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = banners.length;
  useEffect(() => {
    if (paused || count < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => setIndex((i) => (i + 1) % count), 6500);
    return () => window.clearInterval(timer);
  }, [count, paused]);
  const slide = banners[index] ?? banners[0];
  if (!slide) return null;
  const link = slide.link && /^https:\/\//i.test(slide.link) ? slide.link : null;
  return (
    <section aria-label="Highlights" className="relative isolate overflow-hidden bg-brand-dark text-white">
      {/* eslint-disable-next-line @next/next/no-img-element -- tenant media on the configured upload origin */}
      <img src={slide.image} alt="" fetchPriority="high" className="absolute inset-0 -z-10 h-full w-full object-cover" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-brand-dark/95 via-brand/80 to-brand/30" />
      <div className={`mx-auto max-w-7xl px-4 pt-12 md:px-8 md:pt-20 ${compact ? "pb-12" : "pb-36 md:pb-40"}`}>
        <h1 className="max-w-2xl break-words text-3xl font-extrabold md:text-5xl">{slide.title || name}</h1>
        <p className="mt-4 max-w-xl break-words">{slide.subtitle || tagline}</p>
        <div className="mt-4 flex flex-wrap items-center gap-4">
          {link && <a href={link} className="btn-accent" onFocus={() => setPaused(true)}>Learn more</a>}
          {count > 1 && <>
            <button type="button" aria-label="Previous banner" onClick={() => { setPaused(true); setIndex((index + count - 1) % count); }}>←</button>
            <span>{index + 1} / {count}</span>
            <button type="button" aria-label="Next banner" onClick={() => { setPaused(true); setIndex((index + 1) % count); }}>→</button>
            <button type="button" onClick={() => setPaused(!paused)}>{paused ? "Play" : "Pause"}</button>
          </>}
        </div>
      </div>
    </section>
  );
}

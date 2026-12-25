"use client";
import { useEffect, useState } from "react";
import { useSite } from "@/lib/site-context";
import { tr } from "@/lib/i18n";
import { IconArrowRight, IconBus, IconChevronLeft, IconChevronRight, IconPhone } from "./Icons";

const imageRoot = process.env.NEXT_PUBLIC_SHARED_SITE === "1" ? "/bus" : "";

export function StorefrontBanner({
  compact = false,
  ctaHref,
  ctaLabel,
}: {
  compact?: boolean;
  service?: string;
  ctaHref?: string;
  ctaLabel?: string;
}) {
  const { banners, name, tagline, heroImage, contact, locale } = useSite();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [failedImages, setFailedImages] = useState<string[]>([]);

  const validBanners = banners.filter((b) => !failedImages.includes(b.image));
  const count = validBanners.length;
  const currentIndex = count > 0 ? index % count : 0;
  const slide = validBanners[currentIndex];

  useEffect(() => {
    if (paused || count < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => setIndex((i) => (i + 1) % count), 6500);
    return () => window.clearInterval(timer);
  }, [count, paused]);

  const bgImage = slide?.image ?? heroImage ?? `${imageRoot}/img/bus2.jpg`;
  const heading =
    slide?.title ||
    (tagline
      ? `${tagline} — ${name}`
      : tr(locale, `Travel Intercity With ${name}`, `${name}-এর সাথে আরামদায়ক আন্তঃজেলা বাস ভ্রমণ`));
  const subcopy =
    slide?.subtitle ||
    tr(
      locale,
      "Comfortable AC and non-AC coaches, live seat selection, and instant digital tickets booked straight from the operator.",
      "আরামদায়ক এসি ও নন-এসি কোচ, লাইভ সিট নির্বাচন এবং সরাসরি অপারেটর থেকে তাৎক্ষণিক ডিজিটাল টিকিট।",
    );
  const slideLink = slide?.link && /^https:\/\//i.test(slide.link) ? slide.link : null;
  const hotline = contact.hotline || contact.phone;
  const telHref = hotline ? `tel:${hotline.replace(/[^+0-9]/g, "")}` : null;
  const buttonLabel = ctaLabel || tr(locale, "Explore Bus Routes", "বাস রুট দেখুন");

  return (
    <section aria-label="Highlights" className="relative isolate overflow-hidden bg-brand-dark text-white">
      {bgImage && !failedImages.includes(bgImage) && (
        // eslint-disable-next-line @next/next/no-img-element -- tenant media or shared static hero
        <img
          src={bgImage}
          alt=""
          fetchPriority="high"
          onError={() => setFailedImages((prev) => (prev.includes(bgImage) ? prev : [...prev, bgImage]))}
          className="absolute inset-0 -z-20 h-full w-full scale-[1.01] object-cover object-center transition-all duration-700"
        />
      )}
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-slate-950/90 via-brand-dark/75 to-slate-950/35" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-slate-950/60 via-transparent to-slate-950/20" />

      <div
        className={`mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 ${
          compact ? "pb-20 pt-14 md:pb-24 md:pt-20" : "pb-36 pt-14 md:pb-44 md:pt-20"
        }`}
      >
        <div className="max-w-3xl">
          <p className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.15em] text-white/95 backdrop-blur-md">
            <IconBus size={14} className="text-accent" />
            <span>{name} &middot; {tr(locale, "Intercity Coaches", "আন্তঃজেলা কোচ")}</span>
          </p>

          <h1 className="mt-5 break-words font-display text-3xl font-extrabold leading-[1.15] tracking-tight text-white sm:text-5xl lg:text-[3.5rem]">
            {heading}
          </h1>

          {subcopy && (
            <p className="mt-4 max-w-2xl break-words text-base leading-relaxed text-slate-200 sm:text-lg">
              {subcopy}
            </p>
          )}

          {(slideLink || ctaHref || (telHref && hotline)) && (
            <div className="mt-8 flex flex-wrap items-center gap-3">
              {slideLink ? (
                <a
                  href={slideLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  onFocus={() => setPaused(true)}
                  className="btn-accent px-6 py-3 text-sm"
                >
                  <span>{tr(locale, "Learn more", "বিস্তারিত দেখুন")}</span>
                  <IconArrowRight size={16} />
                </a>
              ) : ctaHref ? (
                <a href={ctaHref} className="btn-accent px-6 py-3 text-sm">
                  <span>{buttonLabel}</span>
                  <IconArrowRight size={16} />
                </a>
              ) : null}

              {telHref && hotline && (
                <a
                  href={telHref}
                  className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 py-3 text-sm font-semibold text-white backdrop-blur-md transition hover:bg-white/20"
                >
                  <IconPhone size={15} />
                  <span>{tr(locale, "Counter Hotline", "কাউন্টার হটলাইন")}</span>
                </a>
              )}
            </div>
          )}
        </div>

        {count > 1 && (
          <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-white/15 pt-5">
            <div className="flex items-center gap-2" role="tablist" aria-label="Banner slides">
              {validBanners.map((b, i) => (
                <button
                  key={`${b.image}-${i}`}
                  type="button"
                  role="tab"
                  aria-selected={i === currentIndex}
                  aria-label={`Slide ${i + 1}`}
                  onClick={() => {
                    setPaused(true);
                    setIndex(i);
                  }}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    i === currentIndex ? "w-8 bg-accent" : "w-2 bg-white/40 hover:bg-white/70"
                  }`}
                />
              ))}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label={tr(locale, "Previous banner", "আগের ব্যানার")}
                onClick={() => {
                  setPaused(true);
                  setIndex((currentIndex + count - 1) % count);
                }}
                className="grid size-9 place-items-center rounded-full border border-white/20 bg-white/10 text-white backdrop-blur-md transition hover:bg-white/25"
              >
                <IconChevronLeft size={16} />
              </button>
              <span className="min-w-[3.25rem] text-center text-xs font-semibold tracking-wider text-white/85">
                {currentIndex + 1} / {count}
              </span>
              <button
                type="button"
                aria-label={tr(locale, "Next banner", "পরের ব্যানার")}
                onClick={() => {
                  setPaused(true);
                  setIndex((currentIndex + 1) % count);
                }}
                className="grid size-9 place-items-center rounded-full border border-white/20 bg-white/10 text-white backdrop-blur-md transition hover:bg-white/25"
              >
                <IconChevronRight size={16} />
              </button>
              <button
                type="button"
                onClick={() => setPaused((v) => !v)}
                className="ml-1 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-md transition hover:bg-white/25"
              >
                {paused ? tr(locale, "Play", "চালু") : tr(locale, "Pause", "বিরতি")}
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

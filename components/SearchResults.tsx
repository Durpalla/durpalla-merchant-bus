"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import type { Trip } from "@/lib/types";
import { taka } from "@/lib/merchant";
import { amenityText } from "@/lib/amenities";
import { useSite } from "@/lib/site-context";
import { coachClassLabel, fmtDigits, fmtDuration, fmtTimeLocale, tr } from "@/lib/i18n";

const slots = [
  { k: "morning", en: "Morning (6–12)", bn: "সকাল (৬–১২)", t: (h: number) => h >= 6 && h < 12 },
  { k: "afternoon", en: "Afternoon (12–18)", bn: "দুপুর (১২–১৮)", t: (h: number) => h >= 12 && h < 18 },
  { k: "night", en: "Night (18–6)", bn: "রাত (১৮–৬)", t: (h: number) => h >= 18 || h < 6 },
];

export function SearchResults({ trips, passengers }: { trips: Trip[]; passengers: number }) {
  const { locale } = useSite();
  const classesList = useMemo(() => [...new Set(trips.map((t) => t.coachClass).filter(Boolean))], [trips]);
  const fareCap = useMemo(() => Math.max(500, Math.ceil(Math.max(0, ...trips.map((t) => t.fare)) / 100) * 100), [trips]);
  const [cls, setCls] = useState<string[]>([]);
  const [slot, setSlot] = useState<string[]>([]);
  const [maxFare, setMaxFare] = useState(Number.POSITIVE_INFINITY);
  const [sort, setSort] = useState("departure");
  const [showFilters, setShowFilters] = useState(false);
  const toggle = (arr: string[], set: (v: string[]) => void, v: string) => set(arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);

  const list = useMemo(() => {
    const r = trips.filter((t) => {
      const h = Number(t.departure.slice(0, 2));
      return (!cls.length || cls.includes(t.coachClass)) && (!slot.length || slots.some((s) => slot.includes(s.k) && s.t(h))) && t.fare <= maxFare;
    });
    return r.sort((a, b) => (sort === "fare" ? a.fare - b.fare : a.departure.localeCompare(b.departure)));
  }, [trips, cls, slot, maxFare, sort]);

  const filters = (
    <div className="space-y-6">
      <fieldset>
        <legend className="mb-2 text-sm font-bold">{tr(locale, "Coach class", "কোচ শ্রেণি")}</legend>
        {classesList.map((c) => (
          <label key={c} className="flex items-center gap-2 py-1 text-sm"><input type="checkbox" className="accent-[var(--brand)]" checked={cls.includes(c)} onChange={() => toggle(cls, setCls, c)} />{coachClassLabel(c, locale)}</label>
        ))}
      </fieldset>
      <fieldset>
        <legend className="mb-2 text-sm font-bold">{tr(locale, "Departure time", "ছাড়ার সময়")}</legend>
        {slots.map((s) => (
          <label key={s.k} className="flex items-center gap-2 py-1 text-sm"><input type="checkbox" className="accent-[var(--brand)]" checked={slot.includes(s.k)} onChange={() => toggle(slot, setSlot, s.k)} />{tr(locale, s.en, s.bn)}</label>
        ))}
      </fieldset>
      <div>
        <label htmlFor="fare" className="mb-2 block text-sm font-bold">{tr(locale, "Max fare", "সর্বোচ্চ ভাড়া")}: {taka(Math.min(maxFare, fareCap), locale)}</label>
        <input id="fare" type="range" min={0} max={fareCap} step={50} value={Math.min(maxFare, fareCap)} onChange={(e) => setMaxFare(Number(e.target.value))} className="w-full accent-[var(--accent)]" />
      </div>
      <button type="button" className="text-sm font-semibold text-brand underline" onClick={() => { setCls([]); setSlot([]); setMaxFare(Number.POSITIVE_INFINITY); }}>{tr(locale, "Reset filters", "ফিল্টার রিসেট করুন")}</button>
    </div>
  );

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[260px_1fr]">
      <aside className="card hidden h-fit p-5 lg:block" aria-label={tr(locale, "Filters", "ফিল্টার")}><h2 className="mb-4 font-bold">{tr(locale, "Filters", "ফিল্টার")}</h2>{filters}</aside>
      <section aria-label={tr(locale, "Available buses", "উপলব্ধ বাস")}>
        <div className="mb-4 flex items-center justify-between gap-3">
          <p className="text-sm text-slate-600"><b className="text-slate-900">{fmtDigits(list.length, locale)}</b> {tr(locale, "buses found", "টি বাস পাওয়া গেছে")}</p>
          <div className="flex items-center gap-2">
            <button type="button" className="btn-outline !py-1.5 text-sm lg:hidden" onClick={() => setShowFilters(true)}>{tr(locale, "Filters", "ফিল্টার")}</button>
            <label className="sr-only" htmlFor="sort">{tr(locale, "Sort by", "সাজান")}</label>
            <select id="sort" className="field !w-auto !py-1.5" value={sort} onChange={(e) => setSort(e.target.value)}>
              <option value="departure">{tr(locale, "Earliest departure", "আগে ছাড়ার সময়")}</option><option value="fare">{tr(locale, "Lowest fare", "কম ভাড়া")}</option>
            </select>
          </div>
        </div>
        <ul className="space-y-4">
          {list.map((t) => (
            <li key={t.id} className="card p-4 md:p-5">
              <div className="flex flex-col gap-4 md:flex-row md:items-center">
                <div className="md:w-52">
                  <p className="font-bold">{t.operator}</p>
                  <p className="text-xs text-slate-500">{[t.vehicleName, t.coachNo, coachClassLabel(t.coachClass, locale)].filter(Boolean).join(" · ")}</p>
                  {t.rating && t.rating.count > 0 && <p className="mt-1 text-xs font-semibold text-amber-600">★ {fmtDigits(t.rating.rating, locale)} <span className="font-normal text-slate-500">({fmtDigits(t.rating.count, locale)})</span></p>}
                  {t.amenities.length > 0 && <p className="mt-1 text-[11px] text-slate-500">{t.amenities.slice(0, 4).map((a) => amenityText(a, locale)).join(" · ")}</p>}
                </div>
                <div className="flex flex-1 items-center justify-between gap-3 text-center">
                  <div><p className="text-xl font-extrabold whitespace-nowrap">{fmtTimeLocale(t.departure, locale)}</p><p className="text-xs text-slate-500">{t.from}</p></div>
                  <div className="flex-1 text-xs text-slate-500"><p>{fmtDuration(t.duration, locale) || "\u00a0"}</p><div className="my-1 h-px bg-slate-300" /><p>{tr(locale, "Non-stop", "নন-স্টপ")}</p></div>
                  <div><p className="text-xl font-extrabold whitespace-nowrap">{fmtTimeLocale(t.arrival, locale) || "—"}</p><p className="text-xs text-slate-500">{t.to}</p></div>
                </div>
                <div className="flex items-center justify-between gap-4 border-t pt-3 md:w-48 md:flex-col md:items-end md:border-0 md:pt-0">
                  <div className="md:text-right">
                    <p className="text-xl font-extrabold text-accent">{taka(t.fare, locale)}</p>
                    <p className={`text-xs ${t.seatsLeft < 10 ? "text-red-600" : "text-slate-500"}`}>{tr(locale, `${t.seatsLeft} seats left`, `${fmtDigits(t.seatsLeft, locale)}টি আসন বাকি`)}</p>
                  </div>
                  <Link href={`/trip/${t.id}/seats?passengers=${passengers}`} className="btn-accent !py-2 text-sm">{tr(locale, "Select Seats", "আসন নির্বাচন করুন")}</Link>
                </div>
              </div>
              {t.boardingPoints.length > 0 && <p className="mt-3 border-t pt-3 text-xs text-slate-500">{tr(locale, "Boarding", "বোর্ডিং")}: {t.boardingPoints.map((p) => p.name).join(" · ")}</p>}
            </li>
          ))}
          {!list.length && <li className="card p-10 text-center text-slate-500">{tr(locale, "No buses match these filters.", "এই ফিল্টারের সাথে কোনো বাস মেলেনি।")}</li>}
        </ul>
      </section>
      {showFilters && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label={tr(locale, "Filters", "ফিল্টার")}>
          <button className="absolute inset-0 bg-slate-900/50" aria-label={tr(locale, "Close filters", "ফিল্টার বন্ধ করুন")} onClick={() => setShowFilters(false)} />
          <div className="absolute inset-x-0 bottom-0 max-h-[80vh] overflow-y-auto rounded-t-3xl bg-white p-6">
            <div className="mb-4 flex justify-between"><h2 className="font-bold">{tr(locale, "Filters", "ফিল্টার")}</h2><button onClick={() => setShowFilters(false)} aria-label={tr(locale, "Close", "বন্ধ করুন")}>✕</button></div>
            {filters}
            <button className="btn-accent mt-6 w-full" onClick={() => setShowFilters(false)}>{tr(locale, `Show ${list.length} buses`, `${fmtDigits(list.length, locale)}টি বাস দেখুন`)}</button>
          </div>
        </div>
      )}
    </div>
  );
}

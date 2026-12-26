import type { Metadata } from "next";
import { getCities, searchTrips } from "@/lib/transport";
import { BookingForm } from "@/components/BookingForm";
import { SearchResults } from "@/components/SearchResults";
import { StateMessage } from "@/components/StateMessage";
import { getSite } from "@/lib/site";
import { fmtDateLocale, fmtDigits, tr } from "@/lib/i18n";

export async function generateMetadata(): Promise<Metadata> {
  const { locale } = await getSite();
  return { title: tr(locale, "Search buses", "বাস খুঁজুন") };
}

type SP = Promise<Record<string, string | string[] | undefined>>;
const tomorrow = () => new Date(new Date().getTime() + 86400000).toISOString().slice(0, 10);
const one = (v: string | string[] | undefined, d: string) => (Array.isArray(v) ? v[0] : v) ?? d;

/** GET bus/search?from=&to=&date= (cached 60 s per tenant on the API, revalidated here every 60 s). */
export default async function SearchPage({ searchParams }: { searchParams: SP }) {
  const [sp, { locale }] = await Promise.all([searchParams, getSite()]);
  const q = {
    from: one(sp.from, ""), to: one(sp.to, ""), date: one(sp.date, "") || tomorrow(),
    passengers: Math.max(1, Number(one(sp.passengers, "1")) || 1), returnDate: one(sp.returnDate, "") || undefined,
  };
  const ready = Boolean(q.from && q.to);
  const [cities, trips] = await Promise.all([getCities().catch(() => []), ready ? searchTrips(q) : Promise.resolve([])]);
  const formattedDate = fmtDateLocale(q.date, locale);
  return (
    <div className="mx-auto max-w-7xl px-4 py-6 md:px-8">
      <details className="card mb-5 p-4 md:open:p-5" open>
        <summary className="cursor-pointer list-none font-semibold text-brand">
          {ready ? (
            <>
              {q.from} → {q.to} · {formattedDate} ·{" "}
              {tr(locale, `${q.passengers} passenger${q.passengers > 1 ? "s" : ""}`, `${fmtDigits(q.passengers, locale)} জন যাত্রী`)}{" "}
              <span className="text-sm text-accent">({tr(locale, "modify", "পরিবর্তন")})</span>
            </>
          ) : (
            tr(locale, "Search buses", "বাস খুঁজুন")
          )}
        </summary>
        <div className="mt-4"><BookingForm compact initial={q} cities={cities} /></div>
      </details>
      {!ready ? (
        <StateMessage
          title={tr(locale, "Where are you going?", "আপনি কোথায় যাচ্ছেন?")}
          body={tr(locale, "Choose your From and To cities and a journey date.", "যাত্রার স্থান, গন্তব্য এবং তারিখ নির্বাচন করুন।")}
        />
      ) : trips.length ? (
        <SearchResults trips={trips} passengers={q.passengers} />
      ) : (
        <StateMessage
          title={tr(locale, "No buses found", "কোনো বাস পাওয়া যায়নি")}
          body={tr(
            locale,
            `There are no ${q.from} → ${q.to} trips on ${formattedDate}. Try another date.`,
            `${formattedDate} তারিখে ${q.from} → ${q.to} রুটে কোনো বাস নেই। অন্য তারিখ চেষ্টা করুন।`,
          )}
        />
      )}
    </div>
  );
}

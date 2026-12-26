import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ApiError } from "@/lib/storefront";
import { authed, getBooking } from "@/lib/account";
import { toView } from "@/lib/booking-view";
import { getCopy } from "@/lib/copy";
import { getSite } from "@/lib/site";
import { fmtTimeLocale, tr } from "@/lib/i18n";
import { QrPlaceholder, fmtDate } from "@/components/ui";
import { PriceLines } from "@/components/PriceLines";

export async function generateMetadata(): Promise<Metadata> {
  const { locale } = await getSite();
  return { title: tr(locale, "Booking confirmed", "বুকিং নিশ্চিত") };
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [{ locale }, raw] = await Promise.all([
    getSite(),
    authed(() => getBooking(id), `/booking/${id}/confirmation`).catch((e) => { if (e instanceof ApiError && e.status === 404) notFound(); throw e; }),
  ]);
  const c = getCopy(locale);
  const b = toView(raw, locale);
  const paid = /^(paid|success|completed)$/.test(b.payment?.status ?? "");
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <div className="text-center">
        <div className={`mx-auto grid h-16 w-16 place-items-center rounded-full text-3xl ${paid ? "bg-emerald-100 text-emerald-600" : "bg-amber-100 text-amber-600"}`} aria-hidden>{paid ? "✓" : "…"}</div>
        <h1 className="mt-4 text-2xl font-bold">{paid ? tr(locale, "Booking confirmed!", "বুকিং নিশ্চিত হয়েছে!") : tr(locale, "Booking received", "বুকিং গৃহীত হয়েছে")}</h1>
        <p className="text-slate-600">
          {paid
            ? tr(locale, `Your ${c.ticket} is ready.`, `আপনার ${c.ticket} প্রস্তুত।`)
            : tr(locale, "We are waiting for payment confirmation from the gateway.", "আমরা পেমেন্ট গেটওয়ে থেকে নিশ্চিতকরণের অপেক্ষায় আছি।")}
        </p>
      </div>
      <div className="card mt-8 overflow-hidden">
        <div className="flex items-center justify-between bg-brand px-5 py-3 text-white"><span className="font-semibold">{c.Ticket}</span><span className="text-sm">{c.ref} <b>{b.pnr}</b></span></div>
        <div className="grid gap-6 p-5 sm:grid-cols-[1fr_auto]">
          <div className="space-y-3">
            <p className="text-xl font-bold">{b.title}</p>
            <dl className="grid grid-cols-2 gap-3 text-sm">
              {b.date && (
                <div>
                  <dt className="text-slate-500">{b.endDate ? tr(locale, "Check-in", "চেক-ইন") : tr(locale, "Date", "তারিখ")}</dt>
                  <dd className="font-semibold">{fmtDate(b.date, locale)}{b.time ? ` · ${fmtTimeLocale(b.time, locale)}` : ""}</dd>
                </div>
              )}
              {b.endDate && <div><dt className="text-slate-500">{tr(locale, "Check-out", "চেক-আউট")}</dt><dd className="font-semibold">{fmtDate(b.endDate, locale)}</dd></div>}
              {b.units.length > 0 && <div><dt className="text-slate-500">{c.unitsCol}</dt><dd className="font-semibold">{b.units.join(", ")}</dd></div>}
            </dl>
            <PriceLines b={b} paidLabel={paid ? tr(locale, "Paid", "পরিশোধিত") : tr(locale, "Payable", "প্রদেয়")} locale={locale} />
          </div>
          <div className="mx-auto text-center">
            <QrPlaceholder value={b.pnr} locale={locale} />
            <p className="mt-1 text-xs text-slate-500">{tr(locale, `Show at the ${c.counter}`, `${c.counter}-এ দেখান`)}</p>
          </div>
        </div>
      </div>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
        <Link href={`/account/invoices/${b.id}`} className="btn-outline">{tr(locale, "View invoice", "ইনভয়েস দেখুন")}</Link>
        <Link href={`/account/bookings/${b.id}`} className="btn-outline">{tr(locale, "Booking details", "বুকিং বিস্তারিত")}</Link>
        <Link href="/" className="btn-accent">{c.again}</Link>
      </div>
    </div>
  );
}

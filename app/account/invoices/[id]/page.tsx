import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ApiError } from "@/lib/storefront";
import { authed, getBooking, getInvoice } from "@/lib/account";
import { toView } from "@/lib/booking-view";
import { getSite } from "@/lib/site";
import { taka } from "@/lib/merchant";
import { fmtDigits, poweredByLabel, tr } from "@/lib/i18n";
import { PrintButton } from "@/components/PrintButton";
import { PriceLines } from "@/components/PriceLines";
import { fmtDate } from "@/components/ui";

export async function generateMetadata(): Promise<Metadata> {
  const { locale } = await getSite();
  return { title: tr(locale, "Invoice", "ইনভয়েস") };
}

/** GET bookings/{id} + GET bookings/{id}/invoice (signed PDF/HTML links valid 30 min). */
export default async function Invoice({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [merchant, raw, inv] = await Promise.all([
    getSite(),
    authed(() => getBooking(id), `/account/invoices/${id}`).catch((e) => { if (e instanceof ApiError && e.status === 404) notFound(); throw e; }),
    getInvoice(id).catch(() => null),
  ]);
  const locale = merchant.locale;
  const b = toView(raw, locale);
  const paid = /^(paid|success|completed)$/.test(b.payment?.status ?? "");
  return (
    <div>
      <div className="no-print mb-4 flex items-center justify-between gap-3">
        <Link href={`/account/bookings/${b.id}`} className="text-sm text-slate-500 hover:text-brand">{tr(locale, "‹ Back to booking", "‹ বুকিংয়ে ফিরুন")}</Link>
        <div className="flex gap-2">
          {inv?.pdfUrl && <a href={inv.pdfUrl} className="btn-outline !py-1.5 text-sm" target="_blank" rel="noopener">{tr(locale, "Download PDF", "পিডিএফ ডাউনলোড")}</a>}
          <PrintButton />
        </div>
      </div>
      <article className="mx-auto max-w-[794px] bg-white p-6 shadow-sm ring-1 ring-slate-200 sm:p-10 print:shadow-none print:ring-0">
        <header className="flex flex-col justify-between gap-4 border-b-4 border-brand pb-5 sm:flex-row">
          <div>
            <p className="text-2xl font-extrabold text-brand">{merchant.name}</p>
            <p className="text-xs text-slate-500">{merchant.contact.address}<br />{[merchant.contact.phone, merchant.contact.email].filter(Boolean).join(" · ")}</p>
          </div>
          <div className="sm:text-right">
            <h1 className="text-3xl font-extrabold tracking-wide text-slate-800">{tr(locale, "INVOICE", "ইনভয়েস")}</h1>
            <p className="text-sm">{tr(locale, "No.", "নং")} <b>{inv?.pnr ?? b.pnr}</b></p>
            {b.createdAt && <p className="text-sm">{tr(locale, "Date", "তারিখ")}: {fmtDate(b.createdAt, locale)}</p>}
            <span className={`mt-1 inline-block rounded px-2 py-0.5 text-xs font-bold ${paid ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"}`}>
              {paid ? tr(locale, "PAID", "পরিশোধিত") : tr(locale, "UNPAID", "অপরিশোধিত")}
            </span>
          </div>
        </header>
        <section className="grid gap-4 py-5 text-sm sm:grid-cols-2">
          <div>
            <p className="text-xs font-bold uppercase text-slate-500">{tr(locale, "Booking", "বুকিং")}</p>
            <p className="font-semibold">{b.title}</p>
            <p>{b.date ? fmtDate(b.date, locale) : ""}{b.endDate ? ` – ${fmtDate(b.endDate, locale)}` : ""}</p>
            <p>{b.units.join(", ")}</p>
          </div>
          {b.people.length > 0 && (
            <div className="sm:text-right">
              <p className="text-xs font-bold uppercase text-slate-500">{tr(locale, "Travellers", "যাত্রীবৃন্দ")}</p>
              {b.people.map((p, i) => <p key={i}>{p.name}</p>)}
            </div>
          )}
        </section>
        <div className="max-w-sm sm:ml-auto">
          <PriceLines b={b} paidLabel={paid ? tr(locale, "Total paid", "মোট পরিশোধিত") : tr(locale, "Total payable", "মোট প্রদেয়")} locale={locale} />
        </div>
        {!b.price && inv && <p className="mt-2 text-right text-sm">{tr(locale, "Total", "মোট")} {taka(inv.total, locale)}</p>}
        <footer className="mt-10 border-t pt-4 text-center text-xs text-slate-500">
          {tr(locale, "This is a computer-generated invoice and needs no signature.", "এটি কম্পিউটার-জেনারেটেড ইনভয়েস এবং এতে কোনো স্বাক্ষরের প্রয়োজন নেই।")}
          <br />© {fmtDigits(new Date().getFullYear(), locale)} {merchant.name}. {tr(locale, "All rights reserved.", "সর্বস্বত্ব সংরক্ষিত।")} · {poweredByLabel(merchant.poweredBy.label, locale)}
        </footer>
      </article>
    </div>
  );
}

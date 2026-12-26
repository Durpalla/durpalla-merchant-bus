import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ApiError } from "@/lib/storefront";
import { authed, getBooking, getCancellation } from "@/lib/account";
import { toView } from "@/lib/booking-view";
import { getSite } from "@/lib/site";
import { getCopy } from "@/lib/copy";
import { taka } from "@/lib/merchant";
import { fmtDigits, fmtTimeLocale, statusLabel, tr } from "@/lib/i18n";
import { QrPlaceholder, StatusBadge, fmtDate } from "@/components/ui";
import { PriceLines } from "@/components/PriceLines";
import { CancelButton } from "@/components/CancelButton";
import { PayButton } from "@/components/PayButton";
import { ReviewForm } from "@/components/ReviewForm";

export async function generateMetadata(): Promise<Metadata> {
  const { locale } = await getSite();
  return { title: tr(locale, "Booking details", "বুকিং বিস্তারিত") };
}

export default async function BookingDetails({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [merchant, raw] = await Promise.all([
    getSite(),
    authed(() => getBooking(id), `/account/bookings/${id}`).catch((e) => { if (e instanceof ApiError && e.status === 404) notFound(); throw e; }),
  ]);
  const locale = merchant.locale;
  const c = getCopy(locale);
  const b = toView(raw, locale);
  const paid = b.payment?.status === "paid" || b.payment?.status === "success" || b.payment?.status === "completed";
  const cq = b.status === "upcoming" && paid ? await getCancellation(id).catch(() => null) : null;
  return (
    <div className="space-y-5">
      <nav className="text-sm text-slate-500" aria-label={tr(locale, "Breadcrumb", "ব্রেডক্রাম্ব")}>
        <Link href="/account/bookings" className="hover:text-brand">{tr(locale, "My bookings", "আমার বুকিং")}</Link> › {b.pnr}
      </nav>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">{b.title}</h1><StatusBadge s={b.status} locale={locale} />
      </div>
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1fr_300px]">
        <section className="card p-5">
          <h2 className="mb-4 font-bold">{raw.activity ? tr(locale, "Reservation", "সংরক্ষণ") : c.Trip}</h2>
          <dl className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-3">
            <div><dt className="text-slate-500">{c.ref}</dt><dd className="font-semibold">{b.pnr}</dd></div>
            <div><dt className="text-slate-500">{tr(locale, "Booking ID", "বুকিং আইডি")}</dt><dd className="font-semibold">{b.id}</dd></div>
            {b.date && (
              <div>
                <dt className="text-slate-500">{b.endDate ? tr(locale, "Check-in", "চেক-ইন") : tr(locale, "Date", "তারিখ")}</dt>
                <dd className="font-semibold">{fmtDate(b.date, locale)}{b.time ? ` · ${fmtTimeLocale(b.time, locale)}` : ""}</dd>
              </div>
            )}
            {b.endDate && <div><dt className="text-slate-500">{tr(locale, "Check-out", "চেক-আউট")}</dt><dd className="font-semibold">{fmtDate(b.endDate, locale)}</dd></div>}
            {b.units.length > 0 && <div><dt className="text-slate-500">{raw.activity ? tr(locale, "Quantity", "পরিমাণ") : c.unitsCol}</dt><dd className="font-semibold">{b.units.join(", ")}</dd></div>}
            {b.guests && (
              <div>
                <dt className="text-slate-500">{tr(locale, "Guests", "অতিথি")}</dt>
                <dd className="font-semibold">
                  {tr(
                    locale,
                    `${b.guests.adults} adult${b.guests.adults === 1 ? "" : "s"}${b.guests.children ? `, ${b.guests.children} child` : ""}`,
                    `${fmtDigits(b.guests.adults, locale)} জন প্রাপ্তবয়স্ক${b.guests.children ? `, ${fmtDigits(b.guests.children, locale)} জন শিশু` : ""}`,
                  )}
                </dd>
              </div>
            )}
            <div><dt className="text-slate-500">{tr(locale, "Status", "অবস্থা")}</dt><dd className="font-semibold capitalize">{statusLabel(b.rawStatus, locale)}</dd></div>
          </dl>
          {b.people.length > 0 && (<>
            <h2 className="mb-2 mt-6 font-bold">{tr(locale, "Passengers", "যাত্রীবৃন্দ")}</h2>
            <ul className="divide-y rounded-xl border text-sm">
              {b.people.map((p, i) => <li key={i} className="flex justify-between p-3"><span>{p.name} {p.meta && <span className="text-slate-500">· {p.meta}</span>}</span>{p.unit && <b>{c.unit} {p.unit}</b>}</li>)}
            </ul>
          </>)}
          {raw.seats && raw.seats.length > 0 && (<>
            <h2 className="mb-2 mt-6 font-bold">{c.unitsCol}</h2>
            <ul className="divide-y rounded-xl border text-sm">
              {raw.seats.map((x) => <li key={x.bookingItemId} className="flex justify-between p-3"><span>{c.unit} <b>{x.label ?? x.id}</b>{x.className && <span className="text-slate-500"> · {x.className}</span>}</span><span>{x.fare ? taka(x.fare, locale) : ""}</span></li>)}
            </ul>
          </>)}
          {!!raw.loyaltyPoints && (
            <p className="mt-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
              ⭐ {tr(locale, `You earned ${raw.loyaltyPoints} loyalty points with this booking.`, `এই বুকিংয়ে আপনি ${fmtDigits(raw.loyaltyPoints, locale)} লয়্যালটি পয়েন্ট অর্জন করেছেন।`)}
            </p>
          )}
        </section>
        <aside className="space-y-5">
          <div className="card p-5 text-center">
            <QrPlaceholder value={b.pnr} size={150} locale={locale} />
            <p className="mt-2 text-xs text-slate-500">{tr(locale, `Show this at ${merchant.shortName} ${c.counter}`, `এটি ${merchant.shortName} ${c.counter}-এ দেখান`)}</p>
          </div>
          <div className="card p-5">
            <h2 className="mb-3 font-bold">
              {tr(locale, "Payment", "পেমেন্ট")}{" "}
              {b.payment?.status && <span className="ml-1 text-xs font-medium capitalize text-slate-500">· {statusLabel(b.payment.status, locale)}</span>}
            </h2>
            <PriceLines b={b} paidLabel={paid ? tr(locale, "Paid", "পরিশোধিত") : tr(locale, "Payable", "প্রদেয়")} locale={locale} />
            {!paid && b.status === "upcoming" && <div className="mt-4"><PayButton bookingId={b.id} /></div>}
          </div>
          {b.canReview && <ReviewForm bookingId={b.id} hotelId={b.hotelId} />}
          <div className="flex flex-col gap-2">
            <Link href={`/account/invoices/${b.id}`} className="btn-outline">{tr(locale, "View invoice", "ইনভয়েস দেখুন")}</Link>
            {cq?.cancellable && <CancelButton id={b.id} refundable={cq.refundPreview?.refundable} gatewayFee={cq.refundPreview?.gatewayFee} />}
            {merchant.contact.email && <a href={`mailto:${merchant.contact.email}?subject=Booking ${b.pnr}`} className="text-center text-sm font-semibold text-brand">{tr(locale, "Contact support", "সহায়তায় যোগাযোগ করুন")}</a>}
          </div>
        </aside>
      </div>
    </div>
  );
}

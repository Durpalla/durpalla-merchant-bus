import { taka } from "@/lib/merchant";
import type { BookingView } from "@/lib/booking-view";
import { fmtDigits, tr, type Locale } from "@/lib/i18n";

function lineLabel(label: string, locale?: Locale | string) {
  if (locale !== "bn") return label;
  const lower = label.trim().toLowerCase();
  if (lower === "payment gateway charge" || lower === "gateway fee" || lower === "gateway charge") return "পেমেন্ট গেটওয়ে চার্জ";
  return label;
}

/** Price block from the API (`price` on GET bookings/{id}); the gateway charge line is only present when the customer bears it. */
export function PriceLines({ b, paidLabel, locale }: { b: BookingView; paidLabel?: string; locale?: Locale | string }) {
  const p = b.price;
  if (!p) return <p className="text-sm">{tr(locale, "Total", "মোট")} <b className="text-accent">{taka(b.total, locale)}</b></p>;
  const row = (k: string, v: number, cls = "") => <div key={k} className={`flex justify-between ${cls}`}><dt>{k}</dt><dd>{v < 0 ? `-${taka(-v, locale)}` : taka(v, locale)}</dd></div>;
  return (
    <dl className="space-y-1.5 text-sm">
      {row(tr(locale, "Subtotal", "উপমোট"), p.subtotal)}
      {p.serviceCharge > 0 && row(tr(locale, "Service charge", "সার্ভিস চার্জ"), p.serviceCharge)}
      {p.vat > 0 && row(tr(locale, "VAT", "ভ্যাট"), p.vat)}
      {p.discount > 0 && row(tr(locale, "Discount", "ছাড়"), -p.discount, "text-emerald-700")}
      {(p.lines ?? []).map((l) => row(`${lineLabel(l.label, locale)}${l.percent ? ` (${fmtDigits(l.percent, locale)}%)` : ""}`, l.amount))}
      <div className="flex justify-between border-t pt-2 font-bold"><dt>{paidLabel ?? tr(locale, "Total", "মোট")}</dt><dd className="text-accent">{taka(p.total, locale)}</dd></div>
    </dl>
  );
}

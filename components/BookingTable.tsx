import Link from "next/link";
import type { BookingView } from "@/lib/booking-view";
import { taka } from "@/lib/merchant";
import { getCopy } from "@/lib/copy";
import { fmtTimeLocale, tr, type Locale } from "@/lib/i18n";
import { StatusBadge, fmtDate } from "./ui";

/** Table on desktop, stacked cards on mobile. */
export function BookingTable({ items, locale }: { items: BookingView[]; locale?: Locale | string }) {
  const c = getCopy(locale);
  if (!items.length) return <p className="card p-8 text-center text-slate-500">{tr(locale, "No bookings here yet.", "এখানে এখনো কোনো বুকিং নেই।")}</p>;
  const when = (b: BookingView) => (b.date ? `${fmtDate(b.date, locale)}${b.endDate ? ` – ${fmtDate(b.endDate, locale)}` : b.time ? ` · ${fmtTimeLocale(b.time, locale)}` : ""}` : "—");
  return (
    <>
      <div className="card hidden overflow-hidden md:block">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">{c.ref}</th>
              <th className="px-4 py-3">{c.titleCol}</th>
              <th className="px-4 py-3">{c.dateCol}</th>
              <th className="px-4 py-3">{c.unitsCol}</th>
              <th className="px-4 py-3">{tr(locale, "Amount", "পরিমাণ")}</th>
              <th className="px-4 py-3">{tr(locale, "Status", "অবস্থা")}</th>
              <th className="px-4 py-3"><span className="sr-only">{tr(locale, "Actions", "পদক্ষেপ")}</span></th>
            </tr>
          </thead>
          <tbody>
            {items.map((b) => (
              <tr key={b.id} className="border-t">
                <td className="px-4 py-3 font-semibold">{b.pnr}</td>
                <td className="px-4 py-3">{b.title}</td>
                <td className="px-4 py-3">{when(b)}</td>
                <td className="px-4 py-3">{b.units.join(", ") || "—"}</td>
                <td className="px-4 py-3 font-semibold">{taka(b.total, locale)}</td>
                <td className="px-4 py-3"><StatusBadge s={b.status} locale={locale} /></td>
                <td className="px-4 py-3 text-right"><Link href={`/account/bookings/${b.id}`} className="font-semibold text-brand hover:underline">{tr(locale, "View", "দেখুন")}</Link></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ul className="space-y-3 md:hidden">
        {items.map((b) => (
          <li key={b.id}>
            <Link href={`/account/bookings/${b.id}`} className="card block p-4">
              <div className="flex items-center justify-between"><span className="text-xs text-slate-500">{c.ref} {b.pnr}</span><StatusBadge s={b.status} locale={locale} /></div>
              <p className="mt-1 font-bold">{b.title}</p>
              <p className="text-sm text-slate-500">{when(b)}{b.units.length ? ` · ${b.units.join(", ")}` : ""}</p>
              <p className="mt-2 font-bold text-accent">{taka(b.total, locale)}</p>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}

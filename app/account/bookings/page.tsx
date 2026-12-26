import type { Metadata } from "next";
import Link from "next/link";
import { loadBookings } from "@/lib/loadBookings";
import { authed } from "@/lib/account";
import { getSite } from "@/lib/site";
import { fmtDigits, statusLabel, tr } from "@/lib/i18n";
import { BookingTable } from "@/components/BookingTable";

export async function generateMetadata(): Promise<Metadata> {
  const { locale } = await getSite();
  return { title: tr(locale, "My bookings", "আমার বুকিং") };
}
const tabs = ["upcoming", "completed", "cancelled"] as const;

export default async function Bookings({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const [{ tab: t = "upcoming" }, { locale }] = await Promise.all([searchParams, getSite()]);
  const tab = (tabs as readonly string[]).includes(t) ? (t as (typeof tabs)[number]) : "upcoming";
  const list = await authed(() => loadBookings(tab, 10, locale), "/account/bookings");
  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold">{tr(locale, "My bookings", "আমার বুকিং")}</h1>
      <nav aria-label={tr(locale, "Booking status", "বুকিংয়ের অবস্থা")} className="mb-5 inline-flex rounded-full bg-white p-1 shadow-sm">
        {tabs.map((x) => (
          <Link key={x} href={`?tab=${x}`} aria-current={tab === x ? "page" : undefined}
            className={`rounded-full px-4 py-1.5 text-sm font-medium capitalize ${tab === x ? "bg-brand text-white" : "text-slate-600"}`}>
            {statusLabel(x, locale)}{tab === x ? ` (${fmtDigits(list.length, locale)})` : ""}
          </Link>
        ))}
      </nav>
      <BookingTable items={list} locale={locale} />
    </div>
  );
}

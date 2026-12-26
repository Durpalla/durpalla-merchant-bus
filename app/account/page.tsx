import type { Metadata } from "next";
import Link from "next/link";
import { getLoyalty, requireMe } from "@/lib/account";
import { taka } from "@/lib/merchant";
import { getCopy } from "@/lib/copy";
import { loadBookings } from "@/lib/loadBookings";
import { getSite } from "@/lib/site";
import { fmtDigits, fmtTimeLocale, tr } from "@/lib/i18n";
import { BookingTable } from "@/components/BookingTable";
import { QrPlaceholder, fmtDate } from "@/components/ui";

export async function generateMetadata(): Promise<Metadata> {
  const { locale } = await getSite();
  return { title: tr(locale, "My account", "আমার অ্যাকাউন্ট") };
}

export default async function Dashboard() {
  const { locale } = await getSite();
  const c = getCopy(locale);
  const [me, upcoming, completed, loyalty] = await Promise.all([
    requireMe("/account"), loadBookings("upcoming", 5, locale), loadBookings("completed", 0, locale), getLoyalty().catch(() => null),
  ]);
  const next = upcoming[0];
  const spent = [...upcoming, ...completed].reduce((s, b) => s + b.total, 0);
  const stats = [
    { l: tr(locale, `Upcoming ${c.trips}`, `আসন্ন ${c.trips}`), v: fmtDigits(upcoming.length, locale) },
    { l: tr(locale, `Completed ${c.trips}`, `সম্পন্ন ${c.trips}`), v: fmtDigits(completed.length, locale) },
    { l: tr(locale, "Total spent", "মোট ব্যয়"), v: taka(spent, locale) },
    ...(loyalty?.enabled ? [{ l: tr(locale, `Loyalty points · ${loyalty.tier}`, `লয়্যালটি পয়েন্ট · ${loyalty.tier}`), v: fmtDigits(loyalty.balance.toLocaleString("en-IN"), locale) }] : []),
  ];
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">{tr(locale, `Hello, ${me.name.split(" ")[0]} 👋`, `স্বাগতম, ${me.name.split(" ")[0]} 👋`)}</h1>
        <p className="text-slate-500">{tr(locale, `Here's an overview of your ${c.trips}.`, `এখানে আপনার ${c.trips}-এর সারসংক্ষেপ দেখুন।`)}</p>
      </div>
      <dl className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {stats.map((s) => <div key={s.l} className="card p-4"><dt className="text-xs text-slate-500">{s.l}</dt><dd className="mt-1 text-2xl font-extrabold text-brand">{s.v}</dd></div>)}
      </dl>
      {next && (
        <section className="overflow-hidden rounded-2xl bg-gradient-to-br from-brand-dark to-brand p-5 text-white md:p-6" aria-label={tr(locale, `Next ${c.trip}`, `পরবর্তী ${c.trip}`)}>
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-orange-300">{tr(locale, `Next ${c.trip}`, `পরবর্তী ${c.trip}`)}</p>
              <p className="mt-1 text-2xl font-bold">{next.title}</p>
              <p className="text-white/80">
                {next.date ? fmtDate(next.date, locale) : ""}
                {next.endDate ? ` – ${fmtDate(next.endDate, locale)}` : next.time ? ` · ${fmtTimeLocale(next.time, locale)}` : ""}
                {next.units.length ? ` · ${next.units.join(", ")}` : ""}
              </p>
              <Link href={`/account/bookings/${next.id}`} className="btn-accent mt-4 !py-2 text-sm">{tr(locale, `View ${c.ticket}`, `${c.ticket} দেখুন`)}</Link>
            </div>
            <QrPlaceholder value={next.pnr} size={110} locale={locale} />
          </div>
        </section>
      )}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-bold">{tr(locale, "Upcoming bookings", "আসন্ন বুকিং")}</h2>
          <Link href="/account/bookings" className="text-sm font-semibold text-brand">{tr(locale, "See all", "সব দেখুন")}</Link>
        </div>
        <BookingTable items={upcoming.slice(0, 3)} locale={locale} />
      </section>
    </div>
  );
}

import Image from "next/image";
import Link from "next/link";
import { StorefrontBanner } from "@/components/StorefrontBanner";
import { BookingForm } from "@/components/BookingForm";
import {
  IconArrowRight,
  IconBus,
  IconClock,
  IconMapPin,
  IconPhone,
  IconSearch,
  IconShieldCheck,
  IconSparkles,
  IconStar,
  IconTag,
  IconTicket,
} from "@/components/Icons";
import { fmtDateLocale, fmtDigits, tr } from "@/lib/i18n";
import { taka } from "@/lib/merchant";
import { getHome, getOffers, getSite, type Offer } from "@/lib/site";
import { amenityText, getCities, getContent, popularRoutes } from "@/lib/transport";

export const revalidate = 300;

const imageRoot = process.env.NEXT_PUBLIC_SHARED_SITE === "1" ? "/bus" : "";
const routeImages = [imageRoot + "/img/beach.jpg", imageRoot + "/img/ctg.jpg", imageRoot + "/img/tea.jpg", imageRoot + "/img/sea.jpg"];
const nextWeek = () => new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10);

export default async function Home() {
  const [merchant, home, cities, content, fetchedOffers] = await Promise.all([
    getSite(),
    getHome().catch(() => ({} as Record<string, unknown>)),
    getCities().catch(() => []),
    getContent(),
    getOffers().catch(() => [] as Offer[]),
  ]);
  const locale = merchant.locale;
  const { fleet, seatClasses, stats: st } = content;
  const fleetStats = [
    { v: st.vehicles ? fmtDigits(st.vehicles, locale) : 0, l: tr(locale, st.vehicles === 1 ? "Coach" : "Coaches", "বাস") },
    { v: st.routes ? fmtDigits(st.routes, locale) : 0, l: tr(locale, st.routes === 1 ? "Route" : "Routes", "রুট") },
    { v: st.travellers ? fmtDigits(st.travellers.toLocaleString("en-IN"), locale) : 0, l: tr(locale, "Happy travellers", "সন্তুষ্ট যাত্রী") },
    { v: st.rating ? `${fmtDigits(st.rating, locale)}★` : 0, l: tr(locale, `Avg rating${st.reviews ? ` (${st.reviews})` : ""}`, `গড় রেটিং${st.reviews ? ` (${fmtDigits(st.reviews, locale)})` : ""}`) },
  ].filter((x) => x.v);
  const amenities = content.amenities.map((a) => a.code);
  const popularClass = seatClasses.length > 2 ? seatClasses[1]?.id : undefined;
  const routes = popularRoutes(home);
  const offers = (((home.offers as Offer[]) ?? []).length ? ((home.offers as Offer[]) ?? []) : fetchedOffers).slice(0, 3);
  const date = nextWeek();
  const hotline = merchant.contact.hotline || merchant.contact.phone;
  const telHref = hotline ? `tel:${hotline.replace(/[^+0-9]/g, "")}` : null;

  const trustStats = [
    {
      icon: IconBus,
      value: st.vehicles > 0 ? fmtDigits(st.vehicles, locale) : tr(locale, "Modern", "আধুনিক"),
      label: tr(locale, st.vehicles === 1 ? "Verified Coach" : "Verified Coaches", "যাচাইকৃত কোচ"),
    },
    {
      icon: IconMapPin,
      value: st.routes > 0 ? fmtDigits(st.routes, locale) : routes.length > 0 ? fmtDigits(routes.length, locale) : tr(locale, "Daily", "দৈনিক"),
      label: tr(locale, st.routes === 1 ? "Intercity Route" : "Intercity Routes", "আন্তঃজেলা রুট"),
    },
    {
      icon: IconStar,
      value: st.rating ? `${fmtDigits(st.rating, locale)}★` : st.travellers ? fmtDigits(st.travellers.toLocaleString("en-IN"), locale) : tr(locale, "Live", "লাইভ"),
      label: st.rating
        ? tr(locale, `Passenger Rating${st.reviews ? ` (${st.reviews})` : ""}`, `যাত্রী রেটিং${st.reviews ? ` (${fmtDigits(st.reviews, locale)})` : ""}`)
        : st.travellers
          ? tr(locale, "Happy Travellers", "সন্তুষ্ট যাত্রী")
          : tr(locale, "Interactive Seat Map", "লাইভ সিট ম্যাপ"),
    },
    {
      icon: IconShieldCheck,
      value: tr(locale, "Direct", "সরাসরি"),
      label: tr(locale, "Official Counter Fares", "অফিশিয়াল কাউন্টার ভাড়া"),
    },
  ];

  const bookingSteps = [
    {
      step: fmtDigits("01", locale),
      icon: IconSearch,
      title: tr(locale, "Search Your Route & Date", "রুট ও যাত্রার তারিখ খুঁজুন"),
      body: tr(locale, "Enter your origin, destination, and journey date to inspect live coach schedules and fares.", "যাত্রার স্থান, গন্তব্য ও তারিখ দিয়ে লাইভ বাসের সময়সূচি ও ভাড়া দেখুন।"),
    },
    {
      step: fmtDigits("02", locale),
      icon: IconBus,
      title: tr(locale, "Pick Your Exact Seat & Boarding Point", "পছন্দের আসন ও বোর্ডিং পয়েন্ট বাছুন"),
      body: tr(locale, "Choose your preferred seat on the live bus layout along with your nearest boarding counter.", "লাইভ বাস লেআউট থেকে আপনার পছন্দের আসন এবং নিকটস্থ কাউন্টার নির্বাচন করুন।"),
    },
    {
      step: fmtDigits("03", locale),
      icon: IconTicket,
      title: tr(locale, "Pay Securely & Show Your E-Ticket", "নিরাপদ পেমেন্ট ও তাৎক্ষণিক ই-টিকিট"),
      body: tr(locale, "Complete checkout with bKash, Nagad, or cards and receive an instant e-ticket and PDF invoice.", "বিকাশ, নগদ বা কার্ডে পেমেন্ট সম্পন্ন করে তাৎক্ষণিক ই-টিকিট ও পিডিএফ ইনভয়েস পান।"),
    },
  ];

  const pillars = [
    {
      icon: IconBus,
      title: tr(locale, "Well-Maintained Coaches", "আধুনিক ও আরামদায়ক কোচ"),
      body: tr(locale, "Travel comfortably on inspected AC, business-class, and sleeper coaches built for long-distance journeys.", "দূরপাল্লার আরামদায়ক ভ্রমণের জন্য এসি, বিজনেস ক্লাস ও স্লিপার কোচ।"),
    },
    {
      icon: IconClock,
      title: tr(locale, "Punctual Departures", "সময়মতো যাত্রা"),
      body: tr(locale, "Clear schedules, verified boarding counters, and timely trip updates so you travel with confidence.", "সুনির্দিষ্ট সময়সূচি, যাচাইকৃত কাউন্টার ও সময়মতো ভ্রমণ আপডেট।"),
    },
    {
      icon: IconShieldCheck,
      title: tr(locale, "Official Direct Pricing", "সরাসরি কাউন্টার ভাড়া"),
      body: tr(locale, `Book directly with ${merchant.name} at official counter fares with transparent policies and instant confirmation.`, `তাৎক্ষণিক নিশ্চিতকরণসহ সরাসরি ${merchant.name}-এর অফিশিয়াল ভাড়ায় টিকিট কাটুন।`),
    },
    {
      icon: IconPhone,
      title: tr(locale, "Dedicated Passenger Support", "যাত্রী সহায়তা ডেস্ক"),
      body: hotline
        ? tr(locale, `Questions about counters or schedules? Call our hotline directly at ${hotline}.`, `কাউন্টার বা সময়সূচি জানতে সরাসরি হটলাইনে কল করুন: ${hotline}।`)
        : tr(locale, "Our local operations desk is ready to assist with counter locations, group bookings, and changes.", "কাউন্টার, গ্রুপ বুকিং ও যাত্রা সংক্রান্ত সহায়তায় আমাদের টিম সর্বদা প্রস্তুত।"),
    },
  ];

  return (
    <>
      <StorefrontBanner service="bus" />

      <div className="relative z-10 mx-auto -mt-28 max-w-7xl px-4 sm:px-6 lg:px-8">
        <BookingForm cities={cities} />
      </div>

      <div className="mx-auto mt-6 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="card-elevated grid grid-cols-2 divide-y divide-slate-100 overflow-hidden sm:divide-x sm:divide-y-0 lg:grid-cols-4">
          {trustStats.map((s) => {
            const Icon = s.icon;
            return (
              <div key={s.label} className="flex items-center gap-3.5 p-4 sm:p-5">
                <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-brand-light text-brand">
                  <Icon size={20} />
                </span>
                <div className="min-w-0">
                  <p className="font-display text-lg font-extrabold leading-tight text-slate-900 sm:text-xl">
                    {s.value}
                  </p>
                  <p className="truncate text-xs font-medium text-slate-500">{s.label}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <section id="routes" className="mx-auto max-w-7xl scroll-mt-20 px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="section-eyebrow">
              <IconMapPin size={14} />
              <span>{tr(locale, "Intercity Network", "আন্তঃজেলা নেটওয়ার্ক")}</span>
            </p>
            <h2 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              {tr(locale, "Popular Bus Routes", "জনপ্রিয় বাস রুটসমূহ")}
            </h2>
          </div>
          <Link href="/search" className="inline-flex items-center gap-1.5 text-sm font-bold text-brand hover:text-brand-dark">
            <span>{tr(locale, "Search all routes", "সব রুট খুঁজুন")}</span>
            <IconArrowRight size={15} />
          </Link>
        </div>
        {routes.length > 0 ? (
          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {routes.map((r, i) => (
              <Link
                key={r.from + r.to}
                href={`/search?${new URLSearchParams({ from: r.fromId ?? r.from, to: r.toId ?? r.to, date, passengers: "1" })}`}
                className="card group overflow-hidden p-3 transition duration-200 hover:-translate-y-1 hover:border-brand/30 hover:shadow-xl"
              >
                <div className="relative h-40 overflow-hidden rounded-xl">
                  <Image
                    src={r.image ?? routeImages[i % routeImages.length]}
                    alt={`${r.from} to ${r.to}`}
                    fill
                    sizes="(min-width:1024px) 25vw, 100vw"
                    className="object-cover transition duration-500 group-hover:scale-105"
                  />
                  {r.tripsPerDay > 0 && (
                    <span className="absolute left-2.5 top-2.5 rounded-full bg-slate-950/75 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-sm">
                      {tr(locale, `${r.tripsPerDay} daily trip${r.tripsPerDay > 1 ? "s" : ""}`, `দৈনিক ${fmtDigits(r.tripsPerDay, locale)}টি ট্রিপ`)}
                    </span>
                  )}
                </div>
                <div className="px-1.5 pb-1 pt-3.5">
                  <p className="font-display font-bold text-slate-900">{r.from} → {r.to}</p>
                  <div className="mt-2 flex items-center justify-between">
                    {r.fromFare != null ? (
                      <p className="text-sm font-extrabold text-accent-dark">{tr(locale, "from", "শুরু")} {taka(r.fromFare, locale)}</p>
                    ) : (
                      <span className="text-xs font-medium text-slate-500">{tr(locale, "Live fares", "লাইভ ভাড়া")}</span>
                    )}
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-brand">
                      <span>{tr(locale, "Book", "বুক করুন")}</span>
                      <IconArrowRight size={13} />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="card mt-8 flex flex-col items-start justify-between gap-6 p-6 sm:flex-row sm:items-center sm:p-8">
            <div className="max-w-xl">
              <h3 className="font-display text-lg font-bold text-slate-900">
                {tr(locale, "Search live departures & intercity schedules", "লাইভ বাস ও আন্তঃজেলা সময়সূচি খুঁজুন")}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {tr(
                  locale,
                  `Pick your origin, destination, and journey date above to view available coaches, boarding counters, and seat maps operated by ${merchant.name}.`,
                  `উপরে আপনার যাত্রার স্থান, গন্তব্য ও তারিখ নির্বাচন করে ${merchant.name}-এর বাস, কাউন্টার ও লাইভ সিট ম্যাপ দেখুন।`,
                )}
              </p>
            </div>
            <Link href="/search" className="btn-accent shrink-0">
              <span>{tr(locale, "Browse Schedules", "সময়সূচি দেখুন")}</span>
              <IconArrowRight size={15} />
            </Link>
          </div>
        )}
      </section>

      {(fleet.length > 0 || amenities.length > 0) && (
        <section id="fleet" className="scroll-mt-16 bg-gradient-to-br from-brand-dark via-brand to-brand-dark py-16 text-white">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-amber-300">{tr(locale, "Our Fleet", "আমাদের বহর")}</p>
                <h2 className="mt-2 font-display text-2xl font-extrabold md:text-3xl">{tr(locale, "Our Coaches & Onboard Amenities", "আমাদের বাস ও সুযোগ-সুবিধা")}</h2>
              </div>
              {fleetStats.length > 0 && (
                <dl className="grid grid-cols-2 gap-3 text-center sm:grid-cols-4 md:gap-6">
                  {fleetStats.map((x) => (
                    <div key={x.l} className="rounded-2xl bg-white/10 px-4 py-3 ring-1 ring-white/15 backdrop-blur-sm">
                      <dt className="sr-only">{x.l}</dt>
                      <dd className="font-display text-xl font-extrabold md:text-2xl">{x.v}</dd>
                      <p className="text-[11px] text-white/75 md:text-xs">{x.l}</p>
                    </div>
                  ))}
                </dl>
              )}
            </div>
            {fleet.length > 0 && (
              <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {fleet.slice(0, 8).map((v, i) => (
                  <div key={v.id} className="overflow-hidden rounded-2xl bg-white/10 p-3 ring-1 ring-white/15 backdrop-blur-sm">
                    <div className="relative h-32 overflow-hidden rounded-xl md:h-36">
                      <Image src={v.images[0] ?? routeImages[i % routeImages.length]} alt={v.name} fill sizes="(min-width:1024px) 25vw, 50vw" className="object-cover" />
                    </div>
                    <p className="mt-3 font-display font-bold">{v.name}</p>
                    <p className="mt-0.5 text-xs text-white/75">
                      {[v.isAc ? tr(locale, "AC", "এসি") : tr(locale, "Non-AC", "নন-এসি"), v.seats ? tr(locale, `${v.seats} seats`, `${fmtDigits(v.seats, locale)} আসন`) : "", v.rating ? `${fmtDigits(v.rating.rating, locale)}★` : ""].filter(Boolean).join(" · ")}
                    </p>
                  </div>
                ))}
              </div>
            )}
            {amenities.length > 0 && (
              <ul className="mt-8 flex flex-wrap gap-2.5 text-sm">
                {amenities.map((x) => (
                  <li key={x} className="rounded-full bg-white/10 px-4 py-1.5 font-medium ring-1 ring-white/15">
                    {amenityText(x, locale)}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      )}

      {seatClasses.length > 0 && (
        <section id="classes" className="mx-auto max-w-7xl scroll-mt-20 px-4 py-14 sm:px-6 lg:px-8">
          <p className="section-eyebrow">
            <IconTicket size={14} />
            <span>{tr(locale, "Coach Classes", "কোচ শ্রেণি")}</span>
          </p>
          <h2 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            {tr(locale, "Choose Your Seat Class", "আসনের শ্রেণি বাছুন")}
          </h2>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {seatClasses.map((c) => (
              <article
                key={c.id}
                className={`card relative flex flex-col justify-between p-6 transition hover:shadow-lg ${
                  c.id === popularClass ? "ring-2 ring-accent" : ""
                }`}
              >
                {c.id === popularClass && (
                  <span className="absolute right-4 top-4 rounded-full bg-accent px-3 py-1 text-xs font-bold text-white">
                    {tr(locale, "Most Popular", "জনপ্রিয়")}
                  </span>
                )}
                <div>
                  <h3 className="font-display text-lg font-bold text-slate-900">
                    {c.name}{c.isAc ? tr(locale, " (AC)", " (এসি)") : ""}
                  </h3>
                  <p className="mt-1 text-xs font-medium text-slate-500">
                    {c.capacity > 1 ? tr(locale, `Up to ${c.capacity} persons`, `সর্বোচ্চ ${fmtDigits(c.capacity, locale)} জন`) : tr(locale, "1 passenger", "১ জন যাত্রী")}
                  </p>
                </div>
                <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4">
                  <p className="font-display text-xl font-extrabold text-accent-dark">
                    {taka(c.fromFare, locale)}{c.toFare > c.fromFare ? "+" : ""}
                  </p>
                  <Link href="/search" className="btn-accent !px-4 !py-2 text-xs">
                    {tr(locale, "Select", "নির্বাচন করুন")}
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="section-eyebrow">
            <IconSparkles size={14} />
            <span>{tr(locale, "Quick & Easy", "দ্রুত ও সহজ")}</span>
          </p>
          <h2 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            {tr(locale, "How Online Bus Booking Works", "অনলাইনে বাস বুকিং যেভাবে কাজ করে")}
          </h2>
        </div>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {bookingSteps.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.step} className="card p-6">
                <div className="flex items-center justify-between">
                  <span className="grid size-11 place-items-center rounded-2xl bg-brand-light text-brand">
                    <Icon size={20} />
                  </span>
                  <span className="font-display text-2xl font-extrabold text-slate-200">{item.step}</span>
                </div>
                <h3 className="mt-4 font-display text-base font-bold text-slate-900">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.body}</p>
              </div>
            );
          })}
        </div>
      </section>

      <section id="offers" className="mx-auto max-w-7xl scroll-mt-20 px-4 py-14 sm:px-6 lg:px-8">
        <p className="section-eyebrow">
          <IconTag size={14} />
          <span>{tr(locale, "Special Deals", "বিশেষ অফার")}</span>
        </p>
        <h2 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
          {tr(locale, "Exclusive Offers", "আকর্ষণীয় ছাড় ও অফার")}
        </h2>
        {offers.length > 0 ? (
          <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {offers.map((offer) => (
              <article
                key={offer.id}
                className="card flex flex-col justify-between gap-4 overflow-hidden p-5 transition hover:border-brand/30 hover:shadow-md"
              >
                <div>
                  {offer.image && (
                    <div className="relative mb-4 h-36 overflow-hidden rounded-xl">
                      <Image src={offer.image} alt="" fill sizes="(min-width:768px) 33vw, 100vw" className="object-cover" />
                    </div>
                  )}
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-accent/10 px-3 py-1 text-xs font-bold text-accent-dark">
                      <IconTag size={12} />
                      <span>{tr(locale, "Promo", "প্রোমো")}</span>
                    </span>
                    {offer.endsAt && (
                      <span className="text-xs font-medium text-slate-500">
                        {tr(locale, "Valid until", "মেয়াদ")} {fmtDateLocale(offer.endsAt, locale)}
                      </span>
                    )}
                  </div>
                  <h3 className="mt-3 font-display text-lg font-bold text-slate-900">{offer.title}</h3>
                  {(offer.subtitle || offer.description) && (
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{offer.subtitle || offer.description}</p>
                  )}
                </div>
                {offer.code && (
                  <div className="flex items-center justify-between rounded-xl border border-dashed border-brand/40 bg-brand-light/60 px-3.5 py-2.5">
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-600">{tr(locale, "Code", "কোড")}</span>
                    <code className="font-mono text-sm font-extrabold tracking-wider text-brand-dark">{offer.code}</code>
                  </div>
                )}
              </article>
            ))}
          </div>
        ) : (
          <div className="card mt-6 flex flex-col items-start justify-between gap-5 p-6 sm:flex-row sm:items-center sm:p-8">
            <div className="max-w-xl">
              <h3 className="font-display text-base font-bold text-slate-900">
                {tr(locale, "Direct operator fares & group booking savings", "সরাসরি অপারেটর ভাড়া ও গ্রুপ বুকিং সুবিধা")}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                {tr(
                  locale,
                  `Seasonal promo codes appear here automatically. Booking for a group or corporate charter? Contact ${merchant.name} directly for tailored fares.`,
                  `মৌসুমি প্রোমো কোড এখানে স্বয়ংক্রিয়ভাবে দেখাবে। গ্রুপ বা কর্পোরেট রিজার্ভেশনের জন্য সরাসরি ${merchant.name}-এর সাথে যোগাযোগ করুন।`,
                )}
              </p>
            </div>
            <Link href="/contact" className="btn-outline shrink-0">
              <span>{tr(locale, "Ask About Group Rates", "গ্রুপ ভাড়া জানুন")}</span>
            </Link>
          </div>
        )}
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="section-eyebrow">
            <IconShieldCheck size={14} />
            <span>{tr(locale, `The ${merchant.shortName} Standard`, `${merchant.shortName}-এর মান`)}</span>
          </p>
          <h2 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            {tr(locale, `Why Travel With ${merchant.name}`, `কেন ${merchant.name}-এর সাথে ভ্রমণ করবেন`)}
          </h2>
        </div>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {pillars.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div key={pillar.title} className="card p-6">
                <span className="grid size-11 place-items-center rounded-2xl bg-brand-light text-brand">
                  <Icon size={20} />
                </span>
                <h3 className="mt-4 font-display text-base font-bold text-slate-900">{pillar.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{pillar.body}</p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="relative isolate overflow-hidden rounded-3xl bg-gradient-to-br from-brand-dark via-brand to-brand-dark px-6 py-10 text-white shadow-xl sm:px-10 md:px-14 md:py-14">
          <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-24 size-80 rounded-full bg-accent/25 blur-3xl" />
          <div aria-hidden="true" className="pointer-events-none absolute -bottom-24 left-1/3 size-72 rounded-full bg-white/10 blur-3xl" />
          <div className="relative flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-amber-300">
                {tr(locale, "Group & Charter Coaches", "গ্রুপ ও রিজার্ভ বাস")}
              </p>
              <h2 className="mt-2 font-display text-2xl font-extrabold leading-tight sm:text-3xl md:text-4xl">
                {tr(locale, "Booking for a corporate trip, school tour, or large family group?", "কর্পোরেট ভ্রমণ, শিক্ষাসফর বা পারিবারিক গ্রুপের জন্য বাস খুঁজছেন?")}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-white/85 sm:text-base">
                {tr(
                  locale,
                  `Speak directly with our fleet coordinators at ${merchant.name} for private coach charters, group seat blocks, and special pickup arrangements.`,
                  `প্রাইভেট বাস রিজার্ভ, গ্রুপ সিট বুকিং ও বিশেষ পিকআপ সুবিধার জন্য সরাসরি ${merchant.name}-এর সাথে কথা বলুন।`,
                )}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              {telHref && hotline && (
                <a href={telHref} className="btn-accent px-6 py-3">
                  <IconPhone size={16} />
                  <span>{tr(locale, `Call ${hotline}`, `কল করুন ${hotline}`)}</span>
                </a>
              )}
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-6 py-3 text-sm font-semibold text-white backdrop-blur-md transition hover:bg-white/20"
              >
                <span>{tr(locale, "Contact Us", "যোগাযোগ করুন")}</span>
                <IconArrowRight size={15} />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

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
import { taka } from "@/lib/merchant";
import { getHome, getOffers, getSite, type Offer } from "@/lib/site";
import { amenityText, getCities, getContent, popularRoutes } from "@/lib/transport";

export const revalidate = 300;

const imageRoot = process.env.NEXT_PUBLIC_SHARED_SITE === "1" ? "/bus" : "";
const routeImages = [imageRoot + "/img/beach.jpg", imageRoot + "/img/ctg.jpg", imageRoot + "/img/tea.jpg", imageRoot + "/img/sea.jpg"];
const nextWeek = () => new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10);

function formatDate(iso?: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" }).format(d);
}

export default async function Home() {
  const [merchant, home, cities, content, fetchedOffers] = await Promise.all([
    getSite(),
    getHome().catch(() => ({} as Record<string, unknown>)),
    getCities().catch(() => []),
    getContent(),
    getOffers().catch(() => [] as Offer[]),
  ]);
  const { fleet, seatClasses, stats: st } = content;
  const fleetStats = [
    { v: st.vehicles, l: st.vehicles === 1 ? "Coach" : "Coaches" },
    { v: st.routes, l: st.routes === 1 ? "Route" : "Routes" },
    { v: st.travellers ? st.travellers.toLocaleString("en-IN") : 0, l: "Happy travellers" },
    { v: st.rating ? `${st.rating}★` : 0, l: `Avg rating${st.reviews ? ` (${st.reviews})` : ""}` },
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
      value: st.vehicles > 0 ? String(st.vehicles) : "Modern",
      label: st.vehicles === 1 ? "Verified Coach" : "Verified Coaches",
    },
    {
      icon: IconMapPin,
      value: st.routes > 0 ? String(st.routes) : routes.length > 0 ? String(routes.length) : "Daily",
      label: st.routes === 1 ? "Intercity Route" : "Intercity Routes",
    },
    {
      icon: IconStar,
      value: st.rating ? `${st.rating}★` : st.travellers ? st.travellers.toLocaleString("en-IN") : "Live",
      label: st.rating ? `Passenger Rating${st.reviews ? ` (${st.reviews})` : ""}` : st.travellers ? "Happy Travellers" : "Interactive Seat Map",
    },
    {
      icon: IconShieldCheck,
      value: "Direct",
      label: "Official Counter Fares",
    },
  ];

  const bookingSteps = [
    {
      step: "01",
      icon: IconSearch,
      title: "Search Your Route & Date",
      body: "Enter your origin, destination, and journey date to inspect live coach schedules and fares.",
    },
    {
      step: "02",
      icon: IconBus,
      title: "Pick Your Exact Seat & Boarding Point",
      body: "Choose your preferred seat on the live bus layout along with your nearest boarding counter.",
    },
    {
      step: "03",
      icon: IconTicket,
      title: "Pay Securely & Show Your E-Ticket",
      body: "Complete checkout with bKash, Nagad, or cards and receive an instant e-ticket and PDF invoice.",
    },
  ];

  const pillars = [
    {
      icon: IconBus,
      title: "Well-Maintained Coaches",
      body: "Travel comfortably on inspected AC, business-class, and sleeper coaches built for long-distance journeys.",
    },
    {
      icon: IconClock,
      title: "Punctual Departures",
      body: "Clear schedules, verified boarding counters, and timely trip updates so you travel with confidence.",
    },
    {
      icon: IconShieldCheck,
      title: "Official Direct Pricing",
      body: `Book directly with ${merchant.name} at official counter fares with transparent policies and instant confirmation.`,
    },
    {
      icon: IconPhone,
      title: "Dedicated Passenger Support",
      body: hotline
        ? `Questions about counters or schedules? Call our hotline directly at ${hotline}.`
        : "Our local operations desk is ready to assist with counter locations, group bookings, and changes.",
    },
  ];

  return (
    <>
      <StorefrontBanner service="bus" />

      <div className="relative z-10 mx-auto -mt-28 max-w-7xl px-4 sm:px-6 lg:px-8">
        <BookingForm cities={cities} />
      </div>

      {/* Trust & Metrics Strip */}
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
              <span>Intercity Network</span>
            </p>
            <h2 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Popular Bus Routes
            </h2>
          </div>
          <Link href="/search" className="inline-flex items-center gap-1.5 text-sm font-bold text-brand hover:text-brand-dark">
            <span>Search all routes</span>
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
                      {r.tripsPerDay} daily trip{r.tripsPerDay > 1 ? "s" : ""}
                    </span>
                  )}
                </div>
                <div className="px-1.5 pb-1 pt-3.5">
                  <p className="font-display font-bold text-slate-900">{r.from} → {r.to}</p>
                  <div className="mt-2 flex items-center justify-between">
                    {r.fromFare != null ? (
                      <p className="text-sm font-extrabold text-accent-dark">from {taka(r.fromFare)}</p>
                    ) : (
                      <span className="text-xs font-medium text-slate-500">Live fares</span>
                    )}
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-brand">
                      <span>Book</span>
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
                Search live departures &amp; intercity schedules
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Pick your origin, destination, and journey date above to view available coaches, boarding counters, and seat maps operated by {merchant.name}.
              </p>
            </div>
            <Link href="/search" className="btn-accent shrink-0">
              <span>Browse Schedules</span>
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
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-amber-300">Our Fleet</p>
                <h2 className="mt-2 font-display text-2xl font-extrabold md:text-3xl">Our Coaches &amp; Onboard Amenities</h2>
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
                      {[v.isAc ? "AC" : "Non-AC", v.seats ? `${v.seats} seats` : "", v.rating ? `${v.rating.rating}★` : ""].filter(Boolean).join(" · ")}
                    </p>
                  </div>
                ))}
              </div>
            )}
            {amenities.length > 0 && (
              <ul className="mt-8 flex flex-wrap gap-2.5 text-sm">
                {amenities.map((x) => (
                  <li key={x} className="rounded-full bg-white/10 px-4 py-1.5 font-medium ring-1 ring-white/15">
                    {amenityText(x)}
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
            <span>Coach Classes</span>
          </p>
          <h2 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Choose Your Seat Class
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
                    Most Popular
                  </span>
                )}
                <div>
                  <h3 className="font-display text-lg font-bold text-slate-900">
                    {c.name}{c.isAc ? " (AC)" : ""}
                  </h3>
                  <p className="mt-1 text-xs font-medium text-slate-500">
                    {c.capacity > 1 ? `Up to ${c.capacity} persons` : "1 passenger"}
                  </p>
                </div>
                <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4">
                  <p className="font-display text-xl font-extrabold text-accent-dark">
                    {taka(c.fromFare)}{c.toFare > c.fromFare ? "+" : ""}
                  </p>
                  <Link href="/search" className="btn-accent !px-4 !py-2 text-xs">
                    Select
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* How Booking Works */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="section-eyebrow">
            <IconSparkles size={14} />
            <span>Quick &amp; Easy</span>
          </p>
          <h2 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            How Online Bus Booking Works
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
          <span>Special Deals</span>
        </p>
        <h2 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
          Exclusive Offers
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
                      <span>Promo</span>
                    </span>
                    {offer.endsAt && (
                      <span className="text-xs font-medium text-slate-500">Valid until {formatDate(offer.endsAt)}</span>
                    )}
                  </div>
                  <h3 className="mt-3 font-display text-lg font-bold text-slate-900">{offer.title}</h3>
                  {(offer.subtitle || offer.description) && (
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{offer.subtitle || offer.description}</p>
                  )}
                </div>
                {offer.code && (
                  <div className="flex items-center justify-between rounded-xl border border-dashed border-brand/40 bg-brand-light/60 px-3.5 py-2.5">
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-600">Code</span>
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
                Direct operator fares &amp; group booking savings
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                Seasonal promo codes appear here automatically. Booking for a group or corporate charter? Contact {merchant.name} directly for tailored fares.
              </p>
            </div>
            <Link href="/contact" className="btn-outline shrink-0">
              <span>Ask About Group Rates</span>
            </Link>
          </div>
        )}
      </section>

      {/* Why Travel With Us */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="section-eyebrow">
            <IconShieldCheck size={14} />
            <span>The {merchant.shortName} Standard</span>
          </p>
          <h2 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Why Travel With {merchant.name}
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

      {(merchant.apps.appStore || merchant.apps.googlePlay) && (
        <section id="app" className="mx-auto max-w-7xl scroll-mt-20 px-4 pb-14 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-dark to-[#1d4ed8] p-8 text-white md:p-14">
            <div className="grid items-center gap-10 md:grid-cols-[1.4fr_1fr]">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-amber-300">Get the app</p>
                <h2 className="mt-2 font-display text-2xl font-extrabold md:text-4xl">
                  Book faster with the {merchant.name} app
                </h2>
                <ul className="mt-5 space-y-2 text-sm text-white/85 sm:text-base">
                  <li>Instant e-tickets &amp; live seat selection</li>
                  <li>Live bus tracking &amp; trip alerts</li>
                  <li>App-only offers with bKash, Nagad &amp; card payments</li>
                </ul>
                <div className="mt-7 flex flex-wrap items-center gap-4">
                  {merchant.apps.appStore && (
                    <a href={merchant.apps.appStore} className="flex items-center gap-2 rounded-xl bg-black px-4 py-2.5 ring-1 ring-white/20" aria-label="Download on the App Store">
                      <span className="leading-tight"><span className="block text-[10px]">Download on the</span><span className="font-semibold">App Store</span></span>
                    </a>
                  )}
                  {merchant.apps.googlePlay && (
                    <a href={merchant.apps.googlePlay} className="flex items-center gap-2 rounded-xl bg-black px-4 py-2.5 ring-1 ring-white/20" aria-label="Get it on Google Play">
                      <span className="text-xl" aria-hidden>▶</span><span className="leading-tight"><span className="block text-[10px]">GET IT ON</span><span className="font-semibold">Google Play</span></span>
                    </a>
                  )}
                </div>
              </div>
              <div className="mx-auto hidden w-56 rounded-[2.2rem] border-[7px] border-slate-900 bg-white p-2 text-slate-900 shadow-2xl md:block">
                <div className="rounded-[1.6rem] bg-slate-50 p-3">
                  <div className="mb-2 flex items-center gap-1.5 text-xs font-bold text-brand">
                    <span className="rounded bg-brand px-1 text-[9px] text-white">{merchant.logo.text}</span>
                    {merchant.shortName}
                  </div>
                  <div className="relative h-24 overflow-hidden rounded-xl">
                    <Image src={merchant.heroImage ?? imageRoot + "/img/bus2.jpg"} alt="" fill sizes="200px" className="object-cover" />
                  </div>
                  <div className="mt-2 space-y-1.5 text-[10px]">
                    <div className="rounded-lg bg-white p-2 shadow-sm"><span className="text-slate-400">FROM</span><br /><b>{routes[0]?.from ?? "—"}</b></div>
                    <div className="rounded-lg bg-white p-2 shadow-sm"><span className="text-slate-400">TO</span><br /><b>{routes[0]?.to ?? "—"}</b></div>
                    <div className="rounded-lg bg-accent p-2 text-center font-bold text-white">Search Buses</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Group Charter & Corporate CTA Band */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="relative isolate overflow-hidden rounded-3xl bg-gradient-to-br from-brand-dark via-brand to-brand-dark px-6 py-10 text-white shadow-xl sm:px-10 md:px-14 md:py-14">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-24 size-80 rounded-full bg-accent/25 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 left-1/3 size-72 rounded-full bg-white/10 blur-3xl"
          />
          <div className="relative flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-amber-300">
                Group &amp; Charter Coaches
              </p>
              <h2 className="mt-2 font-display text-2xl font-extrabold leading-tight sm:text-3xl md:text-4xl">
                Booking for a corporate trip, school tour, or large family group?
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-white/85 sm:text-base">
                Speak directly with our fleet coordinators at {merchant.name} for private coach charters, group seat blocks, and special pickup arrangements.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              {telHref && hotline && (
                <a href={telHref} className="btn-accent px-6 py-3">
                  <IconPhone size={16} />
                  <span>Call {hotline}</span>
                </a>
              )}
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-6 py-3 text-sm font-semibold text-white backdrop-blur-md transition hover:bg-white/20"
              >
                <span>Contact Us</span>
                <IconArrowRight size={15} />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

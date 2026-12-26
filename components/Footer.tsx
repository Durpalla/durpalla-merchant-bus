"use client";
import Link from "next/link";
import { useSite } from "@/lib/site-context";
import { fmtDigits, policyLabel, poweredByLabel, tr } from "@/lib/i18n";
import { Logo } from "./Logo";
import { PaymentBadges } from "./PaymentBadges";

export function Footer() {
  const merchant = useSite();
  const locale = merchant.locale;
  return (
    <footer style={{ backgroundColor: merchant.chrome.footer, color: merchant.chrome.footerText }} className="no-print bg-[#0b1530] text-slate-300">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 md:grid-cols-4 md:px-8">
        <div className="md:col-span-2">
          <Logo light />
          <div className="mt-3 flex flex-wrap gap-4 text-sm">
            {Object.entries(merchant.social).filter(([, url]) => typeof url === "string" && /^https:\/\//i.test(url)).map(([key, url]) =>
              <a className="capitalize hover:underline" key={key} href={url} rel="noopener noreferrer">{key}</a>)}
          </div>
          <p className="mt-3 max-w-sm text-sm text-inherit">{merchant.tagline || merchant.seo.description}</p>
        </div>
        <div>
          <h2 className="mb-3 text-sm font-semibold text-inherit">{tr(locale, "Quick links", "প্রয়োজনীয় লিংক")}</h2>
          <ul className="space-y-2 text-sm">
            <li><Link href="/search" className="hover:text-inherit">{tr(locale, "Schedules", "সময়সূচি")}</Link></li>
            <li><Link href="/account/bookings" className="hover:text-inherit">{tr(locale, "My Bookings", "আমার বুকিং")}</Link></li>
            <li><Link href="/login" className="hover:text-inherit">{tr(locale, "Login", "লগইন")}</Link></li>
            <li><Link href="/contact" className="hover:underline">{tr(locale, "Contact", "যোগাযোগ")}</Link></li>
            {Object.keys(merchant.policies).map((k) => (
              <li key={k}><Link href={`/policies/${k}`} className="capitalize hover:text-inherit">{policyLabel(k, locale)}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="mb-3 text-sm font-semibold text-inherit">{tr(locale, "Contact", "যোগাযোগ")}</h2>
          <ul className="space-y-2 text-sm">
            {merchant.contact.hotline && <li>{tr(locale, "Hotline", "হটলাইন")}: {merchant.contact.hotline}</li>}
            {merchant.contact.phone && merchant.contact.phone !== merchant.contact.hotline && <li>{merchant.contact.phone}</li>}
            {merchant.contact.email && <li>{merchant.contact.email}</li>}
            {merchant.contact.address && <li>{merchant.contact.address}</li>}
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-4 py-5 text-xs md:flex-row md:items-center md:px-8">
          <p>© {fmtDigits(new Date().getFullYear(), locale)} {merchant.name}. {tr(locale, "All rights reserved.", "সর্বস্বত্ব সংরক্ষিত।")} · <a href={merchant.poweredBy.url} className="font-semibold text-inherit">{poweredByLabel(merchant.poweredBy.label, locale)}</a></p>
          <PaymentBadges />
        </div>
      </div>
    </footer>
  );
}

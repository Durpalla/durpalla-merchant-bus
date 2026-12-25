"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Logo } from "./Logo";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { useSite } from "@/lib/site-context";
import { tr } from "@/lib/i18n";

export function Header() {
  const merchant = useSite();
  const locale = merchant.locale;
  const nav = [
    { href: "/#routes", label: tr(locale, "Routes", "রুটসমূহ") },
    { href: "/search", label: tr(locale, "Schedules", "সময়সূচি") },
    { href: "/#offers", label: tr(locale, "Offers", "অফার") },
    { href: "/contact", label: tr(locale, "Contact", "যোগাযোগ") },
  ];
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const hasCustomTopbar = Boolean(merchant.chrome.topbar);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previous; };
  }, [open]);

  function handleNavClick(e: React.MouseEvent<HTMLAnchorElement>, href: string, closeDrawer = false) {
    if (closeDrawer) setOpen(false);
    if (href.startsWith("/#") && (pathname === "/" || pathname === "")) {
      const target = document.getElementById(href.slice(2));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: "smooth", block: "start" });
        window.history.replaceState(null, "", `#${href.slice(2)}`);
      }
    }
  }

  return (
    <>
      <header style={{ backgroundColor: merchant.chrome.topbar, color: merchant.chrome.topbarText }} className="no-print sticky top-0 z-40 border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 md:px-8">
          <Logo />
          <nav style={{ color: merchant.chrome.topbarText }} aria-label="Main" className="hidden items-center gap-7 text-sm font-medium text-slate-600 lg:flex">
            {nav.map((n) => (
              <Link
                key={n.href}
                href={n.href}
                onClick={(e) => handleNavClick(e, n.href)}
                className={`transition hover:text-brand ${pathname === n.href ? "font-semibold text-brand" : ""}`}
              >
                {n.label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-2.5">
            <LanguageSwitcher light={hasCustomTopbar} />
            <Link href="/account/bookings" className="btn-accent hidden !py-2 text-sm sm:inline-flex">
              {tr(locale, "My Bookings", "আমার বুকিং")}
            </Link>
            <button
              type="button"
              className="grid h-10 w-10 place-items-center rounded-lg border border-slate-200 lg:hidden"
              aria-label={tr(locale, "Open menu", "মেনু খুলুন")} aria-expanded={open} aria-controls="mobile-menu"
              onClick={() => setOpen(true)}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><path d="M3 6h18M3 12h18M3 18h18" /></svg>
            </button>
          </div>
        </div>
      </header>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" id="mobile-menu" aria-label="Menu">
          <button className="absolute inset-0 bg-slate-900/50" aria-label={tr(locale, "Close menu", "মেনু বন্ধ করুন")} onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-0 flex h-dvh w-80 max-w-[85%] flex-col overflow-y-auto bg-white p-5 text-slate-900 shadow-2xl">
            <div className="mb-6 flex items-center justify-between">
              <Logo mobile />
              <button className="grid h-9 w-9 place-items-center rounded-lg border" aria-label={tr(locale, "Close menu", "মেনু বন্ধ করুন")} onClick={() => setOpen(false)}>✕</button>
            </div>
            <nav aria-label="Mobile" className="flex flex-col gap-1">
              {[
                ...nav,
                { href: "/account", label: tr(locale, "My Account", "আমার অ্যাকাউন্ট") },
                { href: "/account/bookings", label: tr(locale, "My Bookings", "আমার বুকিং") },
                { href: "/login", label: tr(locale, "Login", "লগইন") },
              ].map((n) => (
                <Link
                  key={n.href + n.label}
                  href={n.href}
                  onClick={(e) => handleNavClick(e, n.href, true)}
                  className={`rounded-lg px-3 py-3 font-medium hover:bg-brand-light ${pathname === n.href ? "bg-brand-light text-brand" : "text-slate-700"}`}
                >
                  {n.label}
                </Link>
              ))}
            </nav>
            <div className="mt-auto rounded-xl bg-brand-light p-4 text-sm">
              {merchant.contact.hotline && <p className="font-semibold text-brand">{tr(locale, "Hotline", "হটলাইন")} {merchant.contact.hotline}</p>}
              <p className="text-slate-600">{merchant.contact.email}</p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

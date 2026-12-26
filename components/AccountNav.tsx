"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { logout } from "@/lib/auth-actions";
import { getCopy } from "@/lib/copy";
import { useSite } from "@/lib/site-context";
import { tr } from "@/lib/i18n";

export function AccountNav() {
  const { locale } = useSite();
  const c = getCopy(locale);
  const p = usePathname();
  const router = useRouter();
  const items = [
    { href: "/account", l: tr(locale, "Dashboard", "ড্যাশবোর্ড"), i: "🏠" },
    { href: "/account/bookings", l: tr(locale, "My bookings", "আমার বুকিং"), i: c.bookingIcon },
    { href: "/account/profile", l: tr(locale, "Profile", "প্রোফাইল"), i: "👤" },
  ];
  const active = (h: string) => (h === "/account" ? p === h : p.startsWith(h));
  const cls = (on: boolean) => `flex shrink-0 items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium ${on ? "bg-brand text-white" : "text-slate-700 hover:bg-brand-light"}`;
  return (
    <nav aria-label={tr(locale, "Account", "অ্যাকাউন্ট")} className="no-print flex gap-2 overflow-x-auto lg:flex-col">
      {items.map((it) => (
        <Link key={it.href} href={it.href} aria-current={active(it.href) ? "page" : undefined} className={cls(active(it.href))}>
          <span aria-hidden>{it.i}</span>{it.l}
        </Link>
      ))}
      <button type="button" className={cls(false)} onClick={async () => { await logout(); router.replace("/login"); router.refresh(); }}>
        <span aria-hidden>↩</span>{tr(locale, "Log out", "লগ আউট")}
      </button>
    </nav>
  );
}

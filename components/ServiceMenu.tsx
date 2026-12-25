"use client";

import { usePathname } from "next/navigation";
import { useSite } from "@/lib/site-context";
import { serviceLabel } from "@/lib/i18n";

const serviceKeys = ["launch", "bus", "boat", "hotel", "tour", "entertainment"] as const;

export function ServiceMenu({ app }: { app: string }) {
  const path = usePathname();
  const { verticals, locale } = useSite();
  const choices = serviceKeys.filter((key) => verticals.includes(key));
  if (process.env.NEXT_PUBLIC_SHARED_SITE !== "1" || choices.length < 2) return null;
  const [, section, activity] = path.split("/");
  const active =
    app !== "launch"
      ? app
      : section === "reserve"
        ? activity
        : ["", "search", "trip", "checkout"].includes(section)
          ? "launch"
          : section;

  return (
    <nav aria-label={locale === "bn" ? "সেবাসমূহ" : "Services"} className="no-print border-b border-slate-200/80 bg-white">
      <div className="mx-auto flex max-w-7xl items-center gap-1 overflow-x-auto px-4 sm:px-6 lg:px-8">
        {choices.map((key) => {
          const isCurrent = active === key;
          return (
            <a
              key={key}
              href={key === "launch" ? "/" : "/" + key}
              aria-current={isCurrent ? "page" : undefined}
              className={`relative whitespace-nowrap px-3.5 py-3 text-sm font-semibold transition ${
                isCurrent ? "text-brand-dark" : "text-slate-600 hover:text-brand"
              }`}
            >
              {serviceLabel(key, locale)}
              {isCurrent && (
                <span className="absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-brand" />
              )}
            </a>
          );
        })}
      </div>
    </nav>
  );
}

"use client";

import { useRouter } from "next/navigation";
import { useSite } from "@/lib/site-context";
import { LOCALE_COOKIE, type Locale } from "@/lib/i18n";

export function LanguageSwitcher({ light = false }: { light?: boolean }) {
  const { locale } = useSite();
  const router = useRouter();
  const current: Locale = locale === "bn" ? "bn" : "en";

  function switchTo(next: Locale) {
    if (next === current) return;
    document.cookie = `${LOCALE_COOKIE}=${next}; path=/; max-age=31536000; samesite=lax`;
    document.documentElement.lang = next;
    router.refresh();
  }

  return (
    <div
      role="group"
      aria-label={current === "bn" ? "ভাষা নির্বাচন" : "Select language"}
      className={`inline-flex items-center rounded-lg p-0.5 text-xs font-semibold ${
        light ? "border border-white/25 bg-white/10" : "border border-slate-200 bg-slate-100/90"
      }`}
    >
      {(["en", "bn"] as const).map((code) => {
        const active = current === code;
        return (
          <button
            key={code}
            type="button"
            onClick={() => switchTo(code)}
            aria-pressed={active}
            className={`rounded-md px-2 py-1 leading-none transition ${
              active
                ? light
                  ? "bg-white text-brand-dark shadow-xs"
                  : "bg-brand text-white shadow-xs"
                : light
                  ? "text-white/85 hover:text-white"
                  : "text-slate-600 hover:text-slate-900"
            }`}
          >
            {code === "en" ? "EN" : "বাংলা"}
          </button>
        );
      })}
    </div>
  );
}

"use client";
import { useEffect, useState } from "react";
import { LOCALE_COOKIE, tr, type Locale } from "@/lib/i18n";

function readLocaleCookie(): Locale {
  if (typeof document === "undefined") return "en";
  const match = document.cookie.match(new RegExp(`(?:^|;\\s*)${LOCALE_COOKIE}=([^;]+)`));
  return match?.[1] === "bn" ? "bn" : "en";
}

/** Shown when the root layout itself fails (e.g. storefront config could not be loaded). */
export default function GlobalError({ reset }: { error: Error; reset: () => void }) {
  const [locale, setLocale] = useState<Locale>("en");
  useEffect(() => {
    setLocale(readLocaleCookie());
  }, []);

  return (
    <html lang={locale}>
      <body style={{ fontFamily: "system-ui, sans-serif", display: "grid", placeItems: "center", minHeight: "100vh", margin: 0 }}>
        <div style={{ textAlign: "center", padding: 24 }}>
          <h1 style={{ fontSize: 20 }}>
            {tr(locale, "This storefront is unavailable right now", "এই স্টোরফ্রন্টটি এখন অনুপলব্ধ")}
          </h1>
          <p style={{ color: "#64748b" }}>
            {tr(locale, "Please try again in a moment.", "অনুগ্রহ করে কিছুক্ষণ পর আবার চেষ্টা করুন।")}
          </p>
          <button onClick={reset} style={{ marginTop: 12, padding: "8px 16px", borderRadius: 8, border: "1px solid #cbd5e1" }}>
            {tr(locale, "Try again", "আবার চেষ্টা করুন")}
          </button>
        </div>
      </body>
    </html>
  );
}

export type Locale = "en" | "bn";

export const LOCALE_COOKIE = "dp_locale";

export function normalizeLocale(v?: string | null): Locale {
  return v === "bn" ? "bn" : "en";
}

export function tr(locale: Locale | string | undefined, en: string, bn: string): string {
  return locale === "bn" ? bn : en;
}

const BN_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];

export function fmtDigits(value: string | number, locale: Locale | string | undefined): string {
  const s = String(value);
  return locale === "bn" ? s.replace(/\d/g, (d) => BN_DIGITS[Number(d)] ?? d) : s;
}

export function fmtDateLocale(iso: string | null | undefined, locale: Locale | string | undefined): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat(locale === "bn" ? "bn-BD" : "en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(d);
}

export function serviceLabel(key: string, locale: Locale | string | undefined): string {
  const bn = locale === "bn";
  const map: Record<string, [string, string]> = {
    launch: ["Launch", "লঞ্চ"],
    bus: ["Bus", "বাস"],
    boat: ["Boat Rentals", "বোট ভাড়া"],
    hotel: ["Stays", "হোটেল ও রিসোর্ট"],
    tour: ["Tours", "ট্যুর প্যাকেজ"],
    entertainment: ["Entertainment", "বিনোদন"],
  };
  const pair = map[key];
  return pair ? (bn ? pair[1] : pair[0]) : key;
}

export function policyLabel(key: string, locale: Locale | string | undefined): string {
  if (locale !== "bn") return key.replace(/[-_]/g, " ");
  const map: Record<string, string> = {
    terms: "শর্তাবলি",
    privacy: "গোপনীয়তা নীতি",
    refund: "রিফান্ড নীতি",
    cancellation: "বাতিলকরণ নীতি",
  };
  return map[key.toLowerCase()] ?? key.replace(/[-_]/g, " ");
}

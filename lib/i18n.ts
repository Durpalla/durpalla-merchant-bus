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
    timeZone: "Asia/Dhaka",
  }).format(d);
}

export function fmtTimeLocale(time: string | null | undefined, locale: Locale | string | undefined): string {
  if (!time) return "";
  return fmtDigits(time, locale);
}

export function fmtDuration(duration: string | null | undefined, locale: Locale | string | undefined): string {
  if (!duration) return "";
  if (locale !== "bn") return duration;
  return fmtDigits(
    duration
      .replace(/(\d+)\s*h\b/gi, "$1 ঘণ্টা")
      .replace(/(\d+)\s*m\b/gi, "$1 মিনিট"),
    locale,
  );
}

export function statusLabel(status: string | null | undefined, locale: Locale | string | undefined): string {
  if (!status) return "";
  const normalized = status.toLowerCase().trim();
  if (locale !== "bn") return status.replace(/_/g, " ");
  const map: Record<string, string> = {
    upcoming: "আসন্ন",
    completed: "সম্পন্ন",
    cancelled: "বাতিল",
    canceled: "বাতিল",
    confirmed: "নিশ্চিত",
    pending: "অপেক্ষমাণ",
    paid: "পরিশোধিত",
    unpaid: "অপরিশোধিত",
    success: "সফল",
    failed: "ব্যর্থ",
    refunded: "রিফান্ডকৃত",
    processing: "প্রক্রিয়াধীন",
    booked: "বুকড",
    available: "ফাঁকা",
    held: "ধরে রাখা",
    blocked: "ব্লক",
    rejected: "প্রত্যাখ্যাত",
    expired: "মেয়াদোত্তীর্ণ",
    partial: "আংশিক",
  };
  return map[normalized] ?? status.replace(/_/g, " ");
}

export function genderLabel(gender: string | null | undefined, locale: Locale | string | undefined): string {
  if (!gender) return "";
  const g = gender.toLowerCase().trim();
  if (locale !== "bn") return g.charAt(0).toUpperCase() + g.slice(1);
  if (g === "male") return "পুরুষ";
  if (g === "female") return "মহিলা";
  if (g === "other") return "অন্যান্য";
  return gender;
}

export function coachClassLabel(cls: string | null | undefined, locale: Locale | string | undefined): string {
  if (!cls) return "";
  if (locale !== "bn") return cls;
  const normalized = cls.trim().toLowerCase();
  if (normalized === "ac") return "এসি";
  if (normalized === "non-ac" || normalized === "non ac") return "নন-এসি";
  return cls;
}

export function poweredByLabel(label: string, locale: Locale | string | undefined): string {
  if (locale === "bn" && label.trim().toLowerCase() === "powered by durpalla limited") {
    return "পরিচালনায় দূরপাল্লা লিমিটেড";
  }
  return label;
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
    faq: "সাধারণ প্রশ্নাবলি",
    about: "আমাদের সম্পর্কে",
    cookies: "কুকি নীতি",
  };
  return map[key.toLowerCase()] ?? key.replace(/[-_]/g, " ");
}

export function policyTitle(key: string, locale: Locale | string | undefined): string {
  if (locale === "bn") return policyLabel(key, "bn");
  return key.replace(/[-_]/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

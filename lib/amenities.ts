import type { Locale } from "./i18n";

/** Human label for an amenity code from `vehicles.amenities`. */
export const amenityLabel: Record<string, string> = {
  ac: "❄️ Full AC", wifi: "📶 Free Wi-Fi", usb: "🔌 USB charging", blanket: "🧺 Blanket", water: "💧 Water", snacks: "🥪 Snacks",
  cctv: "🎥 CCTV", gps: "🛰️ Live tracking", tv: "📺 TV", toilet: "🚻 Toilet", reclining: "💺 Reclining seats", sleeper: "🛏️ Sleeper berths",
};

export const amenityLabelBn: Record<string, string> = {
  ac: "❄️ সম্পূর্ণ এসি", wifi: "📶 ফ্রি ওয়াই-ফাই", usb: "🔌 ইউএসবি চার্জিং", blanket: "🧺 কম্বল", water: "💧 পানি", snacks: "🥪 নাশতা",
  cctv: "🎥 সিসিটিভি", gps: "🛰️ লাইভ ট্র্যাকিং", tv: "📺 টিভি", toilet: "🚻 টয়লেট", reclining: "💺 রিক্লাইনিং সিট", sleeper: "🛏️ স্লিপার বার্থ",
};

export const amenityText = (code: string, locale?: Locale | string) => {
  if (locale === "bn" && amenityLabelBn[code]) return amenityLabelBn[code];
  return amenityLabel[code] ?? code.replace(/[_-]/g, " ").replace(/^./, (x) => x.toUpperCase());
};

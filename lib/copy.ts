import type { Locale } from "./i18n";

/** Vertical wording shared by the account/booking screens. */
export const copy = {
  trip: "trip", Trip: "Journey", trips: "trips", ticket: "e-ticket", Ticket: "E-Ticket", ref: "PNR",
  titleCol: "Route", dateCol: "Journey", unitsCol: "Seats", unit: "Seat", counter: "counter",
  bookingsWord: "bookings", bookingIcon: "🎟️", again: "Book another trip",
} as const;

const copyBn = {
  trip: "ভ্রমণ", Trip: "যাত্রা", trips: "ভ্রমণ", ticket: "ই-টিকিট", Ticket: "ই-টিকিট", ref: "পিএনআর",
  titleCol: "রুট", dateCol: "যাত্রা", unitsCol: "আসন", unit: "আসন", counter: "কাউন্টার",
  bookingsWord: "বুকিং", bookingIcon: "🎟️", again: "আরেকটি ট্রিপ বুক করুন",
} as const;

export function getCopy(locale?: Locale | string) {
  return locale === "bn" ? copyBn : copy;
}

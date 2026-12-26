import type { Metadata } from "next";
import { requireMe } from "@/lib/account";
import { getSeatMap, getTrip } from "@/lib/transport";
import { CheckoutForm } from "@/components/CheckoutForm";
import { StateMessage } from "@/components/StateMessage";
import { getSite } from "@/lib/site";
import { tr } from "@/lib/i18n";

export async function generateMetadata(): Promise<Metadata> {
  const { locale } = await getSite();
  return { title: tr(locale, "Checkout", "চেকআউট") };
}
export const dynamic = "force-dynamic";

/** Booking needs a customer token, so log in first (seat holds follow the guest id to the customer). */
export default async function CheckoutPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const [sp, { locale }] = await Promise.all([searchParams, getSite()]);
  const ids = (sp.seats ?? "").split(",").filter(Boolean);
  if (!sp.trip || !ids.length) {
    return (
      <StateMessage
        title={tr(locale, "No seats selected", "কোনো আসন নির্বাচিত হয়নি")}
        body={tr(locale, "Search for a bus and pick your seats first.", "প্রথমে একটি বাস খুঁজুন এবং আপনার আসন নির্বাচন করুন।")}
        action={{ href: "/search", label: tr(locale, "Search buses", "বাস খুঁজুন") }}
      />
    );
  }
  const me = await requireMe(`/checkout?${new URLSearchParams(sp as Record<string, string>)}`);
  const [trip, map] = await Promise.all([getTrip(sp.trip), getSeatMap(sp.trip)]);
  const seats = ids.map((id) => { const s = map.seats.find((x) => x.id === id); return { id, label: s?.label ?? id, fare: s?.fare ?? trip.fare }; });
  return <CheckoutForm trip={trip} seats={seats} boardId={sp.board ?? ""} dropId={sp.drop ?? ""} phone={me.phone} />;
}

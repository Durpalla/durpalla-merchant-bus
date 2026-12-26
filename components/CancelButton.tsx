"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { cancelBooking } from "@/lib/auth-actions";
import { taka } from "@/lib/merchant";
import { useSite } from "@/lib/site-context";
import { tr } from "@/lib/i18n";

/** POST bookings/{id}/cancel, after showing the GET bookings/{id}/cancellation preview. */
export function CancelButton({ id, refundable, gatewayFee }: { id: string; refundable?: number; gatewayFee?: number }) {
  const { locale } = useSite();
  const router = useRouter();
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  if (!confirm) return <button type="button" onClick={() => setConfirm(true)} className="btn-outline !border-red-300 !text-red-600 hover:!bg-red-50">{tr(locale, "Cancel booking", "বুকিং বাতিল করুন")}</button>;
  return (
    <div className="card space-y-2 p-4 text-sm">
      <p>{tr(locale, "Refund estimate", "সম্ভাব্য রিফান্ড")}: <b>{taka(refundable ?? 0, locale)}</b></p>
      {gatewayFee ? <p className="text-xs text-slate-500">{tr(locale, `The payment gateway charge (${taka(gatewayFee, locale)}) is non-refundable.`, `পেমেন্ট গেটওয়ে চার্জ (${taka(gatewayFee, locale)}) অফেরতযোগ্য।`)}</p> : null}
      <div className="flex gap-2">
        <button type="button" disabled={busy} className="btn-accent !bg-red-600 !py-1.5" onClick={async () => {
          setBusy(true);
          const r = await cancelBooking(id);
          setBusy(false);
          if (r.ok) { setMsg(tr(locale, "Cancellation requested.", "বাতিলের অনুরোধ পাঠানো হয়েছে।")); router.refresh(); } else setMsg(r.message);
        }}>{busy ? tr(locale, "Cancelling…", "বাতিল করা হচ্ছে…") : tr(locale, "Confirm cancel", "বাতিল নিশ্চিত করুন")}</button>
        <button type="button" className="btn-outline !py-1.5" onClick={() => setConfirm(false)}>{tr(locale, "Keep booking", "বুকিং রাখুন")}</button>
      </div>
      {msg && <p role="status" className="text-sm">{msg}</p>}
    </div>
  );
}

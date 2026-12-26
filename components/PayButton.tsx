"use client";
import { useState } from "react";
import { initiatePayment } from "@/lib/auth-actions";
import { useSite } from "@/lib/site-context";
import { tr } from "@/lib/i18n";

/** Retry payment for an unpaid booking: POST payments/initiate → gateway redirect. */
export function PayButton({ bookingId }: { bookingId: string }) {
  const { payments, locale } = useSite();
  const [method, setMethod] = useState(payments.methods[0]?.code ?? "");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  if (!payments.methods.length) return <p className="text-sm text-slate-500">{tr(locale, "Online payment is not available for this merchant.", "এই মার্চেন্টের জন্য অনলাইন পেমেন্ট এখনো চালু হয়নি।")}</p>;
  return (
    <div className="space-y-2">
      <select className="field" value={method} onChange={(e) => setMethod(e.target.value)} aria-label={tr(locale, "Payment method", "পেমেন্ট মাধ্যম")}>
        {payments.methods.map((m) => <option key={m.code} value={m.code}>{m.name}</option>)}
      </select>
      <button type="button" className="btn-accent w-full" disabled={busy} onClick={async () => {
        setBusy(true); setErr("");
        const r = await initiatePayment(bookingId, method);
        if (r.ok && r.data.redirectUrl) window.location.href = r.data.redirectUrl;
        else { setBusy(false); setErr(r.ok ? tr(locale, "The gateway did not return a payment link.", "পেমেন্ট গেটওয়ে থেকে পেমেন্ট লিংক পাওয়া যায়নি।") : r.message); }
      }}>{busy ? tr(locale, "Redirecting…", "অপেক্ষা করুন…") : tr(locale, "Pay now", "পেমেন্ট করুন")}</button>
      {err && <p role="alert" className="text-sm text-red-600">{err}</p>}
    </div>
  );
}

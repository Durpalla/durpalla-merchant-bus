"use client";
import { useSite } from "@/lib/site-context";
import { tr } from "@/lib/i18n";

export function PrintButton() {
  const { locale } = useSite();
  return <button type="button" className="btn-accent !py-2 text-sm" onClick={() => window.print()}>{tr(locale, "Print / Save PDF", "প্রিন্ট / পিডিএফ সংরক্ষণ")}</button>;
}

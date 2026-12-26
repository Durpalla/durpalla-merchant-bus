"use client";
import { useSite } from "@/lib/site-context";
import { tr } from "@/lib/i18n";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const { locale } = useSite();
  return (
    <div role="alert" className="card mx-auto my-16 max-w-xl p-8 text-center">
      <p className="text-lg font-bold text-red-600">{tr(locale, "We couldn't load this page", "এই পেজটি লোড করা যায়নি")}</p>
      <p className="mt-2 text-sm text-slate-500">
        {error.message && !error.digest
          ? error.message
          : tr(locale, "The booking service did not respond. Please try again.", "বুকিং সার্ভিস থেকে সাড়া পাওয়া যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।")}
      </p>
      <button type="button" onClick={reset} className="btn-accent mt-5">{tr(locale, "Try again", "আবার চেষ্টা করুন")}</button>
    </div>
  );
}

"use client";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { requestOtp, verifyOtp } from "@/lib/auth-actions";
import { sanitizeBdPhoneInput, sanitizeOtpInput } from "@/lib/input-sanitize";
import { useSite } from "@/lib/site-context";
import { getCopy } from "@/lib/copy";
import { tr } from "@/lib/i18n";

/** OTP login: POST auth/otp/send → POST auth/otp/verify (token kept in an httpOnly cookie). */
export function LoginForm() {
  const merchant = useSite();
  const locale = merchant.locale;
  const c = getCopy(locale);
  const router = useRouter();
  const next = useSearchParams().get("next");
  const [step, setStep] = useState<"phone" | "otp">("phone");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setErr("");
    if (step === "phone") {
      const cleanPhone = sanitizeBdPhoneInput(phone);
      if (!cleanPhone) return setErr(tr(locale, "Enter a valid 11-digit mobile number.", "সঠিক ১১ সংখ্যার মোবাইল নম্বর লিখুন।"));
      setBusy(true);
      const r = await requestOtp(cleanPhone);
      setBusy(false);
      if (!r.ok) return setErr(r.message);
      setPhone(cleanPhone);
      setStep("otp");
    } else {
      const cleanPhone = sanitizeBdPhoneInput(phone);
      const cleanOtp = sanitizeOtpInput(otp);
      if (!cleanPhone) return setErr(tr(locale, "Enter a valid 11-digit mobile number.", "সঠিক ১১ সংখ্যার মোবাইল নম্বর লিখুন।"));
      if (!cleanOtp) return setErr(tr(locale, "Enter the code we sent you.", "আপনাকে পাঠানো কোডটি লিখুন।"));
      setBusy(true);
      const r = await verifyOtp(cleanPhone, cleanOtp);
      if (!r.ok) {
        setBusy(false);
        return setErr(
          r.code === "OTP_EXPIRED"
            ? tr(locale, "That code has expired. Request a new one.", "কোডটির মেয়াদ শেষ হয়ে গেছে। নতুন কোড নিন।")
            : r.message,
        );
      }
      router.replace(next && next.startsWith("/") && !next.startsWith("//") && !next.includes("\\") ? next : "/account");
      router.refresh();
    }
  }

  return (
    <form onSubmit={submit} className="card w-full max-w-md p-7">
      <h1 className="text-2xl font-bold">{step === "phone" ? tr(locale, "Log in", "লগইন") : tr(locale, "Verify your number", "নম্বর যাচাই করুন")}</h1>
      <p className="mb-6 text-sm text-slate-500">
        {step === "phone"
          ? tr(locale, `Manage your ${merchant.shortName} ${c.bookingsWord} with your mobile number.`, `আপনার মোবাইল নম্বর দিয়ে ${merchant.shortName}-এর ${c.bookingsWord} পরিচালনা করুন।`)
          : tr(locale, `We sent a one-time code to ${phone}.`, `আমরা ${phone} নম্বরে একটি ওয়ান-টাইম কোড পাঠিয়েছি।`)}
      </p>
      {step === "phone" ? (
        <div>
          <label htmlFor="phone" className="label">{tr(locale, "Mobile number", "মোবাইল নম্বর")}</label>
          <div className="flex"><span className="grid place-items-center rounded-l-lg border border-r-0 border-slate-200 bg-slate-50 px-3 text-sm">+88</span>
            <input id="phone" inputMode="numeric" autoComplete="tel" className="field !rounded-l-none" placeholder="01XXXXXXXXX" value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 11))} /></div>
        </div>
      ) : (
        <div>
          <label htmlFor="otp" className="label">{tr(locale, "One-time code", "ওয়ান-টাইম কোড")}</label>
          <input id="otp" inputMode="numeric" autoComplete="one-time-code" className="field text-center text-2xl tracking-[0.5em]" maxLength={6} value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))} />
          <div className="mt-2 flex justify-between text-sm font-semibold text-brand">
            <button type="button" onClick={() => setStep("phone")}>{tr(locale, "Change number", "নম্বর পরিবর্তন করুন")}</button>
            <button type="button" disabled={busy} onClick={async () => {
              const cleanPhone = sanitizeBdPhoneInput(phone);
              if (!cleanPhone) return setErr(tr(locale, "Enter a valid 11-digit mobile number.", "সঠিক ১১ সংখ্যার মোবাইল নম্বর লিখুন।"));
              const r = await requestOtp(cleanPhone);
              setErr(r.ok ? "" : r.message);
            }}>{tr(locale, "Resend code", "কোড পুনরায় পাঠান")}</button>
          </div>
        </div>
      )}
      {err && <p role="alert" className="mt-3 text-sm text-red-600">{err}</p>}
      <button type="submit" className="btn-accent mt-6 w-full" disabled={busy}>
        {busy ? tr(locale, "Please wait…", "অপেক্ষা করুন…") : step === "phone" ? tr(locale, "Send OTP", "ওটিপি পাঠান") : tr(locale, "Verify & continue", "যাচাই করে এগিয়ে যান")}
      </button>
      <p className="mt-4 text-center text-xs text-slate-400">{tr(locale, "Secured by Durpalla Limited", "দূরপাল্লা লিমিটেড দ্বারা সুরক্ষিত")}</p>
    </form>
  );
}

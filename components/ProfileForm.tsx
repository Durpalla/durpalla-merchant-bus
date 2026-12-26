"use client";
import { useState } from "react";
import type { Customer } from "@/lib/account";
import { updateProfile } from "@/lib/auth-actions";
import { useSite } from "@/lib/site-context";
import { tr } from "@/lib/i18n";

type Field = "name" | "phone" | "email" | "dob" | "address" | "city" | "nidNo";

/** GET/PATCH me: name, email, gender, date of birth, address, city and NID. The mobile number is the login and is read-only. */
export function ProfileForm({ initial }: { initial: Customer }) {
  const { locale } = useSite();
  const [p, setP] = useState(initial);
  const [saved, setSaved] = useState(false);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (patch: Partial<Customer>) => { setP({ ...p, ...patch }); setSaved(false); };
  const f = (k: Field, label: string, type = "text", disabled = false, extra: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <div>
      <label className="label" htmlFor={k}>{label}</label>
      <input id={k} type={type} className="field disabled:bg-slate-50" disabled={disabled} value={p[k] ?? ""} onChange={(e) => set({ [k]: e.target.value })} {...extra} />
    </div>
  );
  return (
    <form className="space-y-5" onSubmit={async (e) => {
      e.preventDefault();
      if (p.nidNo && !/^(\d{10}|\d{13}|\d{17})$/.test(p.nidNo)) return setErr(tr(locale, "NID must be 10, 13 or 17 digits.", "এনআইডি অবশ্যই ১০, ১৩ অথবা ১৭ সংখ্যার হতে হবে।"));
      setBusy(true); setErr("");
      const r = await updateProfile(p);
      setBusy(false);
      if (r.ok) { setP(r.data); setSaved(true); } else setErr(r.message);
    }}>
      <div className="card flex items-center gap-4 p-5">
        <span className="grid h-16 w-16 place-items-center rounded-full bg-brand text-xl font-bold text-white">{p.name.split(" ").map((x) => x[0]).join("").slice(0, 2)}</span>
        <div><p className="text-lg font-bold">{p.name}</p><p className="text-sm text-slate-500">{tr(locale, "Verified mobile", "যাচাইকৃত মোবাইল")} · {p.phone}</p></div>
      </div>
      <fieldset className="card grid gap-4 p-5 sm:grid-cols-2">
        <legend className="sr-only">{tr(locale, "Personal information", "ব্যক্তিগত তথ্য")}</legend>
        {f("name", tr(locale, "Full name", "পূর্ণ নাম"))}
        {f("phone", tr(locale, "Mobile number", "মোবাইল নম্বর"), "tel", true)}
        {f("email", tr(locale, "Email", "ইমেইল"), "email")}
        <div>
          <label className="label" htmlFor="gender">{tr(locale, "Gender", "লিঙ্গ")}</label>
          <select id="gender" className="field" value={p.gender} onChange={(e) => set({ gender: e.target.value as Customer["gender"] })}>
            <option value="">{tr(locale, "Prefer not to say", "উল্লেখ করতে চাই না")}</option>
            <option value="male">{tr(locale, "Male", "পুরুষ")}</option>
            <option value="female">{tr(locale, "Female", "মহিলা")}</option>
            <option value="other">{tr(locale, "Other", "অন্যান্য")}</option>
          </select>
        </div>
        {f("dob", tr(locale, "Date of birth", "জন্ম তারিখ"), "date", false, { max: new Date().toISOString().slice(0, 10) })}
        {f("nidNo", p.nidVerified ? tr(locale, "NID (verified)", "এনআইডি (যাচাইকৃত)") : tr(locale, "NID number", "এনআইডি নম্বর"), "text", p.nidVerified, { inputMode: "numeric", placeholder: tr(locale, "10, 13 or 17 digits", "১০, ১৩ বা ১৭ সংখ্যা") })}
        <div className="sm:col-span-2">{f("address", tr(locale, "Address", "ঠিকানা"))}</div>
        {f("city", tr(locale, "City", "শহর"))}
      </fieldset>
      <div className="flex items-center gap-3">
        <button className="btn-accent" type="submit" disabled={busy}>{busy ? tr(locale, "Saving…", "সংরক্ষণ হচ্ছে…") : tr(locale, "Save changes", "পরিবর্তন সংরক্ষণ করুন")}</button>
        {saved && <span role="status" className="text-sm text-emerald-700">{tr(locale, "✓ Profile updated", "✓ প্রোফাইল হালনাগাদ হয়েছে")}</span>}
        {err && <span role="alert" className="text-sm text-red-600">{err}</span>}
      </div>
    </form>
  );
}

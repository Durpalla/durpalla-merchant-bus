"use server";
import { secureCookies } from "./cookie-security";
import { cookies } from "next/headers";
import { ApiError, TOKEN_COOKIE, sf } from "./storefront";
import { hasSqlInjectionPattern, sanitizeBdPhoneInput, sanitizeEmailInput, sanitizeOtpInput, sanitizeSafeField, sanitizeText } from "./input-sanitize";
import type { Customer } from "./account";
import { toCustomer } from "./account";
import { LOCALE_COOKIE, tr, type Locale } from "./i18n";
import { getSite } from "./site";

export type ActionResult<T = undefined> = { ok: true; data: T } | { ok: false; code: string; message: string };

async function actionLocale(): Promise<Locale> {
  const c = (await cookies()).get(LOCALE_COOKIE)?.value;
  if (c === "bn" || c === "en") return c;
  return getSite().then((m) => (m.locale === "bn" ? "bn" : "en") as Locale).catch(() => "en");
}

export async function run<T>(fn: () => Promise<T>): Promise<ActionResult<T>> {
  try {
    return { ok: true, data: await fn() };
  } catch (e) {
    if (e instanceof ApiError) return { ok: false, code: e.code, message: e.message };
    console.error(e);
    const locale = await actionLocale();
    return { ok: false, code: "UNKNOWN", message: tr(locale, "Something went wrong. Please try again.", "কিছু একটা সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।") };
  }
}

/** POST {tenant}/auth/otp/send */
export async function requestOtp(phone: string) {
  return run(async () => {
    const locale = await actionLocale();
    const cleanPhone = sanitizeBdPhoneInput(phone);
    if (!cleanPhone) throw new ApiError(422, "INVALID_INPUT", tr(locale, "Enter a valid 11-digit mobile number.", "সঠিক ১১ সংখ্যার মোবাইল নম্বর লিখুন।"));
    await sf<unknown>("auth/otp/send", { method: "POST", body: { phone: cleanPhone } });
  });
}

/** POST {tenant}/auth/otp/verify → tenant-scoped token stored in an httpOnly cookie (per host = per tenant). */
export async function verifyOtp(phone: string, code: string) {
  return run(async () => {
    const locale = await actionLocale();
    const cleanPhone = sanitizeBdPhoneInput(phone);
    const cleanCode = sanitizeOtpInput(code);
    if (!cleanPhone) throw new ApiError(422, "INVALID_INPUT", tr(locale, "Enter a valid 11-digit mobile number.", "সঠিক ১১ সংখ্যার মোবাইল নম্বর লিখুন।"));
    if (!cleanCode) throw new ApiError(422, "INVALID_INPUT", tr(locale, "Enter a valid verification code.", "সঠিক ভেরিফিকেশন কোড লিখুন।"));
    const r = await sf<{ token: string; isNew?: boolean }>("auth/otp/verify", { method: "POST", body: { phone: cleanPhone, code: cleanCode, deviceName: "web" } });
    (await cookies()).set(TOKEN_COOKIE, r.token, {
      httpOnly: true, sameSite: "lax", secure: secureCookies(), path: "/", maxAge: 60 * 60 * 24 * 30,
    });
    return { isNew: Boolean(r.isNew) };
  });
}

/** POST {tenant}/auth/logout (best effort) and clear the cookie. */
export async function logout() {
  await sf("auth/logout", { method: "POST", auth: true }).catch(() => undefined);
  (await cookies()).delete(TOKEN_COOKIE);
}

/** PATCH {tenant}/me (name, email). */
export async function updateProfile(p: Pick<Customer, "name" | "email" | "gender" | "dob" | "address" | "city" | "nidNo">) {
  return run(async () => {
    const locale = await actionLocale();
    const cleanEmail = p.email ? sanitizeEmailInput(p.email) : null;
    if (p.email && !cleanEmail) throw new ApiError(422, "INVALID_INPUT", tr(locale, "Enter a valid email address.", "সঠিক ইমেইল ঠিকানা লিখুন।"));
    const cleanName = sanitizeSafeField(p.name, 191);
    if (!cleanName) throw new ApiError(422, "INVALID_INPUT", tr(locale, "Enter a valid name.", "সঠিক নাম লিখুন।"));
    return toCustomer(await sf<Record<string, unknown>>("me", { method: "PATCH", auth: true, body: {
      name: cleanName, email: cleanEmail, gender: sanitizeSafeField(p.gender, 32), dob: sanitizeSafeField(p.dob, 32),
      address: sanitizeSafeField(p.address, 500), city: sanitizeSafeField(p.city, 120), nidNo: sanitizeSafeField(p.nidNo, 32),
    } }), locale);
  });
}

/** 🔒 Review: hotel stays → POST hotel/properties/{hotelId}/reviews; bus/launch → POST bookings/{id}/review. */
export async function submitReview(input: { bookingId: string; hotelId?: string; rating: number; text: string }) {
  const path = input.hotelId ? `hotel/properties/${encodeURIComponent(input.hotelId)}/reviews` : `bookings/${encodeURIComponent(input.bookingId)}/review`;
  return run(() => sf<{ id: string; rating: number }>(path, { method: "POST", auth: true, body: { rating: input.rating, text: sanitizeSafeField(input.text, 1000) ?? "" } }));
}

export interface PaymentInit { bookingId: string; redirectUrl: string; amount?: number; price?: { lines?: FeeLine[]; payable?: number } }
export interface FeeLine { code: string; label: string; percent?: number; amount: number }

/** POST {tenant}/payments/initiate {bookingId, method} → gateway redirectUrl. */
export async function initiatePayment(bookingId: string, method: string) {
  return run(() => sf<PaymentInit>("payments/initiate", { method: "POST", auth: true, body: { bookingId: sanitizeText(bookingId, 64), method: sanitizeText(method, 64) } }));
}

/** POST {tenant}/bookings/{id}/cancel */
export async function cancelBooking(id: string, reason?: string) {
  return run(() => sf<{ status: string }>(`bookings/${encodeURIComponent(id)}/cancel`, { method: "POST", auth: true, body: { reason: sanitizeSafeField(reason, 500) ?? undefined } }));
}

/** POST {tenant}/promos/validate */
export async function validatePromo(code: string, vertical: string, amount: number) {
  return run(async () => {
    const locale = await actionLocale();
    if (hasSqlInjectionPattern(code, true)) throw new ApiError(422, "INVALID_INPUT", tr(locale, "Invalid promo code.", "প্রোমো কোডটি সঠিক নয়।"));
    const cleanCode = sanitizeText(code, 64);
    if (!/^[A-Za-z0-9_-]{2,64}$/.test(cleanCode)) throw new ApiError(422, "INVALID_INPUT", tr(locale, "Invalid promo code.", "প্রোমো কোডটি সঠিক নয়।"));
    return sf<{ code: string; valid: boolean; discount: number; message?: string }>("promos/validate", { method: "POST", body: { code: cleanCode, vertical: sanitizeText(vertical, 32), amount } });
  });
}

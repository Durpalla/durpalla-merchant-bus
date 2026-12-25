import { cookies } from "next/headers";
import { cache } from "react";
import { sf } from "./storefront";
import { toMerchant, type MerchantConfig } from "./merchant";
import { LOCALE_COOKIE, normalizeLocale } from "./i18n";

/** `GET {tenant}/config`, revalidated every 5 minutes (matches STOREFRONT_CONFIG_CACHE_TTL). */
export const getSite = cache(async (): Promise<MerchantConfig> => {
  const merchant = toMerchant(await sf<Record<string, unknown>>("config", { revalidate: 300 }));
  const override = (await cookies()).get(LOCALE_COOKIE)?.value;
  if (override === "bn" || override === "en") {
    return { ...merchant, locale: override };
  }
  return { ...merchant, locale: normalizeLocale(merchant.locale) };
});

/** `GET {tenant}/home` (banners, offers, sections, popularRoutes | featuredRooms). */
export const getHome = cache(async () => sf<Record<string, unknown>>("home", { revalidate: 300 }));

export interface Offer { id: string; code?: string; title: string; subtitle?: string; description?: string; image?: string | null; endsAt?: string | null }
export const getOffers = cache(async () => sf<Offer[]>("offers", { revalidate: 300 }));

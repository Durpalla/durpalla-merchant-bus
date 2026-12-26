import type { MerchantConfig } from "@/lib/merchant";
import { tr, type Locale } from "@/lib/i18n";

export function LocationMap({ contact, address, locale }: { contact: MerchantConfig["contact"]; address?: string; locale?: Locale | string }) {
  const { latitude, longitude } = contact;
  const point = latitude && longitude && Math.abs(Number(latitude)) <= 90 && Math.abs(Number(longitude)) <= 180;
  const query = point ? latitude + "," + longitude : contact.address || address;
  if (!query?.trim()) return null;
  const location = encodeURIComponent(query.trim());
  return (
    <div className="flex min-h-64 flex-col">
      <iframe className="min-h-64 w-full flex-1 border-0" title={tr(locale, "Location map", "অবস্থানের মানচিত্র")} loading="lazy"
        referrerPolicy="no-referrer" allowFullScreen src={`https://maps.google.com/maps?q=${location}&z=15&output=embed`} />
      <a href={`https://www.google.com/maps/dir/?api=1&destination=${location}`} target="_blank" rel="noopener noreferrer"
        className="p-4 text-sm font-semibold text-brand hover:underline">{tr(locale, "Get directions ↗", "দিকনির্দেশনা দেখুন ↗")}</a>
    </div>
  );
}

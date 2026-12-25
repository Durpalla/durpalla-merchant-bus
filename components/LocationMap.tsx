import type { MerchantConfig } from "@/lib/merchant";

export function LocationMap({ contact, address }: { contact: MerchantConfig["contact"]; address?: string }) {
  const { latitude, longitude } = contact;
  const point = latitude && longitude && Math.abs(Number(latitude)) <= 90 && Math.abs(Number(longitude)) <= 180;
  const query = point ? latitude + "," + longitude : contact.address || address;
  if (!query?.trim()) return null;
  const location = encodeURIComponent(query.trim());
  return (
    <div className="flex min-h-64 flex-col">
      <iframe className="min-h-64 w-full flex-1 border-0" title="Location map" loading="lazy"
        referrerPolicy="no-referrer" allowFullScreen src={`https://maps.google.com/maps?q=${location}&z=15&output=embed`} />
      <a href={`https://www.google.com/maps/dir/?api=1&destination=${location}`} target="_blank" rel="noopener noreferrer"
        className="p-4 text-sm font-semibold text-brand hover:underline">Get directions ↗</a>
    </div>
  );
}

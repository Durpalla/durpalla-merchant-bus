import Link from "next/link";
import { cookies } from "next/headers";
import { getSite } from "@/lib/site";
import { LOCALE_COOKIE, tr } from "@/lib/i18n";

export default async function NotFound() {
  const cookieLocale = (await cookies()).get(LOCALE_COOKIE)?.value;
  const locale = await getSite().then((m) => m.locale).catch(() => (cookieLocale === "bn" ? "bn" : "en"));
  return (
    <div className="p-20 text-center">
      <h1 className="text-2xl font-bold">{tr(locale, "Page not found", "পেজটি পাওয়া যায়নি")}</h1>
      <Link href="/" className="btn-accent mt-6">{tr(locale, "Go home", "হোম পেজে যান")}</Link>
    </div>
  );
}

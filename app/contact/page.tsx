import type { Metadata } from "next";
import { LocationMap } from "@/components/LocationMap";
import { getSite } from "@/lib/site";
import { tr } from "@/lib/i18n";

export async function generateMetadata(): Promise<Metadata> {
  const { locale } = await getSite();
  return { title: tr(locale, "Contact", "যোগাযোগ") };
}

export default async function ContactPage() {
  const merchant = await getSite();
  const locale = merchant.locale;
  const c = merchant.contact;
  const phones = [...new Set([c.hotline, c.phone].filter(Boolean))];
  return (
    <article className="mx-auto max-w-7xl px-4 py-12 md:px-8">
      <h1 className="text-3xl font-bold text-brand-dark">{tr(locale, `Contact ${merchant.name}`, `${merchant.name}-এর সাথে যোগাযোগ`)}</h1>
      {c.intro && <p className="mt-4 max-w-2xl whitespace-pre-line break-words">{c.intro}</p>}
      <div className="card mt-8 grid overflow-hidden md:grid-cols-[1fr_1.4fr]">
        <div className="space-y-4 break-words p-6 md:p-8">
          {phones.map((phone) => <p key={phone}><b>{phone === c.hotline ? tr(locale, "Hotline", "হটলাইন") : tr(locale, "Phone", "ফোন")}</b><br />
            <a className="text-brand hover:underline" href={"tel:" + phone.replace(/[^+0-9]/g, "")}>{phone}</a></p>)}
          {c.email && <p><b>{tr(locale, "Email", "ইমেইল")}</b><br /><a href={"mailto:" + c.email} className="text-brand hover:underline">{c.email}</a></p>}
          {c.hours && <p className="whitespace-pre-line"><b>{tr(locale, "Opening hours", "খোলার সময়")}</b><br />{c.hours}</p>}
          {c.address && <address className="whitespace-pre-line not-italic"><b>{tr(locale, "Address", "ঠিকানা")}</b><br />{c.address}</address>}
          {Object.entries(merchant.social).filter(([, url]) => typeof url === "string" && /^https:\/\//i.test(url)).map(([key, url]) =>
            <a className="mr-4 inline-block capitalize text-brand hover:underline" key={key} href={url} rel="noopener noreferrer">{key}</a>)}
        </div>
        <LocationMap contact={c} locale={locale} />
      </div>
    </article>
  );
}

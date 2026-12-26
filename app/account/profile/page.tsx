import type { Metadata } from "next";
import { requireMe } from "@/lib/account";
import { ProfileForm } from "@/components/ProfileForm";
import { getSite } from "@/lib/site";
import { tr } from "@/lib/i18n";

export async function generateMetadata(): Promise<Metadata> {
  const { locale } = await getSite();
  return { title: tr(locale, "Profile", "প্রোফাইল") };
}

export default async function Profile() {
  const [me, { locale }] = await Promise.all([requireMe("/account/profile"), getSite()]);
  return (<div><h1 className="mb-4 text-2xl font-bold">{tr(locale, "Profile", "প্রোফাইল")}</h1><ProfileForm initial={me} /></div>);
}

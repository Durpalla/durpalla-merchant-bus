import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getSite } from "@/lib/site";
import { policyTitle } from "@/lib/i18n";

type P = { params: Promise<{ key: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const [{ key }, { locale }] = await Promise.all([params, getSite()]);
  return { title: policyTitle(key, locale) };
}

/** Merchant policies from `config.policies` (text or HTML authored by the merchant). */
export default async function PolicyPage({ params }: P) {
  const [{ key }, m] = await Promise.all([params, getSite()]);
  const body = m.policies[key];
  if (!body) notFound();
  // Rendered as text (tags stripped) so merchant-authored content cannot inject script.
  const text = body.replace(/<br\s*\/?>|<\/p>/gi, "\n").replace(/<[^>]+>/g, "").trim();
  return (
    <article className="mx-auto max-w-3xl px-4 py-10 md:px-8">
      <h1 className="mb-6 text-2xl font-bold">{policyTitle(key, m.locale)}</h1>
      <div className="whitespace-pre-line text-slate-700">{text}</div>
    </article>
  );
}

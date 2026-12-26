import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "@/components/LoginForm";
import { getSite } from "@/lib/site";
import { tr } from "@/lib/i18n";

export async function generateMetadata(): Promise<Metadata> {
  const { locale } = await getSite();
  return { title: tr(locale, "Login", "লগইন") };
}

export default function LoginPage() {
  return (
    <div className="grid min-h-[70vh] place-items-center px-4 py-10">
      <Suspense><LoginForm /></Suspense>
    </div>
  );
}

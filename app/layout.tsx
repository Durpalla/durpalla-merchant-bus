import { ServiceMenu } from "@/components/ServiceMenu";
import type { Metadata, Viewport } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";
import { merchantCssVars } from "@/lib/merchant";
import { getSite } from "@/lib/site";
import { SiteProvider } from "@/lib/site-context";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

export const dynamic = "force-dynamic";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["600", "700", "800"],
});
const solaimanLipi = localFont({
  src: "./fonts/solaiman_lipi.ttf",
  variable: "--font-bangla",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const m = await getSite();
  const bn = m.locale === "bn";
  const base = m.domain ? new URL(`https://${m.domain}`) : undefined;
  return {
    metadataBase: base,
    title: {
      default: m.seo.title || (bn ? `${m.name} | অনলাইন বাস টিকিট` : `${m.name} | Online Bus Tickets`),
      template: `%s | ${m.name}`,
    },
    description:
      m.seo.description ||
      (bn ? `${m.name}-এর বাস টিকিট অনলাইনে বুক করুন। আসন পছন্দ করুন এবং নিরাপদে পেমেন্ট করুন।` : `Book ${m.name} bus tickets online. Choose your seat and pay securely.`),
    keywords: m.seo.keywords,
    icons: m.favicon ? { icon: m.favicon } : undefined,
    openGraph: {
      siteName: m.name,
      type: "website",
      images: [m.seo.image || m.heroImage].filter((x): x is string => Boolean(x)),
    },
  };
}

export async function generateViewport(): Promise<Viewport> {
  return { themeColor: (await getSite()).colors.primary };
}

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const merchant = await getSite();
  return (
    <html
      lang={merchant.locale === "bn" ? "bn" : "en"}
      className={`${inter.variable} ${jakarta.variable} ${solaimanLipi.variable}`}
      style={merchantCssVars(merchant) as React.CSSProperties}
    >
      <body className="flex min-h-screen flex-col font-sans antialiased selection:bg-brand-light selection:text-brand-dark">
        <SiteProvider value={merchant}>
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-brand-dark focus:shadow-lg"
          >
            {merchant.locale === "bn" ? "মূল বিষয়বস্তুতে যান" : "Skip to content"}
          </a>
          <Header />
          <ServiceMenu app="bus" />
          <main id="main" className="flex-1">{children}</main>
          <Footer />
        </SiteProvider>
      </body>
    </html>
  );
}

"use client";
import { Skeleton } from "@/components/StateMessage";
import { useSite } from "@/lib/site-context";

export default function Loading() {
  const { locale } = useSite();
  return <Skeleton lines={3} locale={locale} />;
}

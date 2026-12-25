"use client";

import { usePathname } from "next/navigation";
import { useSite } from "@/lib/site-context";

const labels: Record<string,string> = {
  launch: "Launch", bus: "Bus", boat: "Boat rentals", hotel: "Stays",
  tour: "Tours", entertainment: "Entertainment",
};

export function ServiceMenu({ app }: { app: string }) {
  const path = usePathname();
  const { verticals } = useSite();
  const choices = Object.keys(labels).filter(key => verticals.includes(key));
  if (process.env.NEXT_PUBLIC_SHARED_SITE !== "1" || choices.length < 2) return null;
  const [, section, activity] = path.split("/");
  const active = app !== "launch" ? app : section === "reserve" ? activity :
    ["", "search", "trip", "checkout"].includes(section) ? "launch" : section;

  return <nav aria-label="Services" className="border-b border-slate-200 bg-white">
    <div className="mx-auto flex max-w-7xl flex-wrap gap-x-5 px-4 md:px-8">
      {choices.map(key => <a key={key} href={key === "launch" ? "/" : "/"+key}
        aria-current={active === key ? "page" : undefined}
        className={"border-b-2 py-3 text-sm font-semibold hover:text-brand "+(active === key ? "border-brand text-brand-dark" : "border-transparent text-slate-600")}>
        {labels[key]}
      </a>)}
    </div>
  </nav>;
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { profile } from "@/lib/data";

/** The Contact page already is the call to action, so it closes with the name instead. */
export function FooterCta() {
  if (usePathname() === "/contact") {
    return (
      <div>
        <p className="font-heading text-2xl font-bold tracking-tight">{profile.name}</p>
        <p className="mt-1 text-muted-foreground">{profile.role}</p>
      </div>
    );
  }

  return (
    <div>
      <p className="eyebrow">Have a hard problem?</p>
      <Link
        href="/contact"
        className="group mt-5 inline-flex max-w-full items-end gap-3 font-heading text-[clamp(2.75rem,7.5vw,6rem)] font-bold leading-[0.95] tracking-[-0.035em]"
      >
        Let’s build it
        <ArrowUpRight className="mb-1 size-8 shrink-0 text-primary transition-transform group-hover:-translate-y-1 group-hover:translate-x-1 sm:size-12" aria-hidden="true" />
      </Link>
    </div>
  );
}

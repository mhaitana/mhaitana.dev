"use client";

import { usePathname } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { Container } from "@/components/container";
import { LinkButton } from "@/components/link-button";

/** The Contact page already is the call to action, so it goes without this one. */
export function FooterCta() {
  if (usePathname() === "/contact") return null;

  return (
    <div className="bg-secondary text-secondary-foreground">
      <Container className="flex flex-wrap items-center justify-between gap-x-10 gap-y-6 py-11 sm:py-12">
        <div>
          <p className="section-title">Have a hard problem?</p>
          <p className="mt-2 text-lg text-muted-foreground">Let’s build it.</p>
        </div>
        <LinkButton href="/contact" variant="dark" size="lg">Get in touch<ArrowUpRight aria-hidden="true" /></LinkButton>
      </Container>
    </div>
  );
}

"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Monitor, Moon, Sun, X } from "lucide-react";
import { useTheme } from "next-themes";
import { LogoMark } from "@/components/logo-mark";
import { buttonVariants } from "@/components/ui/button";
import { useHydrated } from "@/lib/use-hydrated";
import { cn } from "@/lib/utils";

const pageLinks = [
  { href: "/about", label: "About" },
  { href: "/github", label: "Projects" },
  { href: "/resume", label: "Résumé" },
];
const menuLinks = [{ href: "/", label: "Home" }, ...pageLinks, { href: "/contact", label: "Contact" }];

export function Navbar() {
  const pathname = usePathname();
  const { setTheme, theme } = useTheme();
  const hydrated = useHydrated();
  const menuRef = React.useRef<HTMLDetailsElement>(null);
  const current = (href: string) => (pathname === href ? "page" : undefined);

  function closeMenu() {
    if (menuRef.current) menuRef.current.open = false;
  }

  React.useEffect(closeMenu, [pathname]);
  React.useEffect(() => {
    const closeOnOutsidePress = (event: PointerEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) closeMenu();
    };
    document.addEventListener("pointerdown", closeOnOutsidePress);
    return () => document.removeEventListener("pointerdown", closeOnOutsidePress);
  }, []);

  const nextTheme = theme === "system" ? "light" : theme === "light" ? "dark" : "system";
  const ThemeIcon = !hydrated || theme === "system" ? Monitor : theme === "dark" ? Moon : Sun;
  const themeLabel = hydrated ? `Theme: ${theme}. Switch to ${nextTheme} theme` : "Change colour theme";

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border bg-background">
      <nav className="mx-auto flex h-18 max-w-7xl items-center gap-2 px-5 sm:px-8 lg:px-12" aria-label="Main navigation">
        <Link href="/" className="group mr-auto flex min-h-11 items-center gap-3" aria-label="Matt Haitana, home">
          <LogoMark className="transition-colors group-hover:text-primary" />
          <span className="hidden font-heading text-lg font-bold tracking-tight sm:block">Matt Haitana</span>
        </Link>

        <div className="mr-4 hidden h-full items-stretch md:flex">
          {pageLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={current(link.href)}
              className="relative flex items-center px-4 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground aria-[current=page]:text-foreground aria-[current=page]:after:absolute aria-[current=page]:after:inset-x-4 aria-[current=page]:after:-bottom-px aria-[current=page]:after:h-0.5 aria-[current=page]:after:bg-primary"
            >
              {link.label}
            </Link>
          ))}
        </div>

        <Link href="/contact" aria-current={current("/contact")} className={cn(buttonVariants({ variant: "outline" }), "px-4 aria-[current=page]:border-foreground aria-[current=page]:bg-foreground aria-[current=page]:text-background sm:px-5")}>Contact</Link>

        <button
          type="button"
          onClick={() => setTheme(nextTheme)}
          aria-label={themeLabel}
          title={themeLabel}
          className="flex size-11 items-center justify-center text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <ThemeIcon className="size-5" aria-hidden="true" />
        </button>

        <details
          ref={menuRef}
          className="group/menu md:hidden"
          onKeyDown={(event) => {
            if (event.key === "Escape" && menuRef.current?.open) {
              closeMenu();
              menuRef.current.querySelector("summary")?.focus();
            }
          }}
        >
          <summary aria-label="Navigation menu" className="-mr-3 flex size-11 list-none items-center justify-center hover:bg-muted [&::-webkit-details-marker]:hidden">
            <Menu className="size-6 group-open/menu:hidden" aria-hidden="true" />
            <X className="hidden size-6 group-open/menu:block" aria-hidden="true" />
          </summary>
          <ul className="absolute inset-x-0 top-full max-h-[calc(100dvh-4.5rem)] overflow-y-auto border-y border-border bg-background px-5 pb-4 sm:px-8">
            {menuLinks.map((link) => (
              <li key={link.href} className="border-b border-border last:border-b-0">
                <Link
                  href={link.href}
                  onClick={closeMenu}
                  aria-current={current(link.href)}
                  className="flex min-h-14 items-center font-heading text-xl font-bold tracking-tight hover:text-primary aria-[current=page]:text-primary"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </details>
      </nav>
    </header>
  );
}

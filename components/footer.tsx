import Link from "next/link";
import { Github, Linkedin, Mail } from "lucide-react";
import { Container } from "@/components/container";
import { FooterCta } from "@/components/footer-cta";
import { LogoMark } from "@/components/logo-mark";
import { profile } from "@/lib/data";

const footerLinks = [
  { href: "/", label: "Home" },
  { href: "/github", label: "Projects" },
  { href: "/about", label: "About" },
  { href: "/resume", label: "Résumé" },
  { href: "/about#experience", label: "Experience" },
  { href: "/contact", label: "Contact" },
];

const socialLinks = [
  { href: profile.github, label: "GitHub", icon: Github, external: true },
  { href: profile.linkedin, label: "LinkedIn", icon: Linkedin, external: true },
  { href: `mailto:${profile.email}`, label: "Email", icon: Mail, external: false },
];

export function Footer() {
  return (
    <footer className="border-t border-border">
      <FooterCta />
      <Container className="py-9">
        <div className="flex flex-col justify-between gap-x-10 gap-y-5 lg:flex-row lg:items-center">
          <Link href="/" className="flex min-h-11 w-fit items-center gap-2" aria-label="Matt Haitana, home">
            <LogoMark className="w-8" />
            <span className="text-xl font-[740] tracking-[-0.046em]">{profile.name}</span>
          </Link>
          <nav aria-label="Footer navigation" className="grid grid-cols-2 gap-x-8 sm:flex sm:flex-wrap">
            {footerLinks.map((link) => (
              <Link key={link.href} href={link.href} className="inline-flex min-h-11 items-center text-sm font-medium transition-colors hover:text-primary">
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
          <p className="text-sm text-muted-foreground">© {new Date().getFullYear()} {profile.name} · {profile.location}</p>
          <ul className="-mx-3 flex" aria-label="Social profiles">
            {socialLinks.map((link) => (
              <li key={link.label}>
                <a
                  href={link.href}
                  target={link.external ? "_blank" : undefined}
                  rel={link.external ? "noopener noreferrer" : undefined}
                  aria-label={link.label}
                  className="flex size-11 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  <link.icon className="size-5" aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </footer>
  );
}

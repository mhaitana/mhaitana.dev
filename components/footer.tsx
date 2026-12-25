import Link from "next/link";
import { Github, Linkedin, Mail } from "lucide-react";
import { Container } from "@/components/container";
import { FooterCta } from "@/components/footer-cta";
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
    <footer className="inverse-surface">
      <Container className="py-14 lg:py-20">
        <div className="flex flex-col justify-between gap-12 md:flex-row md:items-end">
          <FooterCta />
          <nav aria-label="Footer navigation" className="grid shrink-0 grid-cols-2 gap-x-10">
            {footerLinks.map((link) => (
              <Link key={link.href} href={link.href} className="inline-flex min-h-11 items-center text-muted-foreground transition-colors hover:text-foreground">
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-x-6 gap-y-4 border-t border-border pt-6">
          <p className="text-sm text-muted-foreground">© {new Date().getFullYear()} {profile.name} · {profile.location}</p>
          <ul className="-mx-3 flex" aria-label="Social profiles">
            {socialLinks.map((link) => (
              <li key={link.label}>
                <a
                  href={link.href}
                  target={link.external ? "_blank" : undefined}
                  rel={link.external ? "noopener noreferrer" : undefined}
                  aria-label={link.label}
                  className="flex size-11 items-center justify-center text-muted-foreground transition-colors hover:text-foreground"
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

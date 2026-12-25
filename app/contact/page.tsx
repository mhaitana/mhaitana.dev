import { ArrowUpRight, Github, Linkedin, Mail } from "lucide-react";
import { Container } from "@/components/container";
import { CopyEmail } from "@/components/copy-email";
import { LinkButton } from "@/components/link-button";
import { PageHeader } from "@/components/page-header";
import { profile } from "@/lib/data";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "Contact",
  description: "Get in touch with Matt Haitana about senior software engineering roles, consulting or collaboration.",
  path: "/contact",
});

const socialLinks = [
  { label: "LinkedIn", href: profile.linkedin, icon: Linkedin, value: "/in/mhaitana" },
  { label: "GitHub", href: profile.github, icon: Github, value: "@mhaitana" },
];

export default function ContactPage() {
  return (
    <>
      <PageHeader
        label="Contact"
        title="Tell me what you’re working on."
        description="I’m in Melbourne, and open to senior engineering roles, consulting and collaboration. Email is the best way to reach me."
      />

      <section className="section-space">
        <Container className="grid gap-12 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:gap-20">
          <div className="min-w-0">
            <h2 className="label">Email</h2>
            <p className="mt-2 font-heading text-[clamp(1.5rem,4vw,2.75rem)] font-bold leading-tight tracking-tight">
              <a href={`mailto:${profile.email}`} className="underline-offset-8 hover:text-primary hover:underline">{profile.email}</a>
            </p>
            <div className="mt-7 flex flex-wrap items-start gap-3">
              <LinkButton href={`mailto:${profile.email}`}><Mail aria-hidden="true" />Send an email</LinkButton>
              <CopyEmail email={profile.email} />
            </div>
          </div>

          <div className="min-w-0">
            <h2 className="label">Elsewhere</h2>
            <ul className="mt-3 border-b border-border">
              {socialLinks.map((link) => (
                <li key={link.label} className="border-t border-border">
                  <a href={link.href} target="_blank" rel="noopener noreferrer" className="group flex min-h-16 items-center gap-4 hover:text-primary">
                    <link.icon className="size-5 shrink-0 text-muted-foreground group-hover:text-primary" aria-hidden="true" />
                    <span className="font-semibold">{link.label}</span>
                    <span className="text-muted-foreground">{link.value}</span>
                    <ArrowUpRight className="ml-auto size-5 shrink-0 text-muted-foreground group-hover:text-primary" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </Container>
      </section>
    </>
  );
}

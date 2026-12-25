import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CareerTimeline } from "@/components/career-timeline";
import { Container } from "@/components/container";
import { LinkButton } from "@/components/link-button";
import { ProjectCard } from "@/components/project-card";
import { SectionHeading } from "@/components/section-heading";
import { StructuredData } from "@/components/structured-data";
import { getExperiences, profile, selectedImpact } from "@/lib/data";
import { getGitHubData } from "@/lib/github";
import { selectFeaturedRepos } from "@/lib/github-worklog";

// Keeps the timeline's current month and role durations up to date.
export const revalidate = 86400;

function MoreLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="inline-flex min-h-11 items-center gap-2 font-semibold text-primary underline-offset-4 hover:underline">
      {children}<ArrowRight className="size-4" aria-hidden="true" />
    </Link>
  );
}

export default async function HomePage() {
  const experiences = getExperiences();
  const [currentRole] = experiences;
  const projects = selectFeaturedRepos((await getGitHubData()).repos).slice(0, 3);

  return (
    <>
      <StructuredData />

      <section className="grid-texture border-b border-border">
        <Container className="pt-12 sm:pt-16 lg:pt-20">
          <p className="eyebrow">{profile.role}</p>
          <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:items-end lg:gap-14">
            <div className="@container">
              <h1 className="display-type uppercase">
                <span className="block">Matt</span>{" "}<span className="block text-primary">Haitana</span>
              </h1>
            </div>
            <div className="border-l-2 border-primary pl-6 lg:mb-4">
              <p className="text-2xl font-medium leading-snug tracking-tight">{profile.lead}</p>
              <p className="mt-3 text-muted-foreground">Currently at {currentRole.company}.</p>
              <div className="mt-7 flex flex-wrap gap-3">
                <LinkButton href="/resume" size="lg">View résumé</LinkButton>
                <LinkButton href="/contact" size="lg" variant="outline">Get in touch</LinkButton>
              </div>
            </div>
          </div>
          <div className="mt-14 flex flex-wrap justify-between gap-x-8 gap-y-2 border-t border-border py-5 text-sm lg:mt-20">
            <p><span className="text-muted-foreground">Core stack </span>{profile.stack.join(", ")}</p>
            <p className="text-muted-foreground">{profile.location}</p>
          </div>
        </Container>
      </section>

      <section className="inverse-surface section-space">
        <Container>
          <SectionHeading title="Where I’ve worked" action={<MoreLink href="/about#experience">Full experience</MoreLink>} />
          <div className="mt-10"><CareerTimeline experiences={experiences} /></div>
        </Container>
      </section>

      <section className="section-space border-b border-border bg-card">
        <Container>
          <SectionHeading
            title="Selected work at Domain"
            description="The code is private, so these are short summaries of what I was responsible for."
            action={<MoreLink href="/about#experience-domain">More on this role</MoreLink>}
          />
          <div className="mt-10 grid border-l border-t border-border lg:grid-cols-3 lg:grid-rows-[repeat(5,auto)]">
            {selectedImpact.map((work) => (
              <article key={work.id} className="border-b border-r border-border p-6 sm:p-8 lg:row-span-5 lg:grid lg:grid-rows-subgrid">
                <h3 className="text-2xl font-bold leading-tight tracking-tight">{work.title}</h3>
                <p className="mt-4 font-medium">{work.outcome}</p>
                <dl className="mt-6 grid gap-y-4 border-t border-border pt-6 text-sm lg:row-span-3 lg:grid-rows-subgrid">
                  <div><dt className="font-semibold">Problem</dt><dd className="text-muted-foreground">{work.problem}</dd></div>
                  <div><dt className="font-semibold">My role</dt><dd className="text-muted-foreground">{work.role}</dd></div>
                  <div><dt className="font-semibold">Built with</dt><dd className="text-muted-foreground">{work.system}</dd></div>
                </dl>
              </article>
            ))}
          </div>
        </Container>
      </section>

      {projects.length > 0 && (
        <section className="section-space">
          <Container>
            <SectionHeading
              title="Public projects"
              description="Local-first AI and developer tools I build outside work."
              action={<MoreLink href="/github">All projects</MoreLink>}
            />
            <div className="mt-10 grid gap-5 lg:grid-cols-3">
              {projects.map((repo) => <ProjectCard key={repo.id} repo={repo} />)}
            </div>
          </Container>
        </section>
      )}
    </>
  );
}

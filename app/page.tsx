import Link from "next/link";
import { ArrowRight, CodeXml } from "lucide-react";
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

      <section className="hero border-b border-border">
        <Container className="pt-11 md:py-14">
          <p className="eyebrow"><CodeXml aria-hidden="true" />{profile.role}</p>
          <h1 className="display-type mt-4">Matt Haitana<span className="text-primary">.</span></h1>
          <p className="mt-5 max-w-[23em] text-[clamp(1.125rem,1.65vw,1.45rem)] leading-[1.45] tracking-[-0.025em] text-muted-foreground md:max-w-[min(38vw,29rem)]">{profile.lead}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <LinkButton href="/resume" size="lg">View résumé<ArrowRight aria-hidden="true" /></LinkButton>
            <LinkButton href="/contact" size="lg" variant="outline">Get in touch</LinkButton>
          </div>
        </Container>
        <div className="hero-art no-print" aria-hidden="true" />
      </section>

      <section className="section-space">
        <Container>
          <SectionHeading
            title="Where I’ve worked"
            description={`Currently at ${currentRole.company} in ${profile.location}. Core stack: ${profile.stack.join(", ")}.`}
            action={<MoreLink href="/about#experience">Full experience</MoreLink>}
          />
          <div className="mt-8"><CareerTimeline experiences={experiences} /></div>
        </Container>
      </section>

      <section className="section-space border-t border-border">
        <Container>
          <SectionHeading
            title="Selected work at Domain"
            description="The code is private, so these are short summaries of what I was responsible for."
            action={<MoreLink href="/about#experience-domain">More on this role</MoreLink>}
          />
          <div className="mt-8 grid gap-x-(--gap) gap-y-(--gap) lg:grid-cols-3 lg:grid-rows-[repeat(5,auto)] lg:gap-y-0">
            {selectedImpact.map((work) => (
              <article key={work.id} className="panel p-6 sm:p-8 lg:row-span-5 lg:grid lg:grid-rows-subgrid">
                <h3 className="text-2xl font-bold leading-tight tracking-tight sm:text-[1.7rem]">{work.title}</h3>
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
        <section className="section-space border-t border-border">
          <Container>
            <SectionHeading
              title="Public projects"
              description="Local-first AI and developer tools I build outside work."
              action={<MoreLink href="/github">All projects</MoreLink>}
            />
            <div className="mt-8 grid gap-(--gap) lg:grid-cols-3">
              {projects.map((repo) => <ProjectCard key={repo.id} repo={repo} />)}
            </div>
          </Container>
        </section>
      )}
    </>
  );
}

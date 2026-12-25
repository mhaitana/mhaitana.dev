import { Container } from "@/components/container";
import { ExperienceCard } from "@/components/experience-card";
import { LinkButton } from "@/components/link-button";
import { PageHeader } from "@/components/page-header";
import { SectionHeading } from "@/components/section-heading";
import { getExperiences, profile, skillCategories } from "@/lib/data";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "About",
  description: "Matt Haitana's career, skills and approach across product platforms, shared APIs and delivery infrastructure.",
  path: "/about",
});

// Refresh current-role durations without waiting for a new deployment.
export const revalidate = 86400;

const principles = [
  { title: "Build for the next team", body: "Shared contracts, reusable components and clear ownership make systems easier to change together." },
  { title: "Put confidence into delivery", body: "Automated checks and preview environments turn quality into a repeatable part of shipping." },
  { title: "Keep the outcome in view", body: "Work closely with product and design, ship in small steps, and take responsibility beyond the code." },
];

export default function AboutPage() {
  const experiences = getExperiences();
  const [currentRole] = experiences;
  const glance = [
    { term: "Currently", detail: `${currentRole.title}, ${currentRole.company}` },
    { term: "Core stack", detail: profile.stack.join(", ") },
    { term: "Based in", detail: profile.location },
  ];

  return (
    <>
      <PageHeader label="About" title="How I got here, and how I work." />

      <section className="section-space">
        <Container>
          <div className="grid gap-12 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:gap-20">
            <div className="max-w-[62ch] space-y-5 text-lg leading-relaxed">
              <p>I’m a senior software engineer in Melbourne with over a decade of experience across property technology and defence. I build web and listing experiences at CoStar Group. Before that I spent five and a half years at Domain, connecting customer-facing products with shared GraphQL APIs, design systems and delivery infrastructure.</p>
              <p className="text-muted-foreground">Outside work, I’m exploring local-first AI gateways, context compression in Rust and Python, and Model Context Protocol tooling.</p>
              <p className="text-muted-foreground">I started out building tools and simulations for the New Zealand Defence Force, and I still serve as an army reservist. Both shape how I lead and take responsibility for outcomes.</p>
            </div>
            <aside aria-label="At a glance">
              <dl className="border-b border-border">
                {glance.map(({ term, detail }) => (
                  <div key={term} className="border-t border-border py-4">
                    <dt className="label">{term}</dt>
                    <dd className="mt-1 font-semibold">{detail}</dd>
                  </div>
                ))}
              </dl>
              <LinkButton href="/resume" className="mt-6">View résumé</LinkButton>
            </aside>
          </div>
        </Container>
      </section>

      <section id="experience" className="section-space border-y border-border bg-card">
        <Container>
          <SectionHeading title="Experience" />
          <div className="mt-8">
            {/* Domain holds the most evidence, so it starts open. */}
            {experiences.map((experience) => <ExperienceCard key={experience.id} experience={experience} defaultOpen={experience.id === "domain"} />)}
          </div>
        </Container>
      </section>

      <section id="skills" className="section-space">
        <Container>
          <SectionHeading title="Skills" description="What I use most, where I’ve used it, and what I’m exploring now." />
          <div className="mt-10 grid border-l border-t border-border lg:grid-cols-3">
            {skillCategories.map((category) => (
              <div key={category.name} className="min-w-0 border-b border-r border-border p-6 sm:p-8">
                <h3 className="text-xl font-bold tracking-tight">{category.name}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{category.context}</p>
                <ul className="mt-6 space-y-2.5 border-t border-border pt-6">
                  {category.skills.map((skill) => <li key={skill.name} className="font-medium">{skill.name}</li>)}
                </ul>
              </div>
            ))}
          </div>
        </Container>
      </section>

      <section className="section-space border-t border-border bg-card">
        <Container>
          <SectionHeading title="How I work" />
          <div className="mt-10 grid gap-10 md:grid-cols-3">
            {principles.map(({ title, body }) => (
              <div key={title} className="border-l-2 border-primary pl-5">
                <h3 className="text-xl font-bold tracking-tight">{title}</h3>
                <p className="mt-2 text-muted-foreground">{body}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>
    </>
  );
}

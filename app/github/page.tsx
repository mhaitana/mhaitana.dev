import { ArrowUpRight, ChevronDown, Github, Lock } from "lucide-react";
import { Container } from "@/components/container";
import { GitHubContributionGraph } from "@/components/github-contribution-graph";
import { LinkButton } from "@/components/link-button";
import { PageHeader } from "@/components/page-header";
import { ProjectCard } from "@/components/project-card";
import { SectionHeading } from "@/components/section-heading";
import { TechnologyBadge } from "@/components/technology-badge";
import { describeEventType, formatGitHubDate, getGitHubData } from "@/lib/github";
import {
  getSnapshotStatus, mergeActivity, selectFeaturedRepos, summariseActivity, summariseLanguages, summarisePrivateActivity,
  technologyName, type ActivitySummary, type PrivateActivityDay,
} from "@/lib/github-worklog";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "Projects",
  description: "Matt Haitana's public projects: local-first AI tools, developer tooling and recent GitHub activity.",
  path: "/github",
});

// Re-evaluate the saved-data freshness label periodically without calling GitHub.
export const revalidate = 21600;

function describeActivity({ type, count, action }: ActivitySummary) {
  const summary = type === "PushEvent"
    ? `${count} code push${count === 1 ? "" : "es"}`
    : `${describeEventType(type)}${count > 1 ? `, ${count} events` : ""}`;
  return action ? `${summary}, ${action}` : summary;
}

function describePrivateDay({ pushes, pullRequests, other }: PrivateActivityDay) {
  const count = (total: number, one: string, many: string) => (total ? [`${total}\u00a0${total === 1 ? one : many}`] : []);
  return [
    ...count(pushes, "code push", "code pushes"),
    ...count(pullRequests, "pull request update", "pull request updates"),
    ...count(other, "other update", "other updates"),
  ].join(", ");
}

function ActivityList({ groups, username }: { groups: (ActivitySummary | PrivateActivityDay)[]; username: string }) {
  return (
    <ol>
      {groups.map((group) => (
        <li key={"repo" in group ? group.id : `private-${group.date}`} className="flex flex-wrap items-baseline justify-between gap-x-5 border-t border-border py-4">
          {"repo" in group ? (
            <div className="min-w-0">
              <a href={`https://github.com/${group.repo}`} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-6 items-center gap-1 break-all font-semibold underline-offset-4 hover:text-primary hover:underline">
                {group.repo.replace(`${username}/`, "")}<ArrowUpRight className="size-4 shrink-0" aria-hidden="true" />
              </a>
              <p className="text-sm text-muted-foreground">{describeActivity(group)}</p>
            </div>
          ) : (
            <div className="min-w-0 flex-1">
              <p className="inline-flex min-h-6 items-center gap-1.5 font-semibold">Private repositories<Lock className="size-3.5 shrink-0" aria-hidden="true" /></p>
              <p className="text-sm text-muted-foreground">{describePrivateDay(group)}</p>
            </div>
          )}
          <time dateTime={group.date} className="shrink-0 text-sm text-muted-foreground">{formatGitHubDate(group.date)}</time>
        </li>
      ))}
    </ol>
  );
}

export default async function GitHubPage() {
  const { repos, events, privateActivity = [], organisationCount = 0, languageStats, detectedTechnologies, contributionCalendar, authenticated, fetched_at: savedAt, profile, username } = await getGitHubData();
  const status = getSnapshotStatus(savedAt);
  const featured = selectFeaturedRepos(repos).slice(0, 3);
  const featuredIds = new Set(featured.map((repo) => repo.id));
  const remaining = repos.filter((repo) => !repo.private && !featuredIds.has(repo.id));
  // About a month of private work can be 30 rows on its own, so the list stops at 20.
  const activity = mergeActivity(summariseActivity(events), summarisePrivateActivity(privateActivity)).slice(0, 20);
  const languages = summariseLanguages(languageStats);
  const technologies = Object.values(detectedTechnologies ?? {}).flat().sort((a, b) => b.count - a.count).slice(0, 8);

  return (
    <>
      <PageHeader
        label="Projects"
        title="Tools, code & work in progress."
        description="My public work: local-first AI tools, developer tooling and the systems behind them."
        action={
          <LinkButton href={profile.html_url} variant="outline" size="lg" external>
            <Github aria-hidden="true" />View GitHub<ArrowUpRight aria-hidden="true" />
          </LinkButton>
        }
      />

      <section className="section-space">
        <Container>
          <SectionHeading title="Featured public projects" />
          {featured.length ? (
            <div className="mt-8 grid gap-(--gap) lg:grid-cols-3">{featured.map((repo) => <ProjectCard key={repo.id} repo={repo} />)}</div>
          ) : (
            <p className="mt-6 text-muted-foreground">
              {status === "unavailable" ? "The saved project details could not be loaded." : "No original public projects were included in this snapshot."}
              {" "}<a href={profile.html_url} className="font-semibold text-primary underline underline-offset-4">Browse them on GitHub</a>.
            </p>
          )}
          {remaining.length > 0 && (
            <details className="disclosure mt-6">
              <summary>More public repositories ({remaining.length})<ChevronDown aria-hidden="true" /></summary>
              <div className="mt-4 grid gap-(--gap) md:grid-cols-2 lg:grid-cols-3">{remaining.map((repo) => <ProjectCard key={repo.id} repo={repo} />)}</div>
            </details>
          )}
        </Container>
      </section>

      <section className="section-space border-y border-border">
        <Container>
          <h2 className="section-title">Contribution history</h2>
          <div className="panel mt-8 p-5 sm:p-8">
            {contributionCalendar ? <GitHubContributionGraph calendar={contributionCalendar} /> : <p className="text-muted-foreground">Contribution history was not included in this snapshot.</p>}
          </div>
          <p className="mt-5 text-sm text-muted-foreground">
            {status === "unavailable" ? "The saved GitHub data is temporarily unavailable." : <>
              Snapshot saved <time dateTime={savedAt}>{formatGitHubDate(savedAt)}</time>{status === "stale" ? ", so newer work won’t show here yet." : "."}
              {authenticated && " Totals include private work, but private projects are never named."}
            </>}
            {" "}<a href={profile.html_url} target="_blank" rel="noopener noreferrer" className="text-foreground underline underline-offset-4 hover:text-primary">See the latest on GitHub</a>.
          </p>
        </Container>
      </section>

      <section className="section-space">
        <Container className="grid gap-14 lg:grid-cols-2 lg:gap-20">
          <div className="min-w-0">
            <h2 className="section-title">Recent work</h2>
            {privateActivity.length > 0 && <p className="mt-3 text-muted-foreground">Private repositories are counted but not named.</p>}
            <div className="mt-8">
              {activity.length ? <ActivityList groups={activity.slice(0, 4)} username={username} /> : <p className="text-muted-foreground">No activity was recorded in this snapshot.</p>}
              {activity.length > 4 && (
                <details className="disclosure border-t border-border pt-2">
                  <summary>View earlier activity ({activity.length - 4})<ChevronDown aria-hidden="true" /></summary>
                  <div className="mt-2"><ActivityList groups={activity.slice(4)} username={username} /></div>
                </details>
              )}
            </div>
          </div>

          <div className="min-w-0 space-y-14">
            {languages.length > 0 && (
              <div>
                <h2 className="section-title">Languages</h2>
                <p className="mt-3 text-muted-foreground">Share of code by size across my {authenticated ? "public and private" : "public"} repositories{organisationCount > 0 && `, including ${organisationCount} organisation${organisationCount === 1 ? "" : "s"}`}.</p>
                <ul className="mt-6 space-y-4">
                  {languages.map(({ name, percentage }) => (
                    <li key={name}>
                      <div className="flex justify-between gap-3 text-sm"><span className="font-medium">{name}</span><span className="tabular-nums text-muted-foreground">{percentage}%</span></div>
                      <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-border/70" aria-hidden="true"><div className="h-full rounded-full bg-primary forced-color-adjust-none" style={{ width: `${percentage}%` }} /></div>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {technologies.length > 0 && (
              <div>
                <h2 className="section-title">Tools</h2>
                <p className="mt-3 text-muted-foreground">Found in my public repositories, including forks.</p>
                <ul className="mt-6 flex flex-wrap gap-2">
                  {technologies.map((technology) => <li key={technology.normalisedName}><TechnologyBadge>{technologyName(technology)}</TechnologyBadge></li>)}
                </ul>
              </div>
            )}
          </div>
        </Container>
      </section>
    </>
  );
}

import { ArrowUpRight } from "lucide-react";
import { TechnologyBadge } from "@/components/technology-badge";
import { formatGitHubDate, type GitHubRepo } from "@/lib/github";
import { repositoryContext } from "@/lib/github-worklog";

/** One public repository. The heading link covers the whole card. */
export function ProjectCard({ repo }: { repo: GitHubRepo }) {
  const context = repositoryContext[repo.name];
  const description = context?.description
    ?? (repo.fork ? "A public fork of an upstream project. The source and history are on GitHub." : repo.description ?? "The source is on GitHub.");
  const status = repo.archived ? "Archived" : repo.disabled ? "Unavailable" : null;

  return (
    <article className="panel group relative flex min-w-0 flex-col p-6 transition-[border-color,box-shadow] duration-200 hover:border-input/70 hover:shadow-[0_10px_25px_#2a35490e] sm:p-7">
      <div className="flex items-start justify-between gap-4">
        <h3 className="min-w-0 pt-1 text-2xl font-bold tracking-tight sm:text-[1.7rem]">
          <a href={repo.html_url} target="_blank" rel="noopener noreferrer" aria-label={`${repo.name} on GitHub`} className="after:absolute after:inset-0 after:rounded-lg">
            {repo.name}
          </a>
        </h3>
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full border border-border transition-colors duration-200 group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground" aria-hidden="true">
          <ArrowUpRight className="size-5" strokeWidth={1.8} />
        </span>
      </div>
      <p className="label mt-1">{context?.domain ?? (repo.fork ? "Fork" : "Public project")}</p>
      <p className="mb-6 mt-4 text-muted-foreground">{description}</p>
      <p className="label mt-auto flex flex-wrap items-center gap-x-3 gap-y-2">
        {status && <TechnologyBadge>{status}</TechnologyBadge>}
        {repo.language && <TechnologyBadge>{repo.language}</TechnologyBadge>}
        <span>Updated <time dateTime={repo.pushed_at}>{formatGitHubDate(repo.pushed_at)}</time></span>
      </p>
    </article>
  );
}

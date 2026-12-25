import { ArrowUpRight } from "lucide-react";
import { formatGitHubDate, type GitHubRepo } from "@/lib/github";
import { repositoryContext } from "@/lib/github-worklog";

/** One public repository. The heading link covers the whole card. */
export function ProjectCard({ repo }: { repo: GitHubRepo }) {
  const context = repositoryContext[repo.name];
  const description = context?.description
    ?? (repo.fork ? "A public fork of an upstream project. The source and history are on GitHub." : repo.description ?? "The source is on GitHub.");
  const status = repo.archived ? "Archived" : repo.disabled ? "Unavailable" : null;

  return (
    <article className="group relative flex min-w-0 flex-col border border-border bg-card p-6 transition-colors hover:border-primary">
      <div className="flex items-start justify-between gap-4">
        <p className="label">{context?.domain ?? (repo.fork ? "Fork" : "Public project")}</p>
        <ArrowUpRight className="size-5 shrink-0 text-muted-foreground transition-colors group-hover:text-primary" aria-hidden="true" />
      </div>
      <h3 className="mt-6 text-2xl font-bold tracking-tight">
        <a href={repo.html_url} target="_blank" rel="noopener noreferrer" aria-label={`${repo.name} on GitHub`} className="after:absolute after:inset-0">
          {repo.name}
        </a>
      </h3>
      <p className="mb-6 mt-3 text-sm text-muted-foreground">{description}</p>
      <p className="label mt-auto flex flex-wrap gap-x-4 gap-y-1 border-t border-border pt-4">
        {status && <span className="text-foreground">{status}</span>}
        {repo.language && <span className="text-foreground">{repo.language}</span>}
        <span>Updated <time dateTime={repo.pushed_at}>{formatGitHubDate(repo.pushed_at)}</time></span>
      </p>
    </article>
  );
}

"use client";

import { useCallback, useState } from "react";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import { TechnologyBadge } from "./technology-badge";
import type { Experience } from "@/lib/data";

interface ExperienceCardProps {
  experience: Experience;
  defaultOpen?: boolean;
}

export function ExperienceCard({ experience, defaultOpen = false }: ExperienceCardProps) {
  // Before hydration, the native summary exposes and controls its own state.
  const [expanded, setExpanded] = useState<boolean | undefined>(undefined);
  const initialiseDisclosure = useCallback((element: HTMLDetailsElement | null) => {
    if (element) setExpanded(element.open);
  }, []);
  const panelId = `experience-${experience.id}-details`;

  return (
    <article id={`experience-${experience.id}`} className="grid gap-x-10 gap-y-5 border-t border-border py-8 lg:grid-cols-[18rem_minmax(0,1fr)] lg:py-10">
      <div className="text-sm">
        <p className="font-semibold">{experience.period}</p>
        <p className="text-muted-foreground">{experience.duration} · {experience.type}</p>
        {experience.location && <p className="text-muted-foreground">{experience.location}</p>}
      </div>

      <div className="min-w-0">
        <h3 className="text-2xl font-bold leading-snug tracking-tight">{experience.title}</h3>
        {experience.companyUrl ? (
          <a href={experience.companyUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-8 items-center gap-1 font-semibold text-primary underline-offset-4 hover:underline">
            {experience.company}<ArrowUpRight className="size-4 shrink-0" aria-hidden="true" />
          </a>
        ) : <p className="flex min-h-8 items-center font-semibold">{experience.company}</p>}
        <p className="mt-3 max-w-[68ch] text-muted-foreground">{experience.summary}</p>

        {experience.technologies.length > 0 && (
          <ul aria-label="Technologies used" className="mt-5 flex flex-wrap gap-2">
            {experience.technologies.map((technology) => <li key={technology}><TechnologyBadge>{technology}</TechnologyBadge></li>)}
          </ul>
        )}

        {/* A single achievement only repeats the summary above. */}
        {experience.achievements.length > 1 && (
          <details
            ref={initialiseDisclosure}
            open={defaultOpen}
            className="disclosure group mt-3"
            onToggle={(event) => setExpanded(event.currentTarget.open)}
          >
            <summary aria-expanded={expanded} aria-controls={panelId}>
              <span className="group-open:hidden">Show details</span>
              <span className="hidden group-open:inline">Hide details</span>
              <span className="sr-only"> for {experience.company}</span>
              <ChevronDown aria-hidden="true" />
            </summary>
            <ul id={panelId} className="max-w-[72ch] list-[square] space-y-3 pb-1 pl-5 pt-2 marker:text-primary">
              {experience.achievements.map((achievement) => <li key={achievement} className="pl-1">{achievement}</li>)}
            </ul>
          </details>
        )}
      </div>
    </article>
  );
}

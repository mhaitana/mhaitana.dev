import Link from "next/link";
import { buildCareerTimeline, type Experience } from "@/lib/data";
import { cn } from "@/lib/utils";

const columns = "lg:grid-cols-[16rem_minmax(0,1fr)_10rem] lg:gap-x-8";
const fullTime = "bg-primary";
const partTime = "border border-primary bg-[repeating-linear-gradient(135deg,var(--primary)_0_1.5px,transparent_1.5px_5px)]";

/** Every role on one time axis. The text carries each fact, so the bars and axis are decorative. */
export function CareerTimeline({ experiences }: { experiences: Experience[] }) {
  const { spans, years, yearWidth } = buildCareerTimeline(experiences);
  const gridlines = { backgroundImage: `repeating-linear-gradient(to right, var(--border) 0 1px, transparent 1px ${yearWidth}%)` };

  return (
    <div className="panel p-5 sm:p-7 lg:px-8">
      <div className={cn("grid", columns)} aria-hidden="true">
        <div className="relative h-7 lg:col-start-2">
          {years.map(({ year, offset }, index) => (
            <span
              key={year}
              // Thin the labels out wherever a year is narrower than its text.
              className={cn("label absolute top-0 text-xs tabular-nums", index % 3 !== 0 && "max-sm:hidden", index % 2 !== 0 && "lg:max-xl:hidden")}
              style={{ left: `${offset}%` }}
            >
              {year}
            </span>
          ))}
        </div>
      </div>

      <ol>
        {experiences.map((experience, index) => {
          const span = spans[index];
          return (
            <li key={experience.id} className="border-t border-border">
              <Link href={`/about#experience-${experience.id}`} className={cn("group grid gap-x-6 gap-y-3 py-5 sm:grid-cols-[minmax(0,1fr)_auto] lg:items-center lg:py-0", columns)}>
                <span className="block lg:py-5">
                  <span className="block text-lg font-bold leading-snug tracking-tight transition-colors group-hover:text-primary">{experience.company}</span>
                  <span className="mt-0.5 block text-sm text-muted-foreground">
                    {experience.startTitle ? `${experience.startTitle} to ${experience.title}` : experience.title}
                  </span>
                </span>
                <span className="relative order-last block h-6 border-r border-border sm:col-span-2 lg:order-none lg:col-span-1 lg:h-full" style={gridlines} aria-hidden="true">
                  <span
                    className={cn(
                      "absolute inset-y-0 my-auto h-4 rounded-full forced-color-adjust-none",
                      span.fullTime ? fullTime : partTime,
                      span.clipped && "rounded-l-none border-l-0 [mask-image:linear-gradient(to_right,transparent,black_4rem)]",
                    )}
                    style={{ left: `${span.offset}%`, width: `${span.width}%` }}
                  />
                </span>
                <span className="flex flex-wrap gap-x-3 text-sm sm:block sm:text-right lg:py-5">
                  <span className="block">{experience.period}</span>
                  <span className="block text-muted-foreground">{experience.duration}</span>
                </span>
              </Link>
            </li>
          );
        })}
      </ol>

      <p className="label flex flex-wrap gap-x-6 gap-y-2 border-t border-border pt-5" aria-hidden="true">
        <span className="flex items-center gap-2"><span className={cn("h-3 w-7 rounded-full forced-color-adjust-none", fullTime)} />Full-time</span>
        <span className="flex items-center gap-2"><span className={cn("h-3 w-7 rounded-full forced-color-adjust-none", partTime)} />Casual or reserves</span>
      </p>
    </div>
  );
}

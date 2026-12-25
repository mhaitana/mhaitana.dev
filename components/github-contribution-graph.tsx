import { ChevronDown } from "lucide-react";
import { formatGitHubDate, getContributionLevel, type ContributionCalendar } from "@/lib/github";
import { summariseContributions } from "@/lib/github-worklog";

const levels = [
  { fill: "fill-border/60", swatch: "bg-border/60" },
  { fill: "fill-primary/25", swatch: "bg-primary/25" },
  { fill: "fill-primary/45", swatch: "bg-primary/45" },
  { fill: "fill-primary/70", swatch: "bg-primary/70" },
  { fill: "fill-primary", swatch: "bg-primary" },
];
const pitch = 15;
const cell = 12;

function monthLabel(month: string) {
  return new Date(`${month}-01T00:00:00Z`).toLocaleDateString("en-AU", {
    month: "short", year: "numeric", timeZone: "UTC",
  });
}

export function GitHubContributionGraph({ calendar }: { calendar: ContributionCalendar }) {
  const { weeks } = calendar;
  const months = summariseContributions(calendar);
  const activeDays = months.reduce((total, month) => total + month.activeDays, 0);
  const maximumMonth = Math.max(1, ...months.map((month) => month.contributions));

  if (!months.length) {
    return <p className="text-muted-foreground">No contribution history was included in this snapshot.</p>;
  }

  // Label the week each month starts in, unless too little of the chart is left to fit the text.
  const labels = months.flatMap(({ month }) => {
    const week = weeks.findIndex(({ contributionDays }) => contributionDays[0]?.date.startsWith(month));
    return week === -1 || week > weeks.length - 3 ? [] : [{ month, offset: (week / weeks.length) * 100 }];
  });

  return (
    <figure className="min-w-0">
      <figcaption className="text-muted-foreground">
        <span className="font-semibold text-foreground">{calendar.totalContributions.toLocaleString("en-AU")} contributions</span>
        {" "}on {activeDays} active days, {monthLabel(months[0].month)} to {monthLabel(months[months.length - 1].month)}.
      </figcaption>

      {/* Decorative: the monthly table below holds the same data without hundreds
          of focus stops. Labels are HTML so they don't shrink with the chart. */}
      <div className="mt-8 hidden sm:block" aria-hidden="true">
        <div className="relative h-6">
          {labels.map(({ month, offset }) => (
            <span key={month} className="label absolute top-0 text-xs" style={{ left: `${offset}%` }}>{monthLabel(month).split(" ")[0]}</span>
          ))}
        </div>
        <svg viewBox={`0 0 ${weeks.length * pitch - (pitch - cell)} ${7 * pitch - (pitch - cell)}`} className="w-full" focusable="false">
          {weeks.map((week, weekIndex) => week.contributionDays.map((day) => (
            <rect
              key={day.date}
              x={weekIndex * pitch}
              y={new Date(`${day.date}T00:00:00Z`).getUTCDay() * pitch}
              width={cell}
              height={cell}
              rx={3}
              className={levels[getContributionLevel(day.contributionCount)].fill}
            >
              <title>{`${formatGitHubDate(day.date)}: ${day.contributionCount} contribution${day.contributionCount === 1 ? "" : "s"}`}</title>
            </rect>
          )))}
        </svg>
        <p className="label mt-4 flex items-center justify-end gap-1.5">
          <span className="mr-1">Less</span>
          {levels.map(({ swatch }) => <span key={swatch} className={`size-3.5 rounded-[3px] forced-color-adjust-none ${swatch}`} />)}
          <span className="ml-1">More</span>
        </p>
      </div>

      <div className="mt-6 sm:hidden">
        <p className="label">Latest six recorded months</p>
        <div className="mt-3 space-y-4">
          {months.slice(-6).map((row) => (
            <div key={row.month}>
              <div className="flex justify-between gap-3 text-sm">
                <span>{monthLabel(row.month)}</span>
                <span className="tabular-nums text-muted-foreground">{row.contributions.toLocaleString("en-AU")}</span>
              </div>
              <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-border/70" aria-hidden="true">
                <div className="h-full rounded-full bg-primary forced-color-adjust-none" style={{ width: `${(row.contributions / maximumMonth) * 100}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      <details className="disclosure mt-6">
        <summary>View monthly table<ChevronDown aria-hidden="true" /></summary>
        <table className="mt-3 w-full max-w-2xl text-left text-sm tabular-nums">
          <caption className="pb-3 text-left text-muted-foreground">Active days are counted against the days recorded, so the first and last months may be partial.</caption>
          <thead>
            <tr className="border-b border-foreground">
              <th scope="col" className="py-2 pr-2 font-semibold">Month</th>
              <th scope="col" className="px-2 py-2 text-right font-semibold">Contributions</th>
              <th scope="col" className="py-2 pl-2 text-right font-semibold">Active days</th>
            </tr>
          </thead>
          <tbody>
            {months.map((row) => (
              <tr key={row.month} className="border-b border-border">
                <th scope="row" className="py-2 pr-2 font-normal">{monthLabel(row.month)}</th>
                <td className="px-2 py-2 text-right">{row.contributions.toLocaleString("en-AU")}</td>
                <td className="py-2 pl-2 text-right text-muted-foreground">{row.activeDays} / {row.recordedDays}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  );
}

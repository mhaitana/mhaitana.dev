import { Container } from "@/components/container";

interface PageHeaderProps {
  /** Names the page, matching its link in the navigation. */
  label: string;
  title: string;
  description?: string;
  action?: React.ReactNode;
}

export function PageHeader({ label, title, description, action }: PageHeaderProps) {
  const endsWithStop = title.endsWith(".");
  return (
    <section className="border-b border-border">
      <Container className="py-12 sm:py-16 lg:py-20">
        <p className="eyebrow">{label}</p>
        <div className="mt-5 flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0">
            <h1 className="page-title max-w-4xl">
              {endsWithStop ? title.slice(0, -1) : title}{endsWithStop && <span className="text-primary">.</span>}
            </h1>
            {description && <p className="mt-5 max-w-[58ch] text-lg leading-relaxed text-muted-foreground">{description}</p>}
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </div>
      </Container>
    </section>
  );
}

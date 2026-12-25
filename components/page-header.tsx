import { Container } from "@/components/container";

interface PageHeaderProps {
  /** Names the page, matching its link in the navigation. */
  label: string;
  title: string;
  description?: string;
  action?: React.ReactNode;
}

export function PageHeader({ label, title, description, action }: PageHeaderProps) {
  return (
    <section className="grid-texture border-b border-border">
      <Container className="py-12 sm:py-16 lg:py-20">
        <p className="eyebrow">{label}</p>
        <div className="mt-6 flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0">
            <h1 className="page-title max-w-4xl">{title}</h1>
            {description && <p className="mt-6 max-w-[58ch] text-lg leading-relaxed text-muted-foreground">{description}</p>}
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </div>
      </Container>
    </section>
  );
}

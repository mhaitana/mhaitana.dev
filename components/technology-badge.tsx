export function TechnologyBadge({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center rounded-full bg-muted px-3 py-1.5 text-xs font-semibold leading-tight text-muted-foreground">
      {children}
    </span>
  );
}

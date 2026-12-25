export function TechnologyBadge({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center border border-border px-2.5 py-1 font-mono text-xs text-muted-foreground">
      {children}
    </span>
  );
}

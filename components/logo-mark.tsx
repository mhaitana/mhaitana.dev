import { MARK_PATH } from "@/lib/brand";
import { cn } from "@/lib/utils";

/** The tile takes the current text colour, so it inverts with the theme. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={cn("size-9 shrink-0", className)} aria-hidden="true" focusable="false">
      <path d="M0 0h32v32H0z" fill="currentColor" />
      <path d={MARK_PATH} fill="var(--background)" />
    </svg>
  );
}

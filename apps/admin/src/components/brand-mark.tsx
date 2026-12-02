import { cn } from "@repo/ui";

type BrandMarkProps = Readonly<{ size?: "sm" | "lg"; className?: string }>;

const SIZE_CLASSES = {
  sm: { tile: "h-9 w-9 rounded-lg", bar: "h-6 w-2", beam: "h-2 w-6" },
  lg: { tile: "h-14 w-14 rounded-2xl", bar: "h-9 w-3", beam: "h-3 w-9" },
} as const;

/**
 * Pharmacy cross of the Farmacia Comunitaria (same design as `BrandMark` of `@repo/ui`, in plain
 * HTML so it renders in server components). Decorative: always next to the pharmacy name.
 */
export function BrandMark({ size = "sm", className }: BrandMarkProps) {
  const classes = SIZE_CLASSES[size];
  return (
    <span
      aria-hidden
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center bg-primary shadow-sm",
        classes.tile,
        className,
      )}
    >
      <span className={cn("absolute rounded-sm bg-primary-foreground", classes.bar)} />
      <span className={cn("absolute rounded-sm bg-primary-foreground", classes.beam)} />
    </span>
  );
}

import { View } from "react-native";

import { cn } from "../../lib/cn";

export const BRAND_MARK_SIZES = ["sm", "md", "lg"] as const;

export type BrandMarkSize = (typeof BRAND_MARK_SIZES)[number];

export type BrandMarkProps = Readonly<{
  /** `sm` for app bars, `md` for banners, `lg` for sign-in screens. Defaults to `md`. */
  size?: BrandMarkSize;
  /** White tile with a green cross, for colored backgrounds (e.g. a `bg-primary` banner). */
  inverse?: boolean;
  className?: string;
}>;

const SIZE_CLASSES: Readonly<Record<BrandMarkSize, { tile: string; bar: string; beam: string }>> = {
  sm: { tile: "h-9 w-9 rounded-lg", bar: "h-6 w-2", beam: "h-2 w-6" },
  md: { tile: "h-12 w-12 rounded-xl", bar: "h-8 w-3", beam: "h-3 w-8" },
  lg: { tile: "h-16 w-16 rounded-2xl", bar: "h-10 w-4", beam: "h-4 w-10" },
};

/**
 * Pharmacy cross of the Farmacia Comunitaria, drawn with views (no image assets, crisp at any
 * density). Decorative: always shown next to the pharmacy name, so it is hidden from assistive
 * technologies.
 */
export function BrandMark({ size = "md", inverse = false, className }: BrandMarkProps) {
  const classes = SIZE_CLASSES[size];
  const tile = inverse ? "bg-card dark:bg-card-dark" : "bg-primary dark:bg-primary-dark";
  const cross = inverse
    ? "bg-primary dark:bg-primary-dark"
    : "bg-primary-foreground dark:bg-primary-foreground-dark";

  return (
    <View
      aria-hidden
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      className={cn("items-center justify-center shadow-sm", classes.tile, tile, className)}
    >
      <View className={cn("rounded-sm", classes.bar, cross)} />
      <View className={cn("absolute rounded-sm", classes.beam, cross)} />
    </View>
  );
}

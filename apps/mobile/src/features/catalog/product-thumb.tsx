import type { ProductCategory } from "@repo/shared";
import { cn } from "@repo/ui";
import { Text, View } from "react-native";

/** Pictogram per therapeutic category: a visual cue only, the category is always in text too. */
const CATEGORY_ICONS: Readonly<Record<ProductCategory, string>> = {
  cardiovascular: "❤️",
  "salud-mental": "🧠",
  analgesicos: "💊",
  suplementos: "🌿",
  digestivo: "🍵",
  otros: "🩺",
};

const SIZE_CLASSES = {
  md: { tile: "h-14 w-14 rounded-xl", icon: "text-2xl" },
  lg: { tile: "h-20 w-20 rounded-2xl", icon: "text-4xl" },
} as const;

type ProductThumbProps = Readonly<{ category: ProductCategory; size?: keyof typeof SIZE_CLASSES }>;

/** Product picture placeholder (the catalog has no photos yet). Decorative. */
export function ProductThumb({ category, size = "md" }: ProductThumbProps) {
  const classes = SIZE_CLASSES[size];
  return (
    <View
      aria-hidden
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      className={cn("items-center justify-center bg-accent dark:bg-accent-dark", classes.tile)}
    >
      <Text allowFontScaling={false} className={classes.icon}>
        {CATEGORY_ICONS[category]}
      </Text>
    </View>
  );
}

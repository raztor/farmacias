import type { ProductSummary } from "@repo/api";
import { PRODUCT_CATEGORY_LABELS } from "@repo/shared";
import { FOCUS_RING_CLASSES, Text, cn } from "@repo/ui";
import { Link } from "expo-router";
import { Pressable, View } from "react-native";

import { formatClp } from "../../lib/format";
import { AvailabilityBadge } from "./availability-badge";
import { ProductThumb } from "./product-thumb";

type ProductCardProps = Readonly<{ product: ProductSummary }>;

/**
 * Search result: name, active ingredient, presentation, price and availability (HU-01 #1).
 * The link takes its accessible name from the visible content (T-09, WCAG 2.5.3 «label in
 * name»): a custom label that reworded the card hid the visible words from voice control.
 */
export function ProductCard({ product }: ProductCardProps) {
  const price = formatClp(product.priceClp);
  return (
    <View role="listitem">
      <Link href={`/product/${product.id}`} asChild>
        <Pressable
          role="link"
          testID={`product-card-${product.id}`}
          className={cn(
            "flex-row gap-4 rounded-xl border border-border bg-card p-4 shadow-sm active:opacity-80 dark:border-border-dark dark:bg-card-dark web:hover:border-primary dark:web:hover:border-primary-dark",
            FOCUS_RING_CLASSES,
          )}
        >
          <ProductThumb category={product.category} />
          <View className="flex-1 gap-1">
            <Text className="text-xs font-semibold uppercase tracking-wide text-muted-foreground dark:text-muted-foreground-dark">
              {PRODUCT_CATEGORY_LABELS[product.category]}
            </Text>
            <Text className="text-lg font-semibold">{product.commercialName}</Text>
            <Text variant="muted">{`${product.activeIngredient} · ${product.presentation}`}</Text>
            <View className="mt-2 flex-row flex-wrap items-center justify-between gap-2">
              <Text
                className="text-xl font-bold text-primary dark:text-primary-dark"
                testID="product-card-price"
              >
                {price}
              </Text>
              <AvailabilityBadge
                availability={product.availability}
                availableQty={product.availableQty}
              />
            </View>
          </View>
        </Pressable>
      </Link>
    </View>
  );
}

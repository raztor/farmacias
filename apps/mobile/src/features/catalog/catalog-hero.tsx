import { BrandMark, Heading, Text } from "@repo/ui";
import { View } from "react-native";

const ON_PRIMARY = "text-primary-foreground dark:text-primary-foreground-dark";

/** What the pharmacy offers, shown as chips in the banner. */
const HIGHLIGHTS = [
  "Retiro en farmacia o despacho",
  "Stock en tiempo real",
  "Para vecinos inscritos",
] as const;

/** Welcome banner of the catalog: who we are and what can be done here. */
export function CatalogHero() {
  return (
    <View className="gap-5 overflow-hidden rounded-xl bg-primary p-6 shadow-sm dark:bg-primary-dark">
      <View
        aria-hidden
        className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-primary-foreground opacity-10 dark:bg-primary-foreground-dark"
      />
      <View className="flex-row items-center gap-3">
        <BrandMark inverse />
        <Text className={`flex-1 text-sm font-semibold uppercase tracking-wide ${ON_PRIMARY}`}>
          Farmacia Comunitaria de Peñalolén
        </Text>
      </View>
      <View className="gap-2">
        <Heading testID="catalog-title" className={ON_PRIMARY}>
          Catálogo de medicamentos
        </Heading>
        <Text className={ON_PRIMARY}>
          Revisa precios y disponibilidad de la Farmacia Comunitaria de Peñalolén.
        </Text>
      </View>
      <View className="flex-row flex-wrap gap-2">
        {HIGHLIGHTS.map((highlight) => (
          <View key={highlight} className="rounded-full bg-card px-3 py-1.5 dark:bg-card-dark">
            <Text className="text-sm font-semibold text-primary dark:text-primary-dark">
              {`✓ ${highlight}`}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

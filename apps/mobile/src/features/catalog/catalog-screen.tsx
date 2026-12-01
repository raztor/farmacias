import type { ProductCategory } from "@repo/shared";
import { Card, CardContent } from "@repo/ui";
import { useRef, useState } from "react";
import type { TextInputInstance } from "react-native";

import { AppScreen } from "../../components/app-screen";
import { useDebouncedValue } from "../../lib/use-debounced-value";
import { CatalogHero } from "./catalog-hero";
import { CatalogResults } from "./catalog-results";
import { CatalogSearchBox } from "./catalog-search-box";
import { CategoryFilter } from "./category-filter";

/**
 * Public home (HU-01): search by commercial name or active ingredient, with price and
 * availability. No session needed (HU-01 #3).
 */
export function CatalogScreen() {
  const [term, setTerm] = useState("");
  const [category, setCategory] = useState<ProductCategory | null>(null);
  const debouncedTerm = useDebouncedValue(term);
  const inputRef = useRef<TextInputInstance>(null);

  const clearSearch = () => {
    setTerm("");
    setCategory(null);
    inputRef.current?.focus();
  };

  return (
    <AppScreen>
      <CatalogHero />
      <Card>
        <CardContent className="gap-5 pt-6">
          <CatalogSearchBox value={term} onChange={setTerm} inputRef={inputRef} />
          <CategoryFilter value={category} onChange={setCategory} />
        </CardContent>
      </Card>
      <CatalogResults q={debouncedTerm} category={category} onClearSearch={clearSearch} />
    </AppScreen>
  );
}

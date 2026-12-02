import { BrandMark, Text } from "@repo/ui";
import { View } from "react-native";

/**
 * App bar of the resident app: the pharmacy's mark and name on every screen. It owns the top
 * safe-area inset, so the screens below it turn theirs off (`topInset={false}`).
 */
export function AppHeader() {
  return (
    <View className="border-b border-border bg-card pt-safe px-safe dark:border-border-dark dark:bg-card-dark">
      <View className="w-full max-w-3xl flex-row items-center gap-3 self-center px-4 py-3">
        <BrandMark size="sm" />
        <View className="flex-1">
          <Text className="font-bold leading-5">Farmacia Comunitaria</Text>
          <Text variant="muted" className="text-xs">
            Peñalolén · Atención para vecinos inscritos
          </Text>
        </View>
      </View>
    </View>
  );
}

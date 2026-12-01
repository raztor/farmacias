import { BrandMark, Card, CardContent, Heading, Screen, Text } from "@repo/ui";
import type { ReactNode } from "react";
import { View } from "react-native";

type AuthScreenProps = Readonly<{
  title: string;
  description: string;
  /** Help text under the form (e.g. how to get an account). */
  footerText: string;
  children: ReactNode;
}>;

/** Layout of the sign-in screen: pharmacy mark, title and the form on a card. */
export function AuthScreen(props: AuthScreenProps) {
  return (
    <Screen
      scroll
      topInset={false}
      bottomInset={false}
      contentClassName="w-full max-w-md self-center justify-center gap-6 py-8"
    >
      <View className="items-center gap-4">
        <BrandMark size="lg" />
        <View className="items-center gap-2">
          <Heading className="text-center">{props.title}</Heading>
          <Text variant="muted" className="text-center">
            {props.description}
          </Text>
        </View>
      </View>
      <Card>
        <CardContent className="pt-6">{props.children}</CardContent>
      </Card>
      <Text variant="muted" className="text-center" testID="auth-footer">
        {props.footerText}
      </Text>
    </Screen>
  );
}

import type { Meta, StoryObj } from "@storybook/react-native-web-vite";
import { View } from "react-native";

import { BRAND_MARK_SIZES, BrandMark } from "./brand-mark";

const meta = {
  title: "UI/BrandMark",
  component: BrandMark,
  args: { size: "md", inverse: false },
  argTypes: {
    size: { control: "inline-radio", options: BRAND_MARK_SIZES },
    inverse: { control: "boolean" },
  },
} satisfies Meta<typeof BrandMark>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Single: Story = {};

export const OnPrimaryBanner: Story = {
  args: { inverse: true },
  render: (args) => (
    <View className="flex-row gap-3 rounded-xl bg-primary p-6 dark:bg-primary-dark">
      {BRAND_MARK_SIZES.map((size) => (
        <BrandMark key={size} {...args} size={size} />
      ))}
    </View>
  ),
};

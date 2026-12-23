import type { Meta, StoryObj } from "@storybook/react-vite";
import { ItemTag, itemTagVariants } from "@toraline.tech/ui";

/**
 * A small label that says one thing about an item, for example its price, or
 * "Main" on a photo. Its right end is pointed, or straight with pointed={false}.
 */
const meta = {
  title: "Components/ItemTag",
  component: ItemTag,
  args: {
    children: "R$ 89",
  },
} satisfies Meta<typeof ItemTag>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** The three variants, with the pointed end and with the straight end. */
export const Variants: Story = {
  render: () => (
    <div className="grid gap-4">
      {[true, false].map((pointed) => (
        <div key={String(pointed)} className="flex flex-wrap gap-4">
          {itemTagVariants.map((variant) => (
            <ItemTag key={variant} variant={variant} pointed={pointed}>
              {variant}
            </ItemTag>
          ))}
        </div>
      ))}
    </div>
  ),
};

/** On a photo: the app places the label. Here it touches the left side, 8 pixels above the bottom. */
export const OnAPhoto: Story = {
  render: () => (
    <div className="relative h-52 w-40 overflow-hidden rounded-xl bg-primary-muted">
      <ItemTag className="absolute bottom-2 left-0">Main</ItemTag>
    </div>
  ),
};

/** A text that is longer than its place is cut with "...". The point stays. */
export const LongText: Story = {
  render: () => (
    <div className="w-40">
      <ItemTag variant="accent">Made only after the order</ItemTag>
    </div>
  ),
};

import type { Meta, StoryObj } from "@storybook/react-vite";
import { Bell, ShoppingCart } from "lucide-react";
import { expect, within } from "storybook/test";
import { IconWithCount, TabNav, iconWithCountBackgrounds } from "@toraline.tech/ui";
import type { IconWithCountBackground } from "@toraline.tech/ui";
import { Row } from "./shared/Row";
import { optionList } from "./shared/option-list";

/** The class of a box with each background. */
const boxClass: Record<IconWithCountBackground, string> = {
  surface: "bg-surface text-icon",
  page: "bg-page text-icon",
  inverse: "bg-inverse text-inverse",
};

/**
 * An icon with a number at its top right corner, for example the items in a
 * cart. It is decoration: a screen reader skips it, and the text of the link
 * next to it says the count. An item of BottomNav has it already, with the
 * prop "count". The prop "behind" is the color behind the icon: the ring
 * around the number has it.
 */
const meta = {
  title: "Components/IconWithCount",
  component: IconWithCount,
  args: {
    icon: ShoppingCart,
    count: 3,
  },
  argTypes: {
    icon: { control: false },
    behind: optionList(iconWithCountBackgrounds, "inline-radio"),
  },
  decorators: [
    (Story) => (
      <div className="rounded-xl border border-default bg-surface p-4 text-icon">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof IconWithCount>;

export default meta;

type Story = StoryObj<typeof meta>;

/** 3 items in the cart. */
export const Default: Story = {};

/** With 0, only the icon shows. A longer number grows to the left, over the icon: its right side stays in the same place. */
export const Counts: Story = {
  render: (args) => (
    <Row>
      {[0, 1, 12, 128].map((count) => (
        <IconWithCount {...args} key={count} count={count} />
      ))}
    </Row>
  ),
};

/** On a card or a bar ("surface"), on the page ("page") and on a dark pill ("inverse"). */
export const Behind: Story = {
  render: (args) => (
    <Row>
      {iconWithCountBackgrounds.map((behind) => (
        <span key={behind} className={`flex rounded-lg p-3 ${boxClass[behind]}`}>
          <IconWithCount {...args} behind={behind} />
        </span>
      ))}
    </Row>
  ),
};

/** Another icon: the number is at the same corner. */
export const AnotherIcon: Story = {
  args: { icon: Bell, count: 1 },
};

/** In a tab of TabNav, before the name. The count is in the text of the link, hidden on the screen. */
export const InATab: Story = {
  render: (args) => (
    <TabNav
      aria-label="Shop"
      currentPath="/plants"
      items={[
        { href: "/plants", label: "Plants" },
        {
          href: "/cart",
          label: (
            <span className="flex items-center gap-3">
              <IconWithCount {...args} />
              <span aria-hidden="true">Cart</span>
              <span className="sr-only">Cart, 3 items</span>
            </span>
          ),
        },
      ]}
    />
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole("link", { name: "Cart, 3 items" })).toBeVisible();
  },
};

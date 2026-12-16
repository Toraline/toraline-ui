import type { Meta, StoryObj } from "@storybook/react-vite";
import { Plus } from "lucide-react";
import { expect, fn, userEvent, within } from "storybook/test";
import { FloatingActionButton } from "@toraline.tech/ui";

/**
 * The round button for the main action of a main page, for example "+" to
 * add something. It is fixed at the bottom right of the window. In the
 * catalog each story puts it in a box with a "transform", so the fixed
 * button stays inside the box, as it stays inside the screen of a phone.
 */
const meta = {
  title: "Components/FloatingActionButton",
  component: FloatingActionButton,
  args: {
    icon: Plus,
    "aria-label": "Add an item",
    onClick: fn(),
  },
  argTypes: {
    icon: { control: false },
    linkComponent: { control: false },
  },
  decorators: [
    (Story) => (
      <div className="relative h-64 max-w-sm [transform:translateZ(0)] overflow-hidden rounded-lg border border-default bg-page">
        <p className="p-4 text-sm/5 text-secondary">The content of a page.</p>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof FloatingActionButton>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The button alone: 16 pixels from the right and from the bottom, above the safe area of a phone. */
export const Default: Story = {
  play: async ({ canvasElement, args }) => {
    const button = within(canvasElement).getByRole("button", { name: "Add an item" });
    await userEvent.click(button);
    await expect(args.onClick).toHaveBeenCalledTimes(1);
  },
};

/** Above BottomNav: 72 pixels from the bottom. The grey band stands for the bottom menu, 56 pixels high. */
export const AboveBottomNav: Story = {
  args: { aboveBottomNav: true },
  decorators: [
    (Story) => (
      <>
        <Story />
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-14 border-t border-default bg-surface" />
      </>
    ),
  ],
};

/** A link: with "href" the button goes to a page, for example the form of a new item. */
export const AsLink: Story = {
  args: { href: "#new-item", onClick: undefined },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole("link", { name: "Add an item" })).toBeVisible();
  },
};

/** The keyboard focus: the round focus ring of the library. */
export const Focused: Story = {
  play: async ({ canvasElement }) => {
    await userEvent.tab();
    await expect(within(canvasElement).getByRole("button", { name: "Add an item" })).toHaveFocus();
  },
};

/** The state "disabled": half of its opacity; it cannot get the focus and cannot be pressed. */
export const Disabled: Story = {
  args: { disabled: true },
};

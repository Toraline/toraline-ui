import type { Meta, StoryObj } from "@storybook/react-vite";
import { History, Plus } from "lucide-react";
import { expect, fn, userEvent, within } from "storybook/test";
import { ActionBar, Button } from "@toraline.tech/ui";

/**
 * A bar fixed at the bottom of an inside page, with one or two actions. In
 * the catalog each story puts it in a box with a "transform", so the fixed
 * bar stays inside the box, as it stays inside the screen of a phone.
 */
const meta = {
  title: "Components/ActionBar",
  component: ActionBar,
  args: {
    "aria-label": "Actions of the list",
    children: null,
  },
  argTypes: {
    children: { control: false },
  },
  decorators: [
    (Story) => (
      <div className="relative h-56 max-w-sm [transform:translateZ(0)] overflow-hidden rounded-lg border border-default bg-page">
        <p className="p-4 text-sm/5 text-secondary">The items of a list. The page scrolls behind the bar.</p>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ActionBar>;

export default meta;

type Story = StoryObj<typeof meta>;

const onAdd = fn();

/** One action: the button is as wide as the bar. */
export const OneAction: Story = {
  args: {
    children: (
      <Button icon={Plus} onClick={onAdd}>
        Add items
      </Button>
    ),
  },
  play: async ({ canvasElement }) => {
    const group = within(canvasElement).getByRole("group", { name: "Actions of the list" });
    await userEvent.click(within(group).getByRole("button", { name: "Add items" }));
    await expect(onAdd).toHaveBeenCalled();
  },
};

/** Two actions: side by side, the same width. */
export const TwoActions: Story = {
  args: {
    children: (
      <>
        <Button variant="secondary" icon={History}>
          History
        </Button>
        <Button icon={Plus}>Add items</Button>
      </>
    ),
  },
};

/** Tab moves the focus to the buttons, in their order. */
export const Focused: Story = {
  args: TwoActions.args,
  play: async ({ canvasElement }) => {
    const group = within(canvasElement).getByRole("group");
    await userEvent.tab();
    await expect(within(group).getByRole("button", { name: "History" })).toHaveFocus();
    await userEvent.tab();
    await expect(within(group).getByRole("button", { name: "Add items" })).toHaveFocus();
  },
};

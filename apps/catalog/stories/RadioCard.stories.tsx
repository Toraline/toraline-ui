import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { FieldGroup, RadioCard } from "@toraline.tech/ui";

/**
 * One option of a list where only one can be chosen, as a card with a title
 * and a short text. It is a real <input type="radio"> inside a <label>. The
 * cards of one list have the same "name" and are inside FieldGroup.
 */
const meta = {
  title: "Components/RadioCard",
  component: RadioCard,
  args: {
    name: "delivery",
    label: "Delivery",
    hint: "We send it to your address",
  },
  decorators: [
    (Story) => (
      <div className="max-w-sm">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof RadioCard>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Not selected. */
export const Default: Story = {};

/** Selected: a border of 2 pixels, another background and a thick circle. The texts stay in the same place. */
export const Selected: Story = {
  args: { defaultChecked: true },
};

/** Two options in a form. Press a card, or use the arrow keys, to change the choice. */
export const Group: Story = {
  render: (args) => (
    <FieldGroup legend="How do you want to get it?">
      <RadioCard {...args} value="ship" defaultChecked />
      <RadioCard {...args} value="pickup" label="Pick up" hint="You agree on the place with the shop" />
    </FieldGroup>
  ),
};

/** A longer list, for example the state of an order. */
export const LongList: Story = {
  render: (args) => (
    <FieldGroup legend="State of the order">
      <RadioCard {...args} name="state" value="new" label="New" hint="No contact yet" />
      <RadioCard {...args} name="state" value="contacted" label="Contacted" hint="The items leave the stock" defaultChecked />
      <RadioCard {...args} name="state" value="paid" label="Paid" hint="The payment arrived" />
      <RadioCard {...args} name="state" value="preparing" label="Preparing" hint="The order is being packed" />
      <RadioCard {...args} name="state" value="delivered" label="Delivered" hint="The order is closed" />
      <RadioCard {...args} name="state" value="canceled" label="Canceled" hint="The items go back to the stock" />
    </FieldGroup>
  ),
};

/** The keyboard: the story goes to the selected card with Tab and selects the next one with the arrow key. */
export const ChangedWithTheKeyboard: Story = {
  render: Group.render,
  play: async ({ canvasElement }) => {
    await userEvent.tab();
    await userEvent.keyboard("{ArrowDown}");
    const pickUp = within(canvasElement).getByRole("radio", { name: "Pick up" });
    await expect(pickUp).toBeChecked();
    await expect(pickUp).toHaveFocus();
  },
};

/** The state "disabled", not selected and selected: half of the opacity. A press changes nothing. */
export const Disabled: Story = {
  render: (args) => (
    <div className="grid gap-2">
      <RadioCard {...args} name="disabled" disabled label="Disabled, not selected" />
      <RadioCard {...args} name="disabled" disabled defaultChecked label="Disabled, selected" />
    </div>
  ),
};

/** Only a title, with no short text. */
export const WithoutHint: Story = {
  args: { hint: undefined },
};

/** At 320 pixels wide, long texts go to the next line. The circle stays next to the first line. */
export const LongTexts: Story = {
  args: {
    defaultChecked: true,
    label: "Delivery to the address of the contract, on a day chosen by you",
    hint: "The shop calls you to agree on the price of the delivery and the hour. Order AB-2026-12-22-000000000000000000000123.",
  },
  decorators: [
    (Story) => (
      <div className="max-w-72">
        <Story />
      </div>
    ),
  ],
};

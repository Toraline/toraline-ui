import type { Meta, StoryObj } from "@storybook/react-vite";
import { FieldGroup, RadioCard } from "@toraline.tech/ui";

const deliveryOptions = (
  <>
    <RadioCard name="delivery" value="ship" label="Delivery" hint="We send it to your address" />
    <RadioCard name="delivery" value="pickup" label="Pick up" hint="You agree on the place with the shop" />
  </>
);

/**
 * A group of options that answer one question: its name, the options, and
 * under them a hint or an error message. It is a <fieldset> with a <legend>.
 * For one control, see Field.
 *
 * The stories are on a card (the background "surface"), as the ones of Field:
 * the hint has the same color.
 */
const meta = {
  title: "Components/FieldGroup",
  component: FieldGroup,
  args: {
    legend: "How do you want to get it?",
    children: deliveryOptions,
  },
  decorators: [
    (Story) => (
      <div className="max-w-sm rounded-xl border border-default bg-surface p-4">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof FieldGroup>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The name of the group and its options. */
export const Default: Story = {};

/** A short help text under the options. */
export const WithHint: Story = {
  args: { hint: "You can change it until the order is sent." },
};

/** The error message, in the place of the hint. */
export const WithError: Story = {
  args: { hint: "You can change it until the order is sent.", error: "Choose how you want to get it." },
};

/** The name is only for a screen reader, because a title already shows it. */
export const HiddenLegend: Story = {
  args: { hideLegend: true },
};

/** "disabled" disables every option. */
export const Disabled: Story = {
  args: { disabled: true },
};

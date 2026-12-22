import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { ChoiceChip, FieldGroup } from "@toraline.tech/ui";

const kinds = ["Plants", "Flowers", "Bouquets", "Vases", "Soil", "Decoration", "Care"];

/**
 * One option of a short list, as a chip, for example an option that filters a
 * list. It is a real <input>: type="radio" when only one can be chosen,
 * type="checkbox" when any number can. The chips are inside FieldGroup.
 */
const meta = {
  title: "Components/ChoiceChip",
  component: ChoiceChip,
  args: {
    type: "checkbox",
    label: "Flowers",
  },
} satisfies Meta<typeof ChoiceChip>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Not chosen. */
export const Default: Story = {};

/** Chosen: the colors of the main action. */
export const Selected: Story = {
  args: { defaultChecked: true },
};

/** type="checkbox": any number of chips can be chosen. They go to the next line. */
export const AnyNumber: Story = {
  render: () => (
    <div className="max-w-sm">
      <FieldGroup legend="Kind" layout="wrap">
        {kinds.map((kind) => (
          <ChoiceChip key={kind} type="checkbox" name="kind" value={kind} label={kind} defaultChecked={kind === "Plants" || kind === "Vases"} />
        ))}
      </FieldGroup>
    </div>
  ),
};

/** type="radio": only one chip can be chosen. */
export const OnlyOne: Story = {
  render: () => (
    <div className="max-w-sm">
      <FieldGroup legend="Items in stock" layout="wrap">
        <ChoiceChip type="radio" name="stock" value="all" label="All" />
        <ChoiceChip type="radio" name="stock" value="in" label="In stock" defaultChecked />
        <ChoiceChip type="radio" name="stock" value="out" label="Out of stock" />
      </FieldGroup>
    </div>
  ),
};

/** layout="scroll": one row that scrolls sideways, for example under a search field. The page does not move. */
export const OneRowThatScrolls: Story = {
  render: () => (
    <div className="max-w-72">
      <FieldGroup legend="Kind" hideLegend layout="scroll">
        {["All", ...kinds].map((kind) => (
          <ChoiceChip key={kind} type="radio" name="kind" value={kind} label={kind} defaultChecked={kind === "All"} />
        ))}
      </FieldGroup>
    </div>
  ),
};

/** The row opens at the option already chosen, here the last one. */
export const OneRowOpensAtTheChosen: Story = {
  render: () => (
    <div className="max-w-72">
      <FieldGroup legend="Kind" hideLegend layout="scroll">
        {["All", ...kinds].map((kind) => (
          <ChoiceChip key={kind} type="radio" name="kind" value={kind} label={kind} defaultChecked={kind === "Care"} />
        ))}
      </FieldGroup>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const row = canvasElement.querySelector('[data-slot="options"]');
    await expect(row?.scrollLeft).toBeGreaterThan(0);
  },
};

/** The keyboard: the story goes to the chosen chip with Tab and chooses the next one with the arrow key. */
export const ChangedWithTheKeyboard: Story = {
  render: OnlyOne.render,
  play: async ({ canvasElement }) => {
    await userEvent.tab();
    await userEvent.keyboard("{ArrowRight}");
    await expect(within(canvasElement).getByRole("radio", { name: "Out of stock" })).toBeChecked();
  },
};

/** The state "disabled", not chosen and chosen. */
export const Disabled: Story = {
  render: () => (
    <div className="flex gap-2">
      <ChoiceChip type="checkbox" label="Not chosen" disabled />
      <ChoiceChip type="checkbox" label="Chosen" disabled defaultChecked />
    </div>
  ),
};

/** A text that is longer than the screen is cut with "...". */
export const LongText: Story = {
  render: () => (
    <div className="max-w-72">
      <FieldGroup legend="Kind" layout="wrap">
        <ChoiceChip type="checkbox" label="Plants that live inside the house and need little light" />
        <ChoiceChip type="checkbox" label="Flowers" defaultChecked />
      </FieldGroup>
    </div>
  ),
};

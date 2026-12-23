import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { ProgressBar, progressTones } from "@toraline.tech/ui";
import { optionList } from "./shared/option-list";

/**
 * A progress bar: how much of a whole is done, as a filled part of a line,
 * with its label and its value above. A screen reader says the label and the
 * value. The story "Tones" reads the list progressTones of the library.
 */
const meta = {
  title: "Components/ProgressBar",
  component: ProgressBar,
  args: {
    label: "Hours of the month",
    value: 30,
    max: 40,
  },
  argTypes: {
    tone: optionList(progressTones, "inline-radio"),
  },
  decorators: [
    (Story) => (
      <div className="max-w-sm rounded-xl border border-default bg-surface p-4">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ProgressBar>;

export default meta;

type Story = StoryObj<typeof meta>;

/** 30 of 40 in the tone "brand": the bar shows 75%. The story checks what a screen reader gets. */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const bar = within(canvasElement).getByRole("progressbar", { name: "Hours of the month" });
    await expect(bar).toHaveAttribute("aria-valuenow", "30");
    await expect(bar).toHaveAttribute("aria-valuemax", "40");
    await expect(bar).toHaveAttribute("aria-valuetext", "75%");
  },
};

/** Every tone. */
export const Tones: Story = {
  render: (args) => (
    <div className="grid gap-4">
      {progressTones.map((tone) => (
        <ProgressBar {...args} key={tone} tone={tone} label={`Hours of the month, ${tone}`} />
      ))}
    </div>
  ),
};

/** The prop "valueText": the app writes the value in its own words. A screen reader reads the same text. */
export const WithValueText: Story = {
  args: { valueText: "30 of 40 h" },
};

/** The prop "hideLabel": only the bar. A screen reader still says the label and the value. */
export const WithoutLabel: Story = {
  args: { hideLabel: true },
  play: async ({ canvasElement }) => {
    const bar = within(canvasElement).getByRole("progressbar", { name: "Hours of the month" });
    await expect(bar).toHaveAttribute("aria-valuetext", "75%");
  },
};

/** Empty and full: 0 and the value of "max". A value outside is shown as 0% or as 100%. */
export const EmptyAndFull: Story = {
  render: (args) => (
    <div className="grid gap-4">
      <ProgressBar {...args} label="Nothing done" value={0} />
      <ProgressBar {...args} label="All done" value={40} tone="success" />
      <ProgressBar {...args} label="More than the goal" value={52} tone="warning" />
    </div>
  ),
};

/** A long label and a long value in a narrow place: the label goes to the next line. */
export const LongContent: Story = {
  args: {
    label: "Hours of the month that the contract of the client covers",
    valueText: "30 of 40 hours",
  },
  decorators: [
    (Story) => (
      <div className="max-w-48">
        <Story />
      </div>
    ),
  ],
};

/** The prop "segmented": one part for each unit. 4 of 5 places are taken, and the text shows the two numbers. */
export const Segmented: Story = {
  args: { segmented: true, label: "Places", value: 4, max: 5 },
  play: async ({ canvasElement }) => {
    const bar = within(canvasElement).getByRole("progressbar", { name: "Places" });
    await expect(bar).toHaveAttribute("aria-valuetext", "4/5");
    await expect(bar.children).toHaveLength(5);
  },
};

/** Empty, full, and more than there is place for: every part is filled, and the text shows the real number. */
export const SegmentedEmptyAndFull: Story = {
  args: { segmented: true },
  render: (args) => (
    <div className="grid gap-4">
      <ProgressBar {...args} label="No place taken" value={0} max={5} />
      <ProgressBar {...args} label="Every place taken" value={5} max={5} />
      <ProgressBar {...args} label="More than the places" value={6} max={5} tone="danger" />
    </div>
  ),
};

/** From 1 to 100 units in 240 pixels: from 13 units the parts are 2 pixels apart, and from 31 the bar is one line. */
export const SegmentedManyUnits: Story = {
  args: { segmented: true },
  render: (args) => (
    <div className="grid w-60 gap-4">
      {[1, 5, 12, 13, 30, 31, 100].map((max) => (
        <ProgressBar {...args} key={max} label={`${max} places`} value={Math.ceil(max * 0.6)} max={max} />
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    for (const bar of within(canvasElement).getAllByRole("progressbar")) {
      await expect(bar.scrollWidth).toBeLessThanOrEqual(bar.clientWidth);
      for (const part of bar.querySelectorAll('[data-slot="part"]')) {
        await expect(part.getBoundingClientRect().width).toBeGreaterThan(4);
      }
    }
  },
};

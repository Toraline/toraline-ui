import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { Steps } from "@toraline.tech/ui";

/**
 * The steps of a task that has a few pages: the ones before, the open one and
 * the next ones. It is only to read: the app has its own buttons to go back
 * and forward.
 */
const meta = {
  title: "Components/Steps",
  component: Steps,
  args: {
    labels: ["Cart", "Address", "Payment", "Review"],
    currentStep: 2,
    "aria-label": "Steps of the order",
  },
} satisfies Meta<typeof Steps>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The second of four steps is open. */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const steps = within(canvasElement).getAllByRole("listitem");
    await expect(steps.map((step) => step.getAttribute("aria-current"))).toEqual([null, "step", null, null]);
    const widths = steps.map((step) => Math.round(step.getBoundingClientRect().width));
    await expect(Math.max(...widths) - Math.min(...widths)).toBeLessThanOrEqual(1);
  },
};

/** Every step as the open one, then all done: "currentStep" is one more than the last step. */
export const EveryStep: Story = {
  render: (args) => (
    <div className="grid gap-6">
      {[1, 2, 3, 4, 5].map((step) => (
        <Steps {...args} key={step} currentStep={step} aria-label={`Steps of the order, ${step}`} />
      ))}
    </div>
  ),
};

/** Two steps, the fewest that make sense. */
export const TwoSteps: Story = {
  args: { labels: ["Your data", "Confirmation"], currentStep: 1 },
};

/** A phone 320 pixels wide, with 24 pixels at each side. The long word makes its column wider, and nothing is cut. */
export const SmallScreen: Story = {
  args: { labels: ["Pot", "Plants", "Soil", "Decoration"], currentStep: 4 },
  decorators: [
    (Story) => (
      <div className="w-68" data-testid="screen">
        <Story />
      </div>
    ),
  ],
  play: async ({ canvasElement }) => {
    const screen = within(canvasElement).getByTestId("screen");
    await expect(screen.scrollWidth).toBeLessThanOrEqual(screen.clientWidth);
    for (const step of within(screen).getAllByRole("listitem")) {
      await expect(step.scrollWidth).toBeLessThanOrEqual(step.clientWidth + 1);
      await expect(step.getBoundingClientRect().height).toBe(32);
    }
  },
};

/** A name of more than one word goes to the next line. The lines stay at the same height. */
export const LongNames: Story = {
  args: { labels: ["Choose the products", "Delivery address", "Payment"], currentStep: 2 },
  decorators: [
    (Story) => (
      <div className="w-68">
        <Story />
      </div>
    ),
  ],
};

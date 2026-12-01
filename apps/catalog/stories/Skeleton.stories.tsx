import type { Meta, StoryObj } from "@storybook/react-vite";
import { Panel, Skeleton, SkeletonGroup, SkeletonValue } from "@toraline.tech/ui";

/**
 * The gray shapes shown while content loads. Skeleton is one shape, sized by
 * classes. SkeletonValue is a shape inside a line of text, with a word for a
 * screen reader. SkeletonGroup holds the shapes of one part of a page and says
 * once, to a screen reader, what is loading. The shapes pulse slowly; with the
 * system setting "reduce motion" they stay still.
 */
const meta = {
  title: "Components/Skeleton",
  component: Skeleton,
  args: { className: "h-4 w-48" },
  argTypes: {
    className: { control: "text" },
  },
  decorators: [
    (Story) => (
      <div className="max-w-md">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Skeleton>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Skeleton: one line of text that is loading. The size comes from "className". */
export const Default: Story = {};

/** Skeleton, other shapes: a short line, a block and a circle, each from its classes. */
export const Shapes: Story = {
  render: () => (
    <div className="flex flex-col gap-3">
      <Skeleton className="h-3 w-24" />
      <Skeleton className="h-24 w-full" />
      <Skeleton className="size-10 rounded-full" />
    </div>
  ),
};

/** SkeletonValue, default: one short value ("h-4 w-24") in a line of text, with the word "Loading" for a screen reader. */
export const Value: Story = {
  render: () => (
    <p className="text-sm text-body">
      Checks: <SkeletonValue />
    </p>
  ),
};

/** SkeletonValue with the app's label and size: the label of the field stays, and only its value is gray. */
export const ValueWithLabelAndSize: Story = {
  render: () => (
    <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm text-body">
      <dt className="text-secondary">Review</dt>
      <dd>Approved</dd>
      <dt className="text-secondary">Checks</dt>
      <dd>
        <SkeletonValue label="reading the checks" className="h-5 w-40" />
      </dd>
    </dl>
  ),
};

/** SkeletonGroup: the shapes of one part of a page, and one sentence that a screen reader says once. */
export const Group: Story = {
  render: () => (
    <SkeletonGroup label="Loading the tasks." className="flex flex-col gap-3">
      <Skeleton className="h-3 w-32" />
      <Skeleton className="h-5 w-64 max-w-full" />
      <div className="flex gap-2">
        <Skeleton className="h-6 w-24 rounded-full" />
        <Skeleton className="h-6 w-28 rounded-full" />
      </div>
      <Skeleton className="h-4 w-56 max-w-full" />
    </SkeletonGroup>
  ),
};

/** SkeletonGroup, a list: three rows with an icon and two lines each, as the list of repositories of the portfolio. */
export const GroupList: Story = {
  render: () => (
    <SkeletonGroup label="Loading the repositories." className="flex flex-col gap-2">
      {[1, 2, 3].map((row) => (
        <div key={row} className="flex items-center gap-3">
          <Skeleton className="size-5" />
          <div className="flex flex-1 flex-col gap-1.5">
            <Skeleton className="h-4 w-64 max-w-full" />
            <Skeleton className="h-3 w-40 max-w-full" />
          </div>
        </div>
      ))}
    </SkeletonGroup>
  ),
};

/** A composed card: the skeleton of a Panel with a title, two lines of text and a button, in a SkeletonGroup. */
export const Card: Story = {
  render: () => (
    <SkeletonGroup label="Loading the contract.">
      <Panel>
        <Skeleton className="h-7 w-40" />
        <div className="flex flex-col gap-2">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-3/4" />
        </div>
        <Skeleton className="h-8 w-24" />
      </Panel>
    </SkeletonGroup>
  ),
};

/** Only part of a card loads: the saved values stay, and the one value that is still being read is gray. */
export const CardWithOneMissingValue: Story = {
  render: () => (
    <Panel title="Add the page of the settings">
      <p className="text-sm text-body">Review: approved</p>
      <p className="text-sm text-body">
        Checks: <SkeletonValue label="loading" />
      </p>
    </Panel>
  ),
};

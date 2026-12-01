import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button, StateMessage, stateMessageKinds } from "@toraline.tech/ui";

/**
 * One line that says the state of a list or a page: loading, empty or failed,
 * in a bordered box, with an optional control under the text. The text comes
 * from the app. "loading" and "empty" have role="status"; "error" has
 * role="alert". For the large form with an icon and a title, see EmptyState.
 */
const meta = {
  title: "Components/StateMessage",
  component: StateMessage,
  args: {
    kind: "loading",
    children: "Loading the todos.",
  },
  argTypes: {
    kind: { control: "inline-radio", options: stateMessageKinds },
    // Elements cannot be edited in the panel "Controls".
    action: { control: false },
    children: { control: false },
  },
  decorators: [
    (Story) => (
      <div className="max-w-xl">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof StateMessage>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The kind "loading": the answer is not there yet. A screen reader reads the text when it has time. */
export const Loading: Story = {};

/** The kind "loading" with a control under the text, for example a button that cancels the request. */
export const LoadingWithAction: Story = {
  args: {
    action: (
      <Button variant="secondary" size="sm">
        Cancel
      </Button>
    ),
  },
};

/** The kind "empty": the answer has no rows. The same quiet colors as "loading". */
export const Empty: Story = {
  args: { kind: "empty", children: "You have no todo yet." },
};

/** The kind "empty" with a control under the text: the next step. */
export const EmptyWithAction: Story = {
  args: {
    kind: "empty",
    children: "You have no todo yet.",
    action: <Button size="sm">New todo</Button>,
  },
};

/** The kind "error": the request failed. The error colors, and a screen reader reads the text at once. */
export const Error: Story = {
  args: { kind: "error", children: "The todos could not be loaded." },
};

/** The kind "error" with a control under the text: a button that sends the request again. */
export const ErrorWithAction: Story = {
  args: {
    kind: "error",
    children: "The todos could not be loaded.",
    action: (
      <Button variant="secondary" size="sm">
        Try again
      </Button>
    ),
  },
};

/** A long text in a narrow place: the text goes to the next line, and the action stays under it. */
export const LongText: Story = {
  args: {
    kind: "error",
    children:
      "The todos could not be loaded. The server did not answer in 30 seconds. Check the connection and send the request again.",
    action: (
      <Button variant="secondary" size="sm">
        Try again
      </Button>
    ),
  },
  decorators: [
    (Story) => (
      <div className="max-w-xs">
        <Story />
      </div>
    ),
  ],
};

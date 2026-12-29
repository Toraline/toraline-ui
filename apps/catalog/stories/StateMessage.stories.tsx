import { useRef, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import { Button, StateMessage, stateMessageKinds } from "@toraline.tech/ui";

/**
 * A message in a bordered box, with an optional control under the text. It says
 * the state of a list or a page (loading, empty or failed), or what is wrong
 * with one thing, why, and how to fix it. The text comes from the app.
 * "loading", "empty" and "warning" have role="status"; "error" has
 * role="alert"; with announce={false} there is no role. For the large form with
 * an icon and a title, see EmptyState.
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

/**
 * With a title: what is wrong, why, how to fix it, and the button that starts
 * the fix. An "error" stops the person until it is fixed. A "warning" does not.
 */
export const WithTitleAndFix: Story = {
  render: () => (
    <div className="grid gap-4">
      <StateMessage
        kind="error"
        title="Your ID has expired"
        fix="Upload a current passport or driver's license."
        action={<Button size="sm">Upload a new ID</Button>}
      >
        It expired on March 12, 2026.
      </StateMessage>
      <StateMessage
        kind="warning"
        title="Your ID expires soon"
        fix="You can go on. Upload the new one when you have it."
        action={
          <Button variant="secondary" size="sm">
            Upload a new ID
          </Button>
        }
      >
        It expires on January 20, 2027.
      </StateMessage>
    </div>
  ),
};

/**
 * With "onClose" the message has a button with a cross. The story closes the
 * first message. The app hides it, and moves the keyboard focus to the button
 * that shows it again.
 */
export const CanBeClosed: Story = {
  render: function CanBeClosed() {
    const [isOpen, setIsOpen] = useState(true);
    const showRef = useRef<HTMLButtonElement>(null);
    return (
      <div className="grid gap-4">
        {isOpen ? (
          <StateMessage
            kind="error"
            title="Your ID has expired"
            fix="Upload a current passport or driver's license."
            closeLabel="Close: your ID has expired"
            onClose={() => {
              setIsOpen(false);
              showRef.current?.focus();
            }}
          >
            It expired on March 12, 2026.
          </StateMessage>
        ) : null}
        <StateMessage kind="warning" onClose={() => {}} closeLabel="Close: your ID expires soon">
          Your ID expires soon.
        </StateMessage>
        <Button
          ref={showRef}
          variant="secondary"
          size="sm"
          className="justify-self-start"
          onClick={() => setIsOpen(true)}
        >
          Show the first message again
        </Button>
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Close: your ID has expired" }));
    await expect(canvas.queryByText("Your ID has expired")).toBeNull();
    const show = canvas.getByRole("button", { name: "Show the first message again" });
    await expect(show).toHaveFocus();
    await userEvent.click(show);
    await expect(canvas.getByText("Your ID has expired")).toBeVisible();
  },
};

/** On a phone 320 pixels wide, a long text and a long word go to the next line. */
export const SmallScreen: Story = {
  args: {
    kind: "error",
    title: "The file scan_of_my_passport_first_and_second_page_final_version.pdf cannot be read",
    children: "The names and the dates are not clear enough to be compared with your registration.",
    fix: "Scan the page again with more light, or take a photo with the whole page inside the picture.",
    action: <Button size="sm">Upload a new ID</Button>,
    onClose: fn(),
  },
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
  },
};

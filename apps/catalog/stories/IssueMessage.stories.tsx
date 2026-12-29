import { useRef, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import { Button, IssueMessage, issueMessageVariants } from "@toraline.tech/ui";

/**
 * What is wrong with one thing, why, and how to fix it, for example a document
 * that was sent back. It has no role: give role="alert" when it shows after
 * something the person just did. For a list or a page that failed to load, see
 * StateMessage.
 */
const meta = {
  title: "Components/IssueMessage",
  component: IssueMessage,
  args: {
    title: "Your ID has expired",
    reason: "It expired on March 12, 2026.",
    fix: "Upload a current passport or driver's license.",
    action: <Button size="sm">Upload a new ID</Button>,
  },
  argTypes: {
    variant: { control: "inline-radio", options: issueMessageVariants },
    // Elements cannot be edited in the panel "Controls".
    action: { control: false },
  },
  decorators: [
    (Story) => (
      <div className="max-w-xl">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof IssueMessage>;

export default meta;

type Story = StoryObj<typeof meta>;

/** What is wrong, why, how to fix it, and the button that starts the fix. */
export const Default: Story = {};

/** "error" stops the person until it is fixed. "warning" does not. */
export const Variants: Story = {
  render: () => (
    <div className="grid gap-4">
      <IssueMessage
        variant="error"
        title="Page 3 of the agreement is missing"
        reason="The file has 4 of its 5 pages."
        fix="Upload the whole agreement in one file."
        action={<Button size="sm">Upload the agreement</Button>}
      />
      <IssueMessage
        variant="warning"
        title="Your ID expires soon"
        reason="It expires on January 20, 2027."
        fix="You can go on. Upload the new one when you have it."
        action={
          <Button variant="secondary" size="sm">
            Upload a new ID
          </Button>
        }
      />
    </div>
  ),
};

/**
 * With "onClose" the message has a button with a cross. The story closes the
 * first message. The app hides it, and moves the keyboard focus to the button
 * that shows it again.
 */
export const CanBeClosed: Story = {
  render: function CanBeClosed(args) {
    const [isOpen, setIsOpen] = useState(true);
    const showRef = useRef<HTMLButtonElement>(null);
    return (
      <div className="grid gap-4">
        {isOpen ? (
          <IssueMessage
            {...args}
            closeLabel="Close: your ID has expired"
            onClose={() => {
              setIsOpen(false);
              showRef.current?.focus();
            }}
          />
        ) : null}
        <IssueMessage
          variant="warning"
          title="Your ID expires soon"
          fix="You can go on. Upload the new one when you have it."
          onClose={() => {}}
          closeLabel="Close: your ID expires soon"
        />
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

/** The fewest parts: what is wrong and how to fix it. */
export const OnlyTheFix: Story = {
  args: { reason: undefined, action: undefined, title: "The photo is not clear", fix: "Take it again in a place with more light." },
};

/** On a phone 320 pixels wide, a long text and a long word go to the next line. */
export const SmallScreen: Story = {
  args: {
    title: "The file scan_of_my_passport_first_and_second_page_final_version.pdf cannot be read",
    reason: "The names and the dates are not clear enough to be compared with your registration.",
    fix: "Scan the page again with more light, or take a photo with the whole page inside the picture.",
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

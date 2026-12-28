import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import { Button, Field, FileUpload } from "@toraline.tech/ui";

const hint = "PDF, JPG or PNG, up to 10 MB.";

/**
 * A form control that takes one file: the person chooses it or drops it on the
 * area. It goes inside Field, which has the label, the hint and the error
 * message. The app checks the file, sends it, and gives the state back.
 */
const meta = {
  title: "Components/FileUpload",
  component: FileUpload,
  args: { accept: ".pdf,image/jpeg,image/png", onFileSelect: fn() },
  // Elements cannot be edited in the panel "Controls".
  argTypes: { actions: { control: false } },
  decorators: [
    // The hint of Field is made for the background of a card.
    (Story) => (
      <div className="w-fit max-w-full rounded-xl bg-surface p-4">
        <Story />
      </div>
    ),
  ],
  render: (args) => (
    <Field label="Photo ID" hint={hint} className="w-md max-w-full">
      <FileUpload {...args} />
    </Field>
  ),
} satisfies Meta<typeof FileUpload>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Empty: no file yet. */
export const Default: Story = {};

/** The app knows how much was sent: a progress bar. A press does nothing. */
export const Uploading: Story = { args: { fileName: "passport.pdf", loading: true, progress: 40 } };

/** The app does not know how much was sent: a turning circle. */
export const UploadingWithoutProgress: Story = { args: { fileName: "passport.pdf", loading: true } };

/** The file was sent. A press chooses another one. */
export const Done: Story = { args: { fileName: "passport.pdf", fileMeta: "2.4 MB" } };

/** The file was not sent. The message is the "error" of Field, and the button is in "actions". */
export const Failed: Story = {
  args: {
    fileName: "passport.pdf",
    fileMeta: "2.4 MB",
    actions: (
      <Button variant="secondary" size="sm">
        Try again
      </Button>
    ),
  },
  render: (args) => (
    <Field
      label="Photo ID"
      hint={hint}
      error="The file was not sent. Check your connection and try again."
      className="w-md max-w-full"
    >
      <FileUpload {...args} />
    </Field>
  ),
};

/** For example while another document must be sent first. */
export const Disabled: Story = { args: { disabled: true } };

/** The state with the keyboard focus: the focus ring is around the area. */
export const Focused: Story = {
  play: async ({ canvasElement }) => {
    await userEvent.tab();
    await expect(within(canvasElement).getByLabelText("Photo ID")).toHaveFocus();
  },
};

/** On a phone 320 pixels wide, a long file name goes to the next line. */
export const SmallScreen: Story = {
  args: { fileName: "scan_of_my_passport_first_and_second_page_final_version_2026.pdf", fileMeta: "2.4 MB" },
  render: (args) => (
    <div className="w-64" data-testid="screen">
      <Field label="Photo ID" hint={hint}>
        <FileUpload {...args} />
      </Field>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const screen = within(canvasElement).getByTestId("screen");
    await expect(screen.scrollWidth).toBeLessThanOrEqual(screen.clientWidth);
  },
};

/** The story chooses a file that is too large, then a good one. The app checks the size and gives the message to Field. */
export const ChooseAFile: Story = {
  render: function ChooseAFile(args) {
    const [file, setFile] = useState<File>();
    const [error, setError] = useState<string>();
    return (
      <Field label="Photo ID" hint="Up to 1 KB, for this example." error={error} className="w-md max-w-full">
        <FileUpload
          {...args}
          fileName={file?.name}
          fileMeta={file ? `${file.size} bytes` : undefined}
          onFileSelect={(chosen) => {
            const isTooLarge = chosen.size > 1024;
            setError(isTooLarge ? `${chosen.name} is larger than 1 KB. Choose a smaller file.` : undefined);
            setFile(isTooLarge ? undefined : chosen);
          }}
        />
      </Field>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByLabelText("Photo ID");
    await userEvent.upload(input, new File(["a".repeat(2000)], "large.pdf", { type: "application/pdf" }));
    await expect(canvas.getByText("large.pdf is larger than 1 KB. Choose a smaller file.")).toBeVisible();
    await expect(input).toHaveAttribute("aria-invalid", "true");
    await userEvent.upload(input, new File(["passport"], "passport.pdf", { type: "application/pdf" }));
    await expect(canvas.getByText("passport.pdf")).toBeVisible();
    await expect(input).not.toHaveAttribute("aria-invalid");
  },
};

import { useEffect, useState } from "react";
import type { ComponentProps } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import { Button, Field, FileUpload } from "@toraline.tech/ui";

const hint = "PDF, JPG or PNG, up to 10 MB.";
const maxBytes = 10 * 1024 * 1024;

const sizeText = (bytes: number) =>
  bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`;

/**
 * What an app does: it keeps the file it gets from "onFileSelect" and gives its
 * name back. Without that the area stays as it is. A new file replaces the
 * state the story starts with.
 */
function PhotoIdField({ error, ...args }: ComponentProps<typeof FileUpload> & { error?: string }) {
  const [file, setFile] = useState<File>();
  const current = file ? { fileName: file.name, fileMeta: sizeText(file.size), actions: undefined } : {};
  return (
    <Field label="Photo ID" hint={hint} error={file ? undefined : error} className="w-md max-w-full">
      <FileUpload
        {...args}
        {...current}
        onFileSelect={(chosen) => {
          setFile(chosen);
          args.onFileSelect(chosen);
        }}
      />
    </Field>
  );
}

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
  render: (args) => <PhotoIdField {...args} />,
} satisfies Meta<typeof FileUpload>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Empty: no file yet. Choose one, or drop it on the area: its name and size show. */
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
    <PhotoIdField {...args} error="The file was not sent. Check your connection and try again." />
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

/** The story chooses a file, and the area shows its name and its size. */
export const ShowsTheChosenFile: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.upload(
      canvas.getByLabelText("Photo ID"),
      new File(["a".repeat(2048)], "passport.pdf", { type: "application/pdf" }),
    );
    await expect(args.onFileSelect).toHaveBeenCalledTimes(1);
    await expect(canvas.getByText("passport.pdf")).toBeVisible();
    await expect(canvas.getByText("2 KB")).toBeVisible();
  },
};

/**
 * The whole path: the app checks the size, sends the file, and shows how much
 * was sent. Nothing is sent here: a timer moves the progress. The story chooses
 * a file that is too large, then a good one.
 */
export const ChooseAFile: Story = {
  render: function ChooseAFile(args) {
    const [file, setFile] = useState<File>();
    const [progress, setProgress] = useState(0);
    const [error, setError] = useState<string>();
    const isSending = file !== undefined && progress < 100;

    useEffect(() => {
      if (!isSending) {
        return;
      }
      const timer = setInterval(() => setProgress((sent) => sent + 10), 150);
      return () => clearInterval(timer);
    }, [isSending]);

    return (
      <Field label="Photo ID" hint={hint} error={error} className="w-md max-w-full">
        <FileUpload
          {...args}
          fileName={file?.name}
          fileMeta={file ? sizeText(file.size) : undefined}
          loading={isSending}
          progress={progress}
          onFileSelect={(chosen) => {
            const isTooLarge = chosen.size > maxBytes;
            setError(isTooLarge ? `${chosen.name} is larger than 10 MB. Choose a smaller file.` : undefined);
            setFile(isTooLarge ? undefined : chosen);
            setProgress(0);
          }}
        />
      </Field>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByLabelText("Photo ID");
    const large = new File([new Uint8Array(maxBytes + 1)], "large.pdf", { type: "application/pdf" });
    await userEvent.upload(input, large);
    await expect(canvas.getByText("large.pdf is larger than 10 MB. Choose a smaller file.")).toBeVisible();
    await expect(input).toHaveAttribute("aria-invalid", "true");
    await userEvent.upload(input, new File(["passport"], "passport.pdf", { type: "application/pdf" }));
    await expect(canvas.getByRole("progressbar")).toBeVisible();
    await expect(input).not.toHaveAttribute("aria-invalid");
    await expect(await canvas.findByText("Choose another file", undefined, { timeout: 5000 })).toBeVisible();
    await expect(canvas.getByText("passport.pdf")).toBeVisible();
  },
};

/**
 * In a native form with "required", the browser stops "Send" while there is no
 * file. The story presses "Send" with no file, with a file, and after the file
 * is removed.
 */
export const RequiredInAForm: Story = {
  render: function RequiredInAForm(args) {
    const [file, setFile] = useState<File>();
    const [timesSent, setTimesSent] = useState(0);
    return (
      <form
        className="grid w-md max-w-full gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          setTimesSent((times) => times + 1);
        }}
      >
        <Field label="Photo ID" hint={hint}>
          <FileUpload
            {...args}
            required
            fileName={file?.name}
            fileMeta={file ? sizeText(file.size) : undefined}
            onFileSelect={setFile}
            actions={
              file ? (
                <Button variant="secondary" size="sm" onClick={() => setFile(undefined)}>
                  Remove the file
                </Button>
              ) : null
            }
          />
        </Field>
        <Button type="submit" className="justify-self-start">
          Send
        </Button>
        <p className="text-sm text-secondary">Times sent: {timesSent}</p>
      </form>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByLabelText("Photo ID");
    const send = canvas.getByRole("button", { name: "Send" });

    await userEvent.click(send);
    await expect(canvas.getByText("Times sent: 0")).toBeVisible();
    await expect(input).toBeInvalid();

    await userEvent.upload(input, new File(["passport"], "passport.pdf", { type: "application/pdf" }));
    await userEvent.click(send);
    await expect(canvas.getByText("Times sent: 1")).toBeVisible();

    await userEvent.click(canvas.getByRole("button", { name: "Remove the file" }));
    await userEvent.click(send);
    await expect(canvas.getByText("Times sent: 1")).toBeVisible();
    await expect(input).toBeRequired();
  },
};

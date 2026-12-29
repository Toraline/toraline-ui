import { useEffect, useRef, useState } from "react";
import type { ComponentProps, ReactNode } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Briefcase, FileSignature, FileText, IdCard, Landmark } from "lucide-react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { Button, DocumentRow, StateMessage, StatusBadge } from "@toraline.tech/ui";
import type { DocumentRowOrientation } from "@toraline.tech/ui";

type DocumentRowProps = ComponentProps<typeof DocumentRow>;

/** The places a DocumentRow is shown in an app: a <ul> in a card with one row for each document, or a grid of cards. */
const listClass: Record<DocumentRowOrientation, string> = {
  horizontal: "max-w-3xl overflow-hidden rounded-xl bg-surface shadow-card",
  vertical: "grid gap-4 sm:grid-cols-2 lg:grid-cols-3",
};
const itemClass: Record<DocumentRowOrientation, string> = {
  horizontal: "border-b border-subtle last:border-b-0",
  vertical: "",
};

function DocumentList({ orientation = "horizontal", children }: { orientation?: DocumentRowOrientation; children: ReactNode }) {
  return (
    <ul aria-label="Documents" className={listClass[orientation]}>
      {children}
    </ul>
  );
}

function DocumentItem({ orientation = "horizontal", children }: { orientation?: DocumentRowOrientation; children: ReactNode }) {
  return <li className={itemClass[orientation]}>{children}</li>;
}

/** A small text file inside its own address, so the link downloads something in the catalog. */
const sampleFile = "data:text/plain,An%20example%20file";

const uploaded = {
  status: <StatusBadge label="Uploaded" variant="info" dot />,
  nextStep: "Saved. We check it after you submit",
};
const needed = { status: <StatusBadge label="Needed" dot />, nextStep: "Your turn: upload this document" };

/**
 * What an app does: it keeps the file it gets from "onFileSelect", sends it, and
 * gives its name back. Here the file is not sent: it stays in the browser, and
 * the link downloads it from there. A document that comes with
 * "onFileRemove={undefined}" cannot lose its file, only get a new one.
 */
function WorkingDocument({ onFileSelect, onFileRemove, ...start }: DocumentRowProps) {
  const [file, setFile] = useState<{ name: string; href: string } | null>();
  const [progress, setProgress] = useState<number>();
  const timerRef = useRef<ReturnType<typeof setInterval>>(undefined);
  useEffect(() => () => clearInterval(timerRef.current), []);

  function send(chosen: File) {
    onFileSelect?.(chosen);
    setFile({ name: chosen.name, href: URL.createObjectURL(chosen) });
    setProgress(0);
    let sent = 0;
    timerRef.current = setInterval(() => {
      sent += 20;
      setProgress(sent > 100 ? undefined : sent);
      if (sent > 100) {
        clearInterval(timerRef.current);
      }
    }, 150);
  }

  function remove() {
    onFileRemove?.();
    setFile(null);
  }

  // undefined: as the story starts. null: the person removed the file.
  let current: Partial<DocumentRowProps> = {};
  if (file) {
    current = { ...uploaded, fileName: file.name, fileHref: file.href, issue: undefined };
  } else if (file === null) {
    current = { ...needed, fileName: undefined, fileHref: undefined };
  }
  const canRemove = file !== undefined || onFileRemove !== undefined;
  return (
    <DocumentRow
      {...start}
      {...current}
      {...(progress === undefined ? {} : { loading: true, progress, nextStep: "Sending your file" })}
      onFileSelect={send}
      onFileRemove={canRemove ? remove : undefined}
    />
  );
}

/**
 * One document: what it is, where it is, who acts next, and what went wrong. It
 * can take the file: press the button, or drop a file anywhere on it. Only the
 * title opens the document, because the row can have buttons. The app has the
 * statuses and their colors.
 */
const meta = {
  title: "Components/DocumentRow",
  component: DocumentRow,
  args: {
    title: "Photo ID",
    meta: "Proves who you are",
    ...needed,
    icon: IdCard,
    accept: ".pdf,image/*",
    onFileSelect: fn(),
    onFileRemove: fn(),
  },
  argTypes: {
    // Elements and components cannot be edited in the panel "Controls".
    icon: { control: false },
    status: { control: false },
    action: { control: false },
    issue: { control: false },
    linkComponent: { control: false },
  },
  render: (args) => (
    <DocumentList orientation={args.orientation}>
      <DocumentItem orientation={args.orientation}>
        <WorkingDocument {...args} />
      </DocumentItem>
    </DocumentList>
  ),
} satisfies Meta<typeof DocumentRow>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A document the person has to upload. Choose a file or drop one on the row. The cross removes it again. */
export const Default: Story = {};

/** The same document as a card. */
export const Card: Story = { args: { orientation: "vertical" } };

const expiredId = (
  <StateMessage
    kind="error"
    announce={false}
    title="Your ID has expired"
    fix="Upload a current passport or driver's license."
  >
    It expired on March 12, 2026.
  </StateMessage>
);

/** A document in each status. The first three take a file. */
function EveryDocument({ orientation }: { orientation: DocumentRowOrientation }) {
  const item = (row: ReactNode) => <DocumentItem orientation={orientation}>{row}</DocumentItem>;
  return (
    <DocumentList orientation={orientation}>
      {item(
        <WorkingDocument
          orientation={orientation}
          icon={IdCard}
          title="Photo ID"
          meta="Proves who you are"
          fileName="passport.pdf"
          fileHref={sampleFile}
          status={<StatusBadge label="Needs fix" variant="error" dot />}
          nextStep="Your turn: send a new one"
          href="#photo-id"
          issue={expiredId}
        />,
      )}
      {item(
        <WorkingDocument
          orientation={orientation}
          icon={FileText}
          title="Agreement with your previous firm"
          meta="Shows what you can take with you"
          {...needed}
        />,
      )}
      {item(
        <WorkingDocument
          orientation={orientation}
          icon={Landmark}
          title="Transfer form"
          meta="Moves your accounts to the firm"
          fileName="transfer_form.pdf"
          fileHref={sampleFile}
          {...uploaded}
          href="#transfer"
          onFileRemove={() => {}}
        />,
      )}
      {item(
        <DocumentRow
          orientation={orientation}
          icon={Briefcase}
          title="Other jobs form"
          meta="Lists your work outside the firm"
          fileName="other_jobs.pdf"
          fileHref={sampleFile}
          status={<StatusBadge label="Checking" variant="info" dot />}
          nextStep="Our turn: we are checking it"
          href="#other-jobs"
        />,
      )}
      {item(
        <DocumentRow
          orientation={orientation}
          icon={FileSignature}
          title="Registration form"
          meta="Lets you work in your state"
          fileName="registration_signed.pdf"
          fileHref={sampleFile}
          status={<StatusBadge label="Signed" variant="success" dot />}
          nextStep="You signed it on January 5"
          href="#registration"
        />,
      )}
      {item(
        <DocumentRow
          orientation={orientation}
          icon={FileText}
          title="Bank statement"
          meta="Shows where we pay you"
          fileName="statement_november.pdf"
          fileHref={sampleFile}
          status={<StatusBadge label="Verified" variant="success" dot />}
          nextStep="Nothing left to do"
          href="#bank-statement"
        />,
      )}
    </DocumentList>
  );
}

/**
 * A list with a document in each status: needs fix, needed, uploaded, checking,
 * signed and verified. The file that needs a fix can be replaced, the uploaded
 * one can be removed, and the others are only read.
 */
export const EveryStatus: Story = { render: () => <EveryDocument orientation="horizontal" /> };

/** The same documents as cards, side by side. The files are on one line at the bottom. */
export const EveryStatusAsCards: Story = { render: () => <EveryDocument orientation="vertical" /> };

/** The story chooses a file, waits until it is sent, and removes it. The button is then back, with the keyboard focus. */
export const ChoosesAndRemovesAFile: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.upload(canvas.getByLabelText("Upload Photo ID"), new File(["ID"], "passport.pdf"));
    await expect(args.onFileSelect).toHaveBeenCalledTimes(1);
    const remove = await canvas.findByRole("button", { name: "Remove passport.pdf" }, { timeout: 5000 });
    await expect(canvas.queryByLabelText("Upload Photo ID")).toBeNull();
    await expect(canvas.getByText("Uploaded")).toBeVisible();
    await userEvent.click(remove);
    await expect(args.onFileRemove).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(canvas.getByLabelText("Upload Photo ID")).toHaveFocus());
    await expect(canvas.queryByText("passport.pdf")).toBeNull();
  },
};

/** The app knows how much was sent: a progress bar. */
export const Uploading: Story = {
  args: { fileName: "passport.pdf", loading: true, progress: 40, nextStep: "Sending your file" },
  render: (args) => (
    <DocumentList>
      <DocumentItem>
        <DocumentRow {...args} />
      </DocumentItem>
    </DocumentList>
  ),
};

/** The app does not know how much was sent: a turning circle. */
export const UploadingWithoutProgress: Story = {
  ...Uploading,
  args: { ...Uploading.args, progress: undefined },
};

/** Only the title opens the document. The story presses another action, then the title. */
export const OpensFromTheTitle: Story = {
  args: {
    onOpen: fn(),
    action: (
      <Button variant="secondary" size="sm">
        See an example
      </Button>
    ),
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "See an example" }));
    await expect(args.onOpen).not.toHaveBeenCalled();
    await userEvent.click(canvas.getByRole("button", { name: "Photo ID" }));
    await expect(args.onOpen).toHaveBeenCalledTimes(1);
  },
};

/** The name of the file is a link that downloads it. With no "fileHref" it is only text. */
export const DownloadsTheFile: Story = {
  args: { ...uploaded, fileName: "passport.pdf", fileHref: sampleFile },
  play: async ({ canvasElement }) => {
    const link = within(canvasElement).getByRole("link", { name: "Download passport.pdf" });
    await expect(link).toHaveAttribute("download", "passport.pdf");
  },
};

/** Only the parts that are required: the title and the status. */
export const OnlyTitleAndStatus: Story = {
  render: () => (
    <DocumentList>
      <DocumentItem>
        <DocumentRow title="Photo ID" status={needed.status} />
      </DocumentItem>
    </DocumentList>
  ),
};

const longTexts = {
  title: "Agreement with your previous firm, with every page and every signature",
  meta: "Shows which clients and which documents you can take with you",
  fileName: "agreement_with_my_previous_firm_signed_final_version_2026.pdf",
  fileHref: sampleFile,
  status: <StatusBadge label="Needs fix" variant="error" dot />,
  nextStep: "Your turn: send a new one",
  issue: expiredId,
};

/** On a phone 320 pixels wide, the other texts start under the icon, the file is under them, and no text is cut. */
export const SmallScreen: Story = {
  globals: { viewport: { value: "mobile1", isRotated: false } },
  args: longTexts,
  decorators: [
    (Story) => (
      <div className="w-68" data-testid="screen">
        <Story />
      </div>
    ),
  ],
  play: async ({ canvasElement }) => {
    const list = within(canvasElement).getByRole("list");
    await expect(list.scrollWidth).toBeLessThanOrEqual(list.clientWidth);
  },
};

/** The card on the same phone. */
export const SmallScreenCard: Story = { ...SmallScreen, args: { ...longTexts, orientation: "vertical" } };

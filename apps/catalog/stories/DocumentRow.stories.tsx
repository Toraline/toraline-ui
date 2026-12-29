import { useState } from "react";
import type { ReactNode } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Briefcase, FileSignature, FileText, IdCard, Landmark } from "lucide-react";
import { expect, fn, userEvent, within } from "storybook/test";
import { Button, DocumentRow, StateMessage, StatusBadge } from "@toraline.tech/ui";

/** The place a DocumentRow is shown in an app: a <ul> in a card, with one <li> for each document. */
function DocumentList({ children }: { children: ReactNode }) {
  return (
    <ul aria-label="Documents" className="max-w-2xl overflow-hidden rounded-xl bg-surface shadow-card">
      {children}
    </ul>
  );
}

function DocumentItem({ children }: { children: ReactNode }) {
  return <li className="border-b border-subtle last:border-b-0">{children}</li>;
}

/** A small text file inside its own address, so the link downloads something in the catalog. */
const sampleFile = "data:text/plain,An%20example%20file";

const expiredId = (action: ReactNode) => (
  <StateMessage
    kind="error"
    announce={false}
    title="Your ID has expired"
    fix="Upload a current passport or driver's license."
    action={action}
  >
    It expired on March 12, 2026.
  </StateMessage>
);

/**
 * One document in a list: what it is, where it is, who acts next, and what
 * went wrong. Only the title opens the document, because the row can have
 * buttons. The app has the statuses and their colors.
 */
const meta = {
  title: "Components/DocumentRow",
  component: DocumentRow,
  args: {
    title: "Photo ID",
    meta: "Proves who you are",
    status: <StatusBadge label="Needed" dot />,
    nextStep: "Your turn: upload this document",
    action: <Button size="sm">Upload</Button>,
    icon: IdCard,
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
    <DocumentList>
      <DocumentItem>
        <DocumentRow {...args} />
      </DocumentItem>
    </DocumentList>
  ),
} satisfies Meta<typeof DocumentRow>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A document the person has to upload. */
export const Default: Story = {};

/** A list with a document in each status: needs fix, needed, uploaded, checking, signed and verified. */
export const EveryStatus: Story = {
  render: () => (
    <DocumentList>
      <DocumentItem>
        <DocumentRow
          icon={IdCard}
          title="Photo ID"
          meta="Proves who you are"
          fileName="passport.pdf"
          fileHref={sampleFile}
          status={<StatusBadge label="Needs fix" variant="error" dot />}
          nextStep="Your turn: see what to fix"
          href="#photo-id"
          issue={expiredId(<Button size="sm">Upload a new ID</Button>)}
        />
      </DocumentItem>
      <DocumentItem>
        <DocumentRow
          icon={FileText}
          title="Agreement with your previous firm"
          meta="Shows what you can take with you"
          status={<StatusBadge label="Needed" dot />}
          nextStep="Your turn: upload this document"
          action={<Button size="sm">Upload</Button>}
        />
      </DocumentItem>
      <DocumentItem>
        <DocumentRow
          icon={Landmark}
          title="Transfer form"
          meta="Moves your accounts to the firm"
          fileName="transfer_form.pdf"
          fileHref={sampleFile}
          status={<StatusBadge label="Uploaded" variant="info" dot />}
          nextStep="Saved. We check it after you submit"
          href="#transfer"
        />
      </DocumentItem>
      <DocumentItem>
        <DocumentRow
          icon={Briefcase}
          title="Other jobs form"
          meta="Lists your work outside the firm"
          fileName="other_jobs.pdf"
          fileHref={sampleFile}
          status={<StatusBadge label="Checking" variant="info" dot />}
          nextStep="Our turn: we are checking it"
          href="#other-jobs"
        />
      </DocumentItem>
      <DocumentItem>
        <DocumentRow
          icon={FileSignature}
          title="Registration form"
          meta="Lets you work in your state"
          fileName="registration_signed.pdf"
          fileHref={sampleFile}
          status={<StatusBadge label="Signed" variant="success" dot />}
          nextStep="You signed it on January 5"
          href="#registration"
        />
      </DocumentItem>
      <DocumentItem>
        <DocumentRow
          icon={FileText}
          title="Bank statement"
          meta="Shows where we pay you"
          fileName="statement_november.pdf"
          fileHref={sampleFile}
          status={<StatusBadge label="Verified" variant="success" dot />}
          nextStep="Nothing left to do"
          href="#bank-statement"
        />
      </DocumentItem>
    </DocumentList>
  ),
};

/** Only the title opens the document. The story presses the action, then the title. */
export const OpensFromTheTitle: Story = {
  args: { onOpen: fn() },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Upload" }));
    await expect(args.onOpen).not.toHaveBeenCalled();
    await userEvent.click(canvas.getByRole("button", { name: "Photo ID" }));
    await expect(args.onOpen).toHaveBeenCalledTimes(1);
  },
};

/** The name of the file is a link that downloads it. With no "fileHref" it is only text. */
export const DownloadsTheFile: Story = {
  args: {
    status: <StatusBadge label="Uploaded" variant="info" dot />,
    nextStep: "Saved. We check it after you submit",
    action: (
      <Button variant="secondary" size="sm">
        Replace
      </Button>
    ),
    fileName: "passport.pdf",
    fileHref: sampleFile,
  },
  play: async ({ canvasElement }) => {
    const link = within(canvasElement).getByRole("link", { name: "Download passport.pdf" });
    await expect(link).toHaveAttribute("download", "passport.pdf");
  },
};

/** Only the parts that are required: the title and the status. */
export const OnlyTitleAndStatus: Story = {
  args: { meta: undefined, nextStep: undefined, action: undefined, icon: undefined },
};

/** On a phone 320 pixels wide, the status and the action are under the text, and no text is cut. */
export const SmallScreen: Story = {
  globals: { viewport: { value: "mobile1", isRotated: false } },
  args: {
    title: "Agreement with your previous firm, with every page and every signature",
    meta: "Shows which clients and which documents you can take with you",
    fileName: "agreement_with_my_previous_firm_signed_final_version_2026.pdf",
    fileHref: sampleFile,
    status: <StatusBadge label="Needs fix" variant="error" dot />,
    nextStep: "Your turn: see what to fix",
    action: undefined,
    issue: expiredId(<Button size="sm">Upload a new ID</Button>),
  },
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

/** The whole path of a document that was sent back: needs fix, checking, verified. The story presses the buttons. */
export const FixAndSendAgain: Story = {
  render: function FixAndSendAgain() {
    const [status, setStatus] = useState<"needs-fix" | "checking" | "verified">("needs-fix");
    const parts = {
      "needs-fix": {
        status: <StatusBadge label="Needs fix" variant="error" dot />,
        nextStep: "Your turn: see what to fix",
        issue: expiredId(
          <Button size="sm" onClick={() => setStatus("checking")}>
            Upload a new ID
          </Button>,
        ),
      },
      checking: {
        status: <StatusBadge label="Checking" variant="info" dot />,
        nextStep: "Our turn: we are checking it",
        action: (
          <Button variant="secondary" size="sm" onClick={() => setStatus("verified")}>
            End the check
          </Button>
        ),
      },
      verified: {
        status: <StatusBadge label="Verified" variant="success" dot />,
        nextStep: "Nothing left to do",
      },
    };
    return (
      <DocumentList>
        <DocumentItem>
          <DocumentRow icon={IdCard} title="Photo ID" meta="Proves who you are" fileName="passport.pdf" fileHref={sampleFile} {...parts[status]} />
        </DocumentItem>
      </DocumentList>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Your ID has expired")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Upload a new ID" }));
    await expect(canvas.queryByText("Your ID has expired")).toBeNull();
    await userEvent.click(canvas.getByRole("button", { name: "End the check" }));
    await expect(canvas.getByText("Verified")).toBeVisible();
  },
};

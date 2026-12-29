import Link from "next/link";
import { Button, DocumentRow, StateMessage, StatusBadge } from "@toraline.tech/ui";
import { ThemeToggle } from "@toraline.tech/ui/theme";
import { FileIcon } from "./FileIcon";
import { WorkingDocuments } from "./WorkingDocuments";

const itemClass = "border-b border-subtle last:border-b-0";

/** The route /document-row: the component DocumentRow (OPS-89, OPS-91): cards that take a file, and rows rendered on the server in each status. */
export default function DocumentRowPage() {
  return (
    <main className="mx-auto max-w-3xl p-6">
      <p>
        <Link className="text-brand underline" href="/">
          Back to the first page
        </Link>
      </p>
      <div className="mt-4 flex items-center justify-between">
        <h1 className="font-heading text-2xl font-semibold">DocumentRow</h1>
        <ThemeToggle />
      </div>
      <h2 className="mt-8 font-heading text-lg font-semibold">Cards that take a file</h2>
      <WorkingDocuments />
      <h2 className="mt-8 font-heading text-lg font-semibold">Rows, rendered on the server</h2>
      <ul aria-label="Documents" className="mt-4 overflow-hidden rounded-xl bg-surface shadow-card">
        <li className={itemClass}>
          <DocumentRow
            icon={FileIcon}
            title="Photo ID"
            meta="Proves who you are"
            status={<StatusBadge label="Needs fix" variant="error" dot />}
            nextStep="Your turn: see what to fix"
            href="/state-message"
            linkComponent={Link}
            issue={
              <StateMessage
                kind="error"
                announce={false}
                title="Your ID has expired"
                fix="Upload a current passport or driver's license."
                action={<Button size="sm">Upload a new ID</Button>}
              >
                It expired on March 12, 2026.
              </StateMessage>
            }
          />
        </li>
        <li className={itemClass}>
          <DocumentRow
            icon={FileIcon}
            title="Agreement with your previous firm"
            status={<StatusBadge label="Needed" dot />}
            nextStep="Your turn: upload this document"
            action={<Button size="sm">Upload</Button>}
          />
        </li>
        <li className={itemClass}>
          <DocumentRow
            icon={FileIcon}
            title="Transfer form"
            fileName="transfer_form.pdf"
            fileHref="data:text/plain,An%20example%20file"
            status={<StatusBadge label="Uploaded" variant="info" dot />}
            nextStep="Saved. We check it after you submit"
          />
        </li>
        <li className={itemClass}>
          <DocumentRow
            icon={FileIcon}
            title="Other jobs form"
            fileName="other_jobs.pdf"
            status={<StatusBadge label="Checking" variant="info" dot />}
            nextStep="Our turn: we are checking it"
          />
        </li>
        <li className={itemClass}>
          <DocumentRow
            icon={FileIcon}
            title="Registration form"
            status={<StatusBadge label="Signed" variant="success" dot />}
            nextStep="You signed it on January 5"
          />
        </li>
        <li className={itemClass}>
          <DocumentRow title="Bank statement, with no icon" status={<StatusBadge label="Verified" variant="success" dot />} />
        </li>
      </ul>
    </main>
  );
}

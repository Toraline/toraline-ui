import Link from "next/link";
import { Button, IssueMessage, issueMessageVariants } from "@toraline.tech/ui";
import { ThemeToggle } from "@toraline.tech/ui/theme";

/** The route /issue-message: the component IssueMessage (OPS-87), rendered on the server, in each variant. */
export default function IssueMessagePage() {
  return (
    <main className="mx-auto max-w-3xl p-6">
      <p>
        <Link className="text-brand underline" href="/">
          Back to the first page
        </Link>
      </p>
      <div className="mt-4 flex items-center justify-between">
        <h1 className="font-heading text-2xl font-semibold">IssueMessage</h1>
        <ThemeToggle />
      </div>
      {issueMessageVariants.map((variant) => (
        <section key={variant} className="mt-8 grid gap-4">
          <h2 className="font-heading text-lg font-semibold">{variant}</h2>
          <IssueMessage
            variant={variant}
            title="Your ID has expired"
            reason="It expired on March 12, 2026."
            fix="Upload a current passport or driver's license."
            action={<Button size="sm">Upload a new ID</Button>}
          />
          <IssueMessage variant={variant} title="The photo is not clear" fix="Take it again in a place with more light." />
        </section>
      ))}
    </main>
  );
}

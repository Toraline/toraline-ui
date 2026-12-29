import Link from "next/link";
import type { ReactNode } from "react";
import { Button, StateMessage, stateMessageKinds } from "@toraline.tech/ui";
import { ThemeToggle } from "@toraline.tech/ui/theme";

/**
 * The route /state-message: StateMessage (OPS-23), each kind with and without
 * an action. Press the theme button to see them in the other theme. The page
 * is a Server Component.
 */

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-8 rounded-xl border border-default bg-surface p-4">
      <h2 className="font-heading text-xl font-semibold">{title}</h2>
      {children}
    </section>
  );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="mt-4">
      <h3 className="text-sm text-secondary">{label}</h3>
      <div className="mt-2 grid gap-3">{children}</div>
    </div>
  );
}

const text = {
  loading: "Loading the todos.",
  empty: "You have no todo yet.",
  warning: "Some todos are not saved yet.",
  error: "The todos could not be loaded.",
};

const action = {
  loading: (
    <Button variant="secondary" size="sm">
      Cancel
    </Button>
  ),
  empty: <Button size="sm">New todo</Button>,
  warning: (
    <Button variant="secondary" size="sm">
      Save now
    </Button>
  ),
  error: (
    <Button variant="secondary" size="sm">
      Try again
    </Button>
  ),
};

export default function StateMessagePage() {
  return (
    <main className="mx-auto max-w-3xl p-8">
      <h1 className="font-heading text-3xl font-semibold text-brand">StateMessage</h1>
      <p className="mt-4">
        A message in a bordered box: the state of a list or a page, or what is wrong with one thing,
        why, and how to fix it. &quot;loading&quot;, &quot;empty&quot; and &quot;warning&quot; are read
        by a screen reader when it has time (role &quot;status&quot;); &quot;error&quot; is read at once
        (role &quot;alert&quot;).
      </p>
      <p className="mt-2">
        <Link className="text-brand underline" href="/components">
          Back to the components
        </Link>
      </p>
      <ThemeToggle className="mt-4" />

      <Section title="Every kind">
        <Row label="Without an action">
          {stateMessageKinds.map((kind) => (
            <StateMessage key={kind} kind={kind}>
              {text[kind]}
            </StateMessage>
          ))}
        </Row>
        <Row label="With an action under the text">
          {stateMessageKinds.map((kind) => (
            <StateMessage key={kind} kind={kind} action={action[kind]}>
              {text[kind]}
            </StateMessage>
          ))}
        </Row>
      </Section>

      <Section title="With a title and how to fix it (OPS-87)">
        <Row label="They are part of the page, so they have no role">
          {(["error", "warning"] as const).map((kind) => (
            <StateMessage
              key={kind}
              kind={kind}
              announce={false}
              title="Your ID has expired"
              fix="Upload a current passport or driver's license."
              action={<Button size="sm">Upload a new ID</Button>}
            >
              It expired on March 12, 2026.
            </StateMessage>
          ))}
        </Row>
      </Section>

      <Section title="In a narrow place">
        <Row label="A long text goes to the next line, and the action stays under it">
          <div className="max-w-xs">
            <StateMessage kind="error" action={action.error}>
              The todos could not be loaded. The server did not answer in 30 seconds. Check the
              connection and send the request again.
            </StateMessage>
          </div>
        </Row>
      </Section>
    </main>
  );
}

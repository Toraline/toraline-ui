import type { ReactNode } from "react";
import { ThemeToggle } from "@toraline.tech/ui/theme";
import { MultiSelectListExample, OneValueExample, SeveralValuesExample } from "./ListSelectExamples";

/**
 * The route /list-select: ListSelect and MultiSelectList (OPS-11), each with
 * every state. Press the theme button to see them in the other theme. The
 * page is a Server Component; the examples are in a Client Component file
 * next to it, because both components are controlled and need a function.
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
      <div className="mt-2 flex flex-wrap items-start gap-3">{children}</div>
    </div>
  );
}

export default function ListSelectPage() {
  return (
    <main className="mx-auto max-w-3xl p-8 pb-64">
      <h1 className="font-heading text-3xl font-medium text-brand">ListSelect and MultiSelectList</h1>
      <p className="mt-4">
        <a className="text-brand underline" href="/">
          Back to the first page
        </a>
      </p>
      <ThemeToggle className="mt-4" />

      <Section title="ListSelect">
        <Row label='One value. The first choice stands for "all". Open it with a click, Enter, Space or an arrow key'>
          <OneValueExample />
        </Row>
        <Row label='One value, no choice with the value: the placeholder of "labels" ("Choose…")'>
          <OneValueExample withoutAll />
        </Row>
        <Row label="Several values, nothing chosen: the placeholder, and no button to clear">
          <SeveralValuesExample />
        </Row>
        <Row label='Several values, 2 chosen: their names, and the button "Clear"'>
          <SeveralValuesExample initial={["ai", "games"]} />
        </Row>
        <Row label='Several values, more than 2 chosen: the count of "labels.count"'>
          <SeveralValuesExample initial={["ai", "career", "games"]} />
        </Row>
        <Row label="The texts in Brazilian Portuguese">
          <SeveralValuesExample initial={["ai", "career", "games"]} language="pt-BR" />
        </Row>
      </Section>

      <Section title="MultiSelectList">
        <Row label="Nothing chosen">
          <MultiSelectListExample />
        </Row>
        <Row label="Two items chosen. Type in the search field to keep only the items with that text">
          <MultiSelectListExample initial={[1, 3]} />
        </Row>
        <Row label="Disabled">
          <MultiSelectListExample initial={[2]} disabled />
        </Row>
        <Row label='Nothing to choose: the message of "labels.empty"'>
          <MultiSelectListExample empty />
        </Row>
        <Row label="The texts in Brazilian Portuguese">
          <MultiSelectListExample initial={[1]} language="pt-BR" />
        </Row>
      </Section>
    </main>
  );
}

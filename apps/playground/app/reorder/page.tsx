import type { ReactNode } from "react";
import Link from "next/link";
import { DragHandle } from "@toraline.tech/ui";
import { ThemeToggle } from "@toraline.tech/ui/theme";
import { MoveButtonsStates, ReorderableGrid, ReorderableList } from "./ReorderExamples";

/**
 * The route /reorder: MoveButtons, DragHandle and useDragReorder (OPS-12),
 * each with every state. Press the theme button to see them in the other
 * theme. The page is a Server Component; the lists whose order is state are
 * in the Client Component file next to this one.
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
      <div className="mt-2 flex flex-wrap items-center gap-3">{children}</div>
    </div>
  );
}

export default function ReorderPage() {
  return (
    <main className="mx-auto max-w-3xl p-8">
      <h1 className="font-heading text-3xl font-semibold text-brand">Reorder</h1>
      <p className="mt-4">
        The buttons and the drag that reorder the rows of a list or a table, with the look of the
        app Intraweb. The buttons are the keyboard way; the drag is the pointer way.
      </p>
      <p className="mt-2">
        <Link className="text-brand underline" href="/components">
          Back to the components
        </Link>
      </p>
      <ThemeToggle className="mt-4" />

      <Section title="MoveButtons">
        <MoveButtonsStates />
      </Section>

      <Section title="DragHandle">
        <Row label="Enabled: the pointer over it is a hand">
          <DragHandle label="Pão de queijo" />
        </Row>
        <Row label="Disabled">
          <DragHandle label="Pão de queijo" disabled />
        </Row>
        <Row label="In Portuguese">
          <DragHandle label="Pão de queijo" labels={{ drag: (label) => `Arrastar ${label}` }} />
        </Row>
      </Section>

      <Section title="useDragReorder in a list">
        <p className="mt-2 text-sm text-secondary">
          Drag a row by its handle, or press the buttons. The dragged row has 75% of its opacity;
          the row where it will drop has the selected background and an outline.
        </p>
        <ReorderableList />
        <h3 className="mt-4 text-sm text-secondary">Disabled: no drag and no buttons</h3>
        <ReorderableList disabled />
      </Section>

      <Section title="useDragReorder in a DataGrid">
        <p className="mt-2 text-sm text-secondary">
          The hook&apos;s rowProps and dragRowClass in the grid&apos;s rowProps; the handle and the
          buttons in rowActions.
        </p>
        <ReorderableGrid />
      </Section>
    </main>
  );
}

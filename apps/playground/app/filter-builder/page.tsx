import type { ReactNode } from "react";
import { ThemeToggle } from "@toraline.tech/ui/theme";
import { FilterBuilderExamples } from "./FilterBuilderExamples";

/**
 * The route /filter-builder: FilterBuilder (OPS-8), moved from the app
 * Intraweb, with every state. Press the theme button to see it in the other
 * theme. The page is a Server Component; the examples hold the filter in a
 * state, so they are in the Client Component FilterBuilderExamples.
 */

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-8 rounded-xl border border-default bg-surface p-4">
      <h2 className="font-heading text-xl font-semibold">{title}</h2>
      {children}
    </section>
  );
}

export default function FilterBuilderPage() {
  return (
    <main className="mx-auto max-w-3xl p-8">
      <h1 className="font-heading text-3xl font-medium text-brand">FilterBuilder</h1>
      <p className="mt-4">
        <a className="text-brand underline" href="/">
          Back to the first page
        </a>
      </p>
      <ThemeToggle className="mt-4" />

      <Section title="FilterBuilder">
        <p className="mt-2 text-sm text-secondary">
          A button with a panel to build a filter from conditions on the fields of a list. Each example keeps its
          filter in a state and shows the products that pass it.
        </p>
        <FilterBuilderExamples />
      </Section>
    </main>
  );
}

import Link from "next/link";
import type { ReactNode } from "react";
import { Markdown } from "@toraline.tech/ui";
import { ThemeToggle } from "@toraline.tech/ui/theme";
import { MarkdownEditorExamples } from "./MarkdownEditorExamples";

/**
 * The route /markdown: Markdown (the rendered text) and MarkdownEditor (the
 * field with a preview), moved from the app Intraweb (OPS-13), each in every
 * state. Press the theme button to see them in the other theme. The page is
 * a Server Component: Markdown renders on the server, and only the editors
 * run in the browser.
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
      <div className="mt-2 max-w-xl">{children}</div>
    </div>
  );
}

const recipe = [
  "# Cheese bread",
  "",
  "A recipe of the house, written by the cook in Markdown.",
  "",
  "## Ingredients",
  "",
  "- 500 g of **cassava starch**",
  "- 250 ml of milk",
  "",
  "## Steps",
  "",
  "1. Boil the milk with the oil.",
  "2. Mix it into the starch, *slowly*.",
  "",
  "### Notes",
  "",
  "The full recipe is on [the site of the bakery](https://example.com/cheese-bread).",
].join("\n");

const table = [
  "| Item | Quantity | Price |",
  "|---|---|---|",
  "| Cheese bread | 12 | 36.00 |",
  "| Coffee | 2 | 14.00 |",
].join("\n");

export default function MarkdownPage() {
  return (
    <main className="mx-auto max-w-3xl p-8">
      <h1 className="font-heading text-3xl font-semibold text-brand">Markdown</h1>
      <p className="mt-4">
        The rendered Markdown text and the Markdown editor with a preview, with the look of the app
        Intraweb.
      </p>
      <p className="mt-2">
        <Link className="text-brand underline" href="/">
          Back to the start
        </Link>
      </p>
      <ThemeToggle className="mt-4" />

      <Section title="Markdown">
        <Row label="Headings, lists, bold and italic text, a link">
          <Markdown content={recipe} />
        </Row>
        <Row label="A table (GitHub flavour)">
          <Markdown content={table} />
        </Row>
        <Row label="HTML is shown as text">
          <Markdown content={'Hello <b>world</b>. <script>alert("x")</script>'} />
        </Row>
        <Row label="Empty: nothing is rendered inside the dashed frame">
          <div className="rounded-md border border-dashed border-default p-4">
            <Markdown content="  " />
          </div>
        </Row>
        <Row label="className: text-base in the place of text-sm">
          <Markdown content={recipe} className="text-base" />
        </Row>
      </Section>

      <Section title="MarkdownEditor">
        <MarkdownEditorExamples />
      </Section>
    </main>
  );
}

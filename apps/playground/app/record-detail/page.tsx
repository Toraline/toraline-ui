import type { ReactNode } from "react";
import Link from "next/link";
import { BackToListLink, RecordDetail, StatusBadge } from "@toraline.tech/ui";
import { ThemeToggle } from "@toraline.tech/ui/theme";
import { FormOutsideADetailExample, ListWithDetailExample, PageExample } from "./RecordDetailExamples";

/**
 * The route /record-detail: RecordDetail, RecordDetailActions, ListWithDetail
 * and BackToListLink (OPS-10), with every mode and state. Press the theme
 * button to see them in the other theme. The page is a Server Component; the
 * examples that need the browser (the form, the close button, the table whose
 * links open the detail) are in a Client Component file next to it.
 */

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-8 rounded-xl border border-default bg-surface p-4">
      <h2 className="font-heading text-xl font-semibold">{title}</h2>
      {children}
    </section>
  );
}

export default function RecordDetailPage() {
  return (
    <main className="mx-auto max-w-5xl p-8">
      <h1 className="font-heading text-3xl font-semibold text-brand">Record detail</h1>
      <p className="mt-4">
        The detail of a record next to a table, or on its own page, with the look of the app Intraweb.
      </p>
      <p className="mt-2">
        <Link className="text-brand underline" href="/">
          Back to the first page
        </Link>
      </p>
      <ThemeToggle className="mt-4" />

      <Section title="ListWithDetail with RecordDetail in the mode panel">
        <p className="mt-2 text-sm text-secondary">
          A plain press on a name opens its detail next to the table; Ctrl, Cmd or Shift and the press
          lets the browser follow the link. From a screen 1280 pixels wide the two share the width, and
          the detail stays in place while the page scrolls. The save button of the form is in the header.
        </p>
        <ListWithDetailExample />
      </Section>

      <Section title="RecordDetail in the mode page, with BackToListLink">
        <PageExample />
      </Section>

      <Section title="States">
        <div className="mt-4 grid gap-4">
          <RecordDetail title="Product" aria-busy="true" fullPageHref="/record-detail#page-1" linkComponent={Link}>
            <p className="text-sm/5 text-secondary">Loading the product…</p>
          </RecordDetail>
          <RecordDetail
            title="Whole milk of the dairy of the region, 1 liter, in the returnable glass bottle of the new line"
            status={<StatusBadge label="Inactive" variant="neutral" />}
          >
            <p className="text-sm/5 text-body">A long title stays on one line and ends with an ellipsis.</p>
          </RecordDetail>
          <RecordDetail
            title="Leite integral"
            status={<StatusBadge label="Ativo" variant="success" />}
            fullPageHref="/record-detail#page-1"
            linkComponent={Link}
            labels={{ fullScreen: "Tela cheia", close: "Fechar" }}
          >
            <p className="text-sm/5 text-body">The texts in another language, with the prop labels.</p>
          </RecordDetail>
        </div>
      </Section>

      <Section title="BackToListLink">
        <div className="mt-4 flex flex-wrap items-center gap-6">
          <BackToListLink href="/record-detail" linkComponent={Link} />
          <BackToListLink href="/record-detail" linkComponent={Link} labels={{ backToList: "Voltar para a tabela" }} />
        </div>
      </Section>

      <Section title="RecordDetailActions outside a RecordDetail">
        <FormOutsideADetailExample />
      </Section>
    </main>
  );
}

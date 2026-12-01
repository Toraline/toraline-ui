"use client";

import Link from "next/link";
import { useState } from "react";
import type { ReactNode } from "react";
import { Pagination } from "@toraline.tech/ui";
import type { PaginationLabels } from "@toraline.tech/ui";
import { ThemeToggle } from "@toraline.tech/ui/theme";

/**
 * The route /pagination: the page controls of a list that is not a table
 * (OPS-20), in every state. Press the theme button to see them in the other
 * theme. The page is a Client Component: "onPageChange" is a function, and a
 * Server Component cannot give a function to a component that runs in the
 * browser.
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

/** The texts of an app in Brazilian Portuguese, for the row "Own labels". */
const portugueseLabels: PaginationLabels = {
  navigation: "Páginas da lista",
  previous: "Anterior",
  next: "Próxima",
  status: (page, pageCount) => `Página ${page} de ${pageCount}`,
};

const noChange = () => {};

export default function PaginationPage() {
  const [page, setPage] = useState(1);

  return (
    <main className="mx-auto max-w-3xl p-8">
      <h1 className="font-heading text-3xl font-semibold text-brand">Pagination</h1>
      <p className="mt-4">
        The page controls of a list that is not a table: the button for the page before, the page
        that is shown, and the button for the page after.
      </p>
      <p className="mt-2">
        <Link className="text-brand underline" href="/components">
          Back to the components
        </Link>
      </p>
      <ThemeToggle className="mt-4" />

      <Section title="States">
        <Row label="First page: the button Previous is disabled">
          <Pagination page={1} pageCount={3} onPageChange={noChange} />
        </Row>
        <Row label="A page in the middle: both buttons work">
          <Pagination page={2} pageCount={3} onPageChange={noChange} />
        </Row>
        <Row label="Last page: the button Next is disabled">
          <Pagination page={3} pageCount={3} onPageChange={noChange} />
        </Row>
        <Row label="One page only: nothing is shown">
          <Pagination page={1} pageCount={1} onPageChange={noChange} />
        </Row>
        <Row label="Many pages">
          <Pagination page={48} pageCount={120} onPageChange={noChange} />
        </Row>
      </Section>

      <Section title="Labels">
        <Row label="The English defaults">
          <Pagination page={2} pageCount={3} onPageChange={noChange} />
        </Row>
        <Row label="The texts of an app, in Brazilian Portuguese">
          <Pagination page={2} pageCount={3} onPageChange={noChange} labels={portugueseLabels} />
        </Row>
      </Section>

      <Section title="Working">
        <Row label="The buttons change the page, as in an app">
          <Pagination page={page} pageCount={5} onPageChange={setPage} />
        </Row>
      </Section>

      <Section title="Styling on top">
        <Row label="className: the controls in the middle, 24 pixels apart (justify-center gap-6)">
          <Pagination
            page={2}
            pageCount={3}
            onPageChange={noChange}
            className="w-full justify-center gap-6"
          />
        </Row>
      </Section>
    </main>
  );
}

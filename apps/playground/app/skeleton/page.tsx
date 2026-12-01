import Link from "next/link";
import type { ReactNode } from "react";
import { Panel, Skeleton, SkeletonGroup, SkeletonValue } from "@toraline.tech/ui";
import { ThemeToggle } from "@toraline.tech/ui/theme";

/**
 * The route /skeleton: Skeleton, SkeletonValue and SkeletonGroup (OPS-22),
 * each with every shape and state. Press the theme button to see them in the
 * other theme. The page is a Server Component.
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

export default function SkeletonPage() {
  return (
    <main className="mx-auto max-w-3xl p-8">
      <h1 className="font-heading text-3xl font-semibold text-brand">Skeleton</h1>
      <p className="mt-4">
        The gray shapes shown while content loads. They pulse slowly; with the system setting
        &quot;reduce motion&quot; they stay still.
      </p>
      <p className="mt-2">
        <Link className="text-brand underline" href="/components">
          Back to the components
        </Link>
      </p>
      <ThemeToggle className="mt-4" />

      <Section title="Skeleton">
        <Row label="Shapes, each from its classes">
          <Skeleton className="h-4 w-48" />
          <Skeleton className="h-3 w-24" />
          <Skeleton className="size-10 rounded-full" />
        </Row>
        <Row label="A block">
          <Skeleton className="h-24 w-full" />
        </Row>
      </Section>

      <Section title="SkeletonValue">
        <Row label="Default: one short value in a line of text">
          <p className="text-sm text-body">
            Checks: <SkeletonValue />
          </p>
        </Row>
        <Row label="With the app's label and size">
          <p className="text-sm text-body">
            Checks: <SkeletonValue label="reading the checks" className="h-5 w-40" />
          </p>
        </Row>
      </Section>

      <Section title="SkeletonGroup">
        <Row label="A card whose content loads">
          <SkeletonGroup label="Loading the tasks." className="flex w-full max-w-md flex-col gap-3">
            <Skeleton className="h-3 w-32" />
            <Skeleton className="h-5 w-64 max-w-full" />
            <div className="flex gap-2">
              <Skeleton className="h-6 w-24 rounded-full" />
              <Skeleton className="h-6 w-28 rounded-full" />
            </div>
            <Skeleton className="h-4 w-56 max-w-full" />
          </SkeletonGroup>
        </Row>
        <Row label="A list of three rows">
          <SkeletonGroup label="Loading the repositories." className="flex w-full max-w-md flex-col gap-2">
            {[1, 2, 3].map((row) => (
              <div key={row} className="flex items-center gap-3">
                <Skeleton className="size-5" />
                <div className="flex flex-1 flex-col gap-1.5">
                  <Skeleton className="h-4 w-64 max-w-full" />
                  <Skeleton className="h-3 w-40 max-w-full" />
                </div>
              </div>
            ))}
          </SkeletonGroup>
        </Row>
      </Section>

      <h2 className="mt-8 font-heading text-xl font-semibold">A composed card</h2>
      <div className="mt-4 grid max-w-md gap-4">
        <SkeletonGroup label="Loading the contract.">
          <Panel>
            <Skeleton className="h-7 w-40" />
            <div className="flex flex-col gap-2">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-3/4" />
            </div>
            <Skeleton className="h-8 w-24" />
          </Panel>
        </SkeletonGroup>
        <Panel title="Add the page of the settings">
          <p className="text-sm text-body">Review: approved</p>
          <p className="text-sm text-body">
            Checks: <SkeletonValue label="loading" />
          </p>
        </Panel>
      </div>
    </main>
  );
}

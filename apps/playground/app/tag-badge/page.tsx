import Link from "next/link";
import type { ReactNode } from "react";
import { TagBadge } from "@toraline.tech/ui";
import { ThemeToggle } from "@toraline.tech/ui/theme";

/**
 * The route /tag-badge: the component TagBadge (OPS-24), with several colors,
 * a long name and a color that is not valid. Press the theme button to see it
 * in the other theme. The page is a Server Component.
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

const tags = [
  { name: "Home", color: "#2563EB" },
  { name: "Work", color: "#16A34A" },
  { name: "Urgent", color: "#DC2626" },
  { name: "Family", color: "#9333EA" },
  { name: "Money", color: "#CA8A04" },
];

export default function TagBadgePage() {
  return (
    <main className="mx-auto max-w-3xl p-8">
      <h1 className="font-heading text-3xl font-semibold text-brand">TagBadge</h1>
      <p className="mt-4">
        One tag: a dot in the color the app chooses, and its name. The text and the background are
        token classes, so the name can be read in both themes whatever the color is.
      </p>
      <p className="mt-2">
        <Link className="text-brand underline" href="/">
          Back to the start
        </Link>
      </p>
      <ThemeToggle className="mt-4" />

      <Section title="TagBadge">
        <Row label="Several colors">
          {tags.map((tag) => (
            <TagBadge key={tag.name} name={tag.name} color={tag.color} />
          ))}
        </Row>
        <Row label="A very light and a very dark color">
          <TagBadge name="White" color="#FFFFFF" />
          <TagBadge name="Light grey" color="#F1F5F9" />
          <TagBadge name="Dark grey" color="#1E293B" />
          <TagBadge name="Black" color="#000000" />
        </Row>
        <Row label="A long name in a narrow place (192 pixels)">
          <div className="w-48">
            <TagBadge name="A tag with a very long name that does not fit" color="#2563EB" />
          </div>
        </Row>
        <Row label='A color that is not in the form "#RRGGBB": the dot is grey'>
          <TagBadge name="Name of a color" color="red" />
          <TagBadge name="Short form" color="#FFF" />
          <TagBadge name="No color" color="" />
        </Row>
        <Row label="On the page background">
          <div className="rounded-xl bg-page p-4">
            <TagBadge name="Home" color="#2563EB" />
          </div>
        </Row>
      </Section>
    </main>
  );
}

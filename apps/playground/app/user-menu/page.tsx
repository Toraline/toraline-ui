import Link from "next/link";
import type { ReactNode } from "react";
import { Avatar, avatarSizes } from "@toraline.tech/ui";
import { ThemeToggle } from "@toraline.tech/ui/theme";
import { UserMenuExamples } from "./UserMenuExamples";

/**
 * The route /user-menu: Avatar and UserMenu (OPS-16), moved from the app
 * Intraweb, each with every size and state. Press the theme button to see
 * them in the other theme. The page is a Server Component; the examples of
 * UserMenu are in a Client Component next to it.
 */

/** A picture drawn by the page itself, so the page needs no network. */
const picture =
  "data:image/svg+xml," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><rect width="96" height="96" fill="#5b8def"/><circle cx="48" cy="38" r="18" fill="#fde68a"/><ellipse cx="48" cy="86" rx="30" ry="22" fill="#fde68a"/></svg>',
  );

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

export default function UserMenuPage() {
  return (
    <main className="mx-auto max-w-3xl p-8">
      <h1 className="font-heading text-3xl font-semibold text-brand">Avatar and UserMenu</h1>
      <p className="mt-4">
        The avatar of a person and the menu of the person who is signed in, with the look of the app
        Intraweb.
      </p>
      <p className="mt-2">
        <Link className="text-brand underline" href="/">
          Back to the first page
        </Link>
      </p>
      <ThemeToggle className="mt-4" />

      <Section title="Avatar">
        <Row label="Sizes, with the initials">
          {avatarSizes.map((size) => (
            <Avatar key={size} name="Ana Souza" size={size} />
          ))}
        </Row>
        <Row label="Sizes, with a picture">
          {avatarSizes.map((size) => (
            <Avatar key={size} name="Ana Souza" src={picture} size={size} />
          ))}
        </Row>
        <Row label="A name with one word, and an empty src">
          <Avatar name="Ana" />
          <Avatar name="Ana Souza" src="" />
        </Row>
        <Row label="Visible to a screen reader (role img), and a className that replaces the circle">
          <Avatar name="Ana Souza" aria-hidden={false} role="img" aria-label="Ana Souza" />
          <Avatar name="Ana Souza" className="rounded-md" />
        </Row>
      </Section>

      <Section title="UserMenu">
        <UserMenuExamples />
      </Section>
    </main>
  );
}

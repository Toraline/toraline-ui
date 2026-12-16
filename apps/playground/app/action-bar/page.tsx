import Link from "next/link";
import type { ReactNode } from "react";
import { History, Plus } from "lucide-react";
import { ActionBar, Button } from "@toraline.tech/ui";
import { ThemeToggle } from "@toraline.tech/ui/theme";

/**
 * The route /action-bar: the bar of actions fixed at the bottom of an inside
 * page (TOR-1377), with one action and with two. Each bar is in a box with a
 * "transform", so the fixed bar stays inside the box, as it stays inside the
 * screen of a phone. The page is a Server Component.
 */

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="mt-6">
      <h2 className="text-sm text-secondary">{label}</h2>
      <div className="relative mt-2 h-56 max-w-sm [transform:translateZ(0)] overflow-hidden rounded-lg border border-default bg-page">
        <p className="p-4 text-sm/5 text-secondary">The items of a list. The page scrolls behind the bar.</p>
        {children}
      </div>
    </div>
  );
}

export default function ActionBarPage() {
  return (
    <main className="mx-auto max-w-5xl p-8">
      <h1 className="font-heading text-3xl font-semibold text-brand">ActionBar</h1>
      <p className="mt-4">
        A bar fixed at the bottom of an inside page, with one or two actions. One button is as wide as
        the bar; two buttons share the width.
      </p>
      <p className="mt-2">
        <Link className="text-brand underline" href="/">
          Back to the start
        </Link>
      </p>
      <ThemeToggle className="mt-4" />
      <Row label="One action.">
        <ActionBar aria-label="Actions of the list">
          <Button icon={Plus}>Add items</Button>
        </ActionBar>
      </Row>
      <Row label="Two actions, side by side.">
        <ActionBar aria-label="Actions of the list">
          <Button variant="secondary" icon={History}>
            History
          </Button>
          <Button icon={Plus}>Add items</Button>
        </ActionBar>
      </Row>
    </main>
  );
}

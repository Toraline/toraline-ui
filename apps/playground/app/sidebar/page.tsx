import Link from "next/link";
import { ThemeToggle } from "@toraline.tech/ui/theme";
import { SidebarExamples } from "./SidebarExamples";

/**
 * The route /sidebar: the side menu of a desktop app (OPS-14), open and
 * closed, with the tree of sections (NavTree) and one link (NavLink) in every
 * state, and the bottom menu of a phone (BottomNav, TOR-1370). This page is a Server Component. The examples are in a Client
 * Component next to it: the menu holds state, and its icons are components
 * that a Server Component cannot give to a component that runs in the browser.
 */
export default function SidebarPage() {
  return (
    <main className="mx-auto max-w-5xl p-8">
      <h1 className="font-heading text-3xl font-semibold text-brand">Sidebar, NavTree, NavLink and BottomNav</h1>
      <p className="mt-4">
        The side menu of a desktop app. Open, it shows the sections with their apps and pages; closed,
        only the icons. Press the button at its top to open or close it. Press a link: the current
        path changes, and the link of the new page is the current one. At the bottom, the menu of a
        phone: its current item shows its name in a pill.
      </p>
      <p className="mt-2">
        <Link className="text-brand underline" href="/">
          Back to the start
        </Link>
      </p>
      <ThemeToggle className="mt-4" />
      <SidebarExamples />
    </main>
  );
}

import Link from "next/link";
import { AppShell, Panel, TopBar } from "@toraline.tech/ui";
import { ThemeToggle } from "@toraline.tech/ui/theme";

/**
 * The route /app-shell/mobile-first: AppShell in the layout "mobile-first"
 * (TOR-1374), as wide as the window. Make the window wider than 640 pixels:
 * the top bar, the content and the bar at the bottom stay in a centered
 * column. The bar at the bottom and the round button are small stand-ins with
 * the placement of BottomNav and FloatingActionButton. The page is a Server
 * Component.
 */

function StandInBottomNav() {
  return (
    <nav
      aria-label="Main menu"
      className="fixed inset-x-0 bottom-0 z-20 flex h-[calc(var(--spacing)*14+env(safe-area-inset-bottom))] items-start justify-around border-t border-default bg-surface pt-4 text-sm/5 text-secondary"
    >
      <a href="/app-shell/mobile-first" aria-current="page" className="font-medium text-primary">
        Home
      </a>
      <a href="/app-shell/mobile-first">Library</a>
      <a href="/app-shell/mobile-first">Lists</a>
    </nav>
  );
}

function StandInFloatingActionButton({ aboveBottomNav = false }: { aboveBottomNav?: boolean }) {
  return (
    <button
      type="button"
      aria-label="Add an item"
      className={`fixed end-4 z-30 inline-flex size-14 items-center justify-center rounded-full bg-primary text-2xl text-inverse shadow-lg ${
        aboveBottomNav ? "bottom-[calc(var(--spacing)*18+env(safe-area-inset-bottom))]" : "bottom-4"
      }`}
    >
      +
    </button>
  );
}

export default function MobileFirstPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <AppShell
        layout="mobile-first"
        topBar={<TopBar pageLabel="Home" action={<ThemeToggle />} />}
        phoneNavigation={<StandInBottomNav />}
        floatingAction={<StandInFloatingActionButton />}
      >
        <p>
          <Link className="text-brand underline" href="/app-shell">
            Back to AppShell
          </Link>
        </p>
        {Array.from({ length: 16 }, (_, index) => (
          <Panel key={index} title={`Item ${index + 1}`}>
            <p className="text-sm/5 text-body">Scroll to the end: the last item is above the bar and the button.</p>
          </Panel>
        ))}
      </AppShell>
    </div>
  );
}

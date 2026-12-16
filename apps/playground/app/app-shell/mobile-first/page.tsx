import Link from "next/link";
import { BookOpen, House, List, Plus } from "lucide-react";
import { AppShell, BottomNav, FloatingActionButton, Panel, TopBar } from "@toraline.tech/ui";
import type { BottomNavItem } from "@toraline.tech/ui";
import { ThemeToggle } from "@toraline.tech/ui/theme";

/**
 * The route /app-shell/mobile-first: AppShell in the layout "mobile-first"
 * (TOR-1374), as wide as the window. Make the window wider than 640 pixels:
 * the top bar, the content and the bar at the bottom stay in a centered
 * column, with the library's BottomNav and FloatingActionButton. The page is
 * a Server Component.
 */

const bottomNavItems: BottomNavItem[] = [
  { label: "Home", href: "/app-shell/mobile-first", icon: House },
  { label: "Library", href: "/app-shell/mobile-first?section=library", icon: BookOpen },
  { label: "Lists", href: "/app-shell/mobile-first?section=lists", icon: List },
];

export default async function MobileFirstPage({ searchParams }: { searchParams: Promise<{ section?: string }> }) {
  // Each item of the bar opens this same page with its own "section", so
  // every link works and the current item follows the address.
  const { section } = await searchParams;
  const currentPath = section ? `/app-shell/mobile-first?section=${section}` : "/app-shell/mobile-first";
  const pageLabel = bottomNavItems.find((item) => item.href === currentPath)?.label ?? "Home";
  return (
    <div className="flex min-h-screen flex-col">
      <AppShell
        layout="mobile-first"
        topBar={<TopBar pageLabel={pageLabel} action={<ThemeToggle />} />}
        phoneNavigation={
          <BottomNav
            items={bottomNavItems}
            currentPath={currentPath}
            aria-label="Main menu"
            linkComponent={Link}
          />
        }
        floatingAction={
          <FloatingActionButton icon={Plus} aria-label="Add an item" href="/app-shell/mobile-first" linkComponent={Link} />
        }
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

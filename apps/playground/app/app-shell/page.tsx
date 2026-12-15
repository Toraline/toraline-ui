import Link from "next/link";
import { ThemeToggle } from "@toraline.tech/ui/theme";
import { AppShellExamples } from "./AppShellExamples";

/**
 * The route /app-shell: the frame of a page of an app (OPS-15): AppShell with
 * the side menu, the top bar, the banner and the navigation of a phone, and
 * the parts on their own: ModuleShell, TopBar, SkipLink and OfflineBanner, in
 * every state. This page is a Server Component. The examples are in a Client
 * Component next to it: the menu holds state, and its icons are components
 * that a Server Component cannot give to a component that runs in the browser.
 */
export default function AppShellPage() {
  return (
    <main className="mx-auto max-w-5xl p-8">
      <h1 className="font-heading text-3xl font-semibold text-brand">
        AppShell, ModuleShell, TopBar, SkipLink and OfflineBanner
      </h1>
      <p className="mt-4">
        The frame of a page of an app, after the person signed in. Make the window narrower than
        1024 pixels to see the top bar and the bar at the bottom in the place of the side menu.
        Press Tab inside a shell to see its skip link.
      </p>
      <p className="mt-2">
        <Link className="text-brand underline" href="/">
          Back to the start
        </Link>
      </p>
      <p className="mt-2">
        <Link className="text-brand underline" href="/app-shell/mobile-first">
          The layout &quot;mobile-first&quot;, as wide as the window
        </Link>
      </p>
      <ThemeToggle className="mt-4" />
      <AppShellExamples />
    </main>
  );
}

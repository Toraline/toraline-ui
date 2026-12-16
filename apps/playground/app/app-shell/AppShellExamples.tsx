"use client";

import { useState } from "react";
import type { ComponentProps, ReactNode } from "react";
import { Bell, CalendarDays, ChevronRight, Clock, Ellipsis, Headset, House, Menu, MessageSquarePlus, Plus, Store, User } from "lucide-react";
import {
  AppShell,
  Button,
  Checkbox,
  IconButton,
  ModuleShell,
  NavTree,
  OfflineBanner,
  Panel,
  Sidebar,
  SkipLink,
  TopBar,
  findActiveNavItem,
  mainContentId,
} from "@toraline.tech/ui";
import type { ModuleApp, NavSection } from "@toraline.tech/ui";

/*
 * The examples of /app-shell. This file is a Client Component: the shell
 * holds the state of the menu and of the banner, and the examples hold the
 * current path. The routes of the menu do not exist in this app, so the link
 * component changes the current path in the place of a real navigation. A
 * real app gives usePathname() and the Link of "next/link".
 */

/** The menu of an app with 3 sections, as on the page /sidebar. */
const sections: NavSection[] = [
  {
    id: "general",
    label: "General",
    items: [
      {
        id: "events",
        href: "/events",
        label: "Events",
        icon: CalendarDays,
        children: [{ href: "/events/agenda", label: "Agenda" }],
      },
      {
        id: "support",
        href: "/support",
        label: "Support",
        icon: Headset,
        children: [
          { href: "/support/tickets", label: "Tickets", badge: 2 },
          { href: "/support/new", label: "New ticket" },
        ],
      },
    ],
  },
  {
    id: "prontera",
    label: "Prontera",
    items: [{ id: "timesheets", href: "/hours", label: "Hours", icon: Clock }],
  },
  {
    id: "juno",
    label: "Juno",
    items: [
      {
        id: "juno-management",
        href: "/juno",
        label: "Juno management",
        icon: Store,
        children: [
          { href: "/juno/catalog", label: "Catalog" },
          { href: "/juno/stock", label: "Stock", badge: 3 },
          { href: "/juno/costs", label: "Costs" },
        ],
      },
    ],
  },
];

/** The apps of the module "Juno management", for ModuleShell: the same pages as in the menu, with a description. */
const junoApps: ModuleApp[] = [
  { href: "/juno/catalog", label: "Catalog", description: "The products and their prices." },
  { href: "/juno/stock", label: "Stock", description: "What is in the store today." },
  { href: "/juno/costs", label: "Costs" },
];

/** The logo of the app: a door, drawn with the color of the text. */
function Logo({
  className,
  "aria-hidden": ariaHidden,
}: {
  className?: string;
  "aria-hidden"?: boolean | "true" | "false";
}) {
  return (
    <svg viewBox="0 0 24 32" fill="currentColor" className={className} aria-hidden={ariaHidden}>
      <path d="M3 1h18v30h-4V5H7v26H3z" />
      <circle cx="13.5" cy="18" r="1.5" />
    </svg>
  );
}

/** The actions of the app, at the bottom of the menu and at the right of the top bar. */
const appActions = (
  <>
    <IconButton icon={MessageSquarePlus} size="sm" aria-label="Send feedback" />
    <IconButton icon={Bell} size="sm" aria-label="Notifications" />
  </>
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
      <div className="mt-2">{children}</div>
    </div>
  );
}

/** Holds the current path of one example, and gives the link component that changes it. */
function useRoutes(firstPath: string) {
  const [currentPath, setCurrentPath] = useState(firstPath);
  const RouteLink = ({ href, ...anchorProps }: ComponentProps<"a">) => (
    <a
      {...anchorProps}
      href={href}
      onClick={(event) => {
        event.preventDefault();
        setCurrentPath(href ?? "");
      }}
    />
  );
  return { currentPath, RouteLink };
}

/**
 * The bar at the bottom of a phone, as the app writes it (BottomNav stays in
 * Intraweb): the home page, two modules, and a button that opens the drawer.
 * It is at the bottom of the box of the example, not of the window.
 */
function PhoneBottomBar({
  currentPath,
  linkComponent: RouteLink,
  onOpenMenu,
}: {
  currentPath: string;
  linkComponent: (props: ComponentProps<"a">) => ReactNode;
  onOpenMenu: () => void;
}) {
  const slotClass =
    "flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 font-heading text-xs/4 font-medium text-secondary no-underline aria-[current=page]:text-brand";
  const items = [
    { href: "/", label: "Home", icon: House },
    { href: "/hours", label: "Hours", icon: Clock },
    { href: "/juno/catalog", label: "Juno", icon: Store, current: currentPath.startsWith("/juno") },
  ];
  return (
    <nav aria-label="Modules" className="absolute inset-x-0 bottom-0 z-30 border-t border-default bg-surface">
      <ul className="flex">
        {items.map(({ href, label, icon: Icon, current }) => (
          <li key={href} className="flex flex-1">
            <RouteLink href={href} aria-current={(current ?? currentPath === href) ? "page" : undefined} className={slotClass}>
              <Icon aria-hidden="true" className="size-6" />
              {label}
            </RouteLink>
          </li>
        ))}
        <li className="flex flex-1">
          <button type="button" className={slotClass} onClick={onOpenMenu}>
            <Menu aria-hidden="true" className="size-6" />
            Menu
          </button>
        </li>
      </ul>
    </nav>
  );
}

/** The drawer of a phone, as the app writes it (NavDrawer stays in Intraweb): a panel over the page with every app. */
function PhoneDrawer({
  currentPath,
  linkComponent,
  onClose,
}: {
  currentPath: string;
  linkComponent: (props: ComponentProps<"a">) => ReactNode;
  onClose: () => void;
}) {
  return (
    <div className="absolute inset-0 z-50">
      <button type="button" aria-label="Close the menu" className="absolute inset-0 bg-overlay" onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        className="absolute inset-y-0 left-0 flex w-[min(320px,85%)] flex-col rounded-r-2xl bg-surface shadow-2xl"
      >
        <nav aria-label="Main" className="flex-1 overflow-y-auto px-3 pt-4 pb-4">
          <NavTree sections={sections} currentPath={currentPath} linkComponent={linkComponent} onNavigate={onClose} />
        </nav>
      </div>
    </div>
  );
}

/**
 * A whole shell in a box 640 pixels high. The box is "relative", so the bar
 * at the bottom and the drawer of the example stay inside it. A real app puts
 * them at the bottom of the window ("fixed").
 */
function ShellExample({ firstPath, withBanner = false }: { firstPath: string; withBanner?: boolean }) {
  const { currentPath, RouteLink } = useRoutes(firstPath);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [offline, setOffline] = useState(withBanner);
  const [menuOpen, setMenuOpen] = useState(false);
  const activeItem = findActiveNavItem(sections, currentPath);
  const activePage = activeItem?.children?.find((child) => currentPath === child.href);

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center gap-4">
        <Button variant="secondary" size="sm" onClick={() => setSidebarOpen(!sidebarOpen)}>
          {sidebarOpen ? "Close the menu from outside" : "Open the menu from outside"}
        </Button>
        <Checkbox
          label="No connection: show the banner"
          checked={offline}
          onChange={(event) => setOffline(event.target.checked)}
        />
      </div>
      <div className="relative flex h-160 flex-col overflow-hidden rounded-lg border border-default bg-page">
        <AppShell
          sidebar={
            <Sidebar
              sections={sections}
              currentPath={currentPath}
              linkComponent={RouteLink}
              logo={Logo}
              open={sidebarOpen}
              onOpenChange={setSidebarOpen}
              footer={(open) => <div className={open ? "flex gap-1" : "flex flex-col gap-1"}>{appActions}</div>}
            />
          }
          topBar={
            <TopBar
              moduleLabel={activeItem?.label}
              pageLabel={activePage?.label ?? activeItem?.label ?? (currentPath === "/" ? "Home" : "The app")}
              action={appActions}
            />
          }
          banner={<OfflineBanner offline={offline} />}
          phoneNavigation={
            <>
              <PhoneBottomBar currentPath={currentPath} linkComponent={RouteLink} onOpenMenu={() => setMenuOpen(true)} />
              {menuOpen ? (
                <PhoneDrawer currentPath={currentPath} linkComponent={RouteLink} onClose={() => setMenuOpen(false)} />
              ) : null}
            </>
          }
          // Two shells on one page: each main element needs its own id.
          mainId={`main-${firstPath.replace(/\W/g, "") || "home"}`}
        >
          {currentPath.startsWith("/juno") ? (
            <ModuleShell
              moduleLabel="Juno management"
              apps={junoApps}
              currentPath={currentPath}
              actions={<Button icon={Plus}>New product</Button>}
            >
              <Panel title="Products in the store">
                <p className="text-sm/5 text-body">The content of the page, inside the main element.</p>
              </Panel>
            </ModuleShell>
          ) : (
            <Panel title={activePage?.label ?? activeItem?.label ?? "Home"}>
              <p className="text-sm/5 text-body">The current path: {currentPath}</p>
            </Panel>
          )}
        </AppShell>
      </div>
    </div>
  );
}

export function AppShellExamples() {
  return (
    <>
      <Section title="AppShell">
        <Row label='The whole frame: the menu (controlled: "open" and "onOpenChange"), the top bar under 1024 pixels, the banner when the box is checked, the bar at the bottom and the drawer under 1024 pixels, and a ModuleShell page inside. Press Tab in the box to see the skip link.'>
          <ShellExample firstPath="/juno/stock" />
        </Row>
        <Row label="With the banner from the start, on a page outside a module.">
          <ShellExample firstPath="/hours" withBanner />
        </Row>
      </Section>

      <Section title="ModuleShell">
        <Row label='On a page of the app "Catalog": the name of the module, the title, the description and the actions.'>
          <div className="rounded-lg bg-page p-4">
            <ModuleShell
              moduleLabel="Juno management"
              apps={junoApps}
              currentPath="/juno/catalog/products"
              actions={
                <>
                  <Button variant="secondary">Export</Button>
                  <Button icon={Plus}>New product</Button>
                </>
              }
            >
              <Panel title="Products">
                <p className="text-sm/5 text-body">The content of the page.</p>
              </Panel>
            </ModuleShell>
          </div>
        </Row>
        <Row label='On the app "Costs", which has no description, with no actions.'>
          <div className="rounded-lg bg-page p-4">
            <ModuleShell moduleLabel="Juno management" apps={junoApps} currentPath="/juno/costs" />
          </div>
        </Row>
        <Row label="On the root of the module, which is no app: the title is the name of the module.">
          <div className="rounded-lg bg-page p-4">
            <ModuleShell moduleLabel="Juno management" apps={junoApps} currentPath="/juno" />
          </div>
        </Row>
        <Row label='With no app the person may see ("apps" empty): the message in the place of the module.'>
          <div className="rounded-lg bg-page p-4">
            <ModuleShell moduleLabel="Juno management" apps={[]} currentPath="/juno" />
          </div>
        </Row>
        <Row label="The message in Portuguese.">
          <div className="rounded-lg bg-page p-4">
            <ModuleShell
              moduleLabel="Gestão Juno"
              apps={[]}
              currentPath="/gestao-juno"
              labels={{
                noAccess: (moduleLabel) =>
                  `Você não tem acesso a ${moduleLabel}. Fale com a gestão se achar que é um engano.`,
              }}
            />
          </div>
        </Row>
      </Section>

      <Section title="TopBar">
        <Row label="The names of the module and of the page, with the actions of the app.">
          <div className="max-w-md overflow-hidden rounded-lg border border-default">
            <TopBar moduleLabel="Juno management" pageLabel="Catalog" action={appActions} />
          </div>
        </Row>
        <Row label="The same text for the module and the page: only the page is shown.">
          <div className="max-w-md overflow-hidden rounded-lg border border-default">
            <TopBar moduleLabel="Hours" pageLabel="Hours" />
          </div>
        </Row>
        <Row label="Without a module: the home page.">
          <div className="max-w-md overflow-hidden rounded-lg border border-default">
            <TopBar pageLabel="Home" />
          </div>
        </Row>
        <Row label="Long names in a narrow bar: each one is cut with three dots.">
          <div className="max-w-xs overflow-hidden rounded-lg border border-default">
            <TopBar
              moduleLabel="Management of the services of the providers"
              pageLabel="The history of the hours of every provider of the month"
              action={appActions}
            />
          </div>
        </Row>
        <Row label="A main page of a mobile-first app: a button at the left, no name, the bell and the picture at the right.">
          <div className="max-w-md overflow-hidden rounded-lg border border-default">
            <TopBar
              leading={<IconButton icon={ChevronRight} variant="secondary" size="sm" aria-label="Collections and favorites" />}
              action={
                <>
                  <IconButton icon={Bell} aria-label="Notifications" />
                  <IconButton icon={User} aria-label="Your picture" />
                </>
              }
            />
          </div>
        </Row>
        <Row label="An inside page: the back arrow, the name of the page and the three dots.">
          <div className="max-w-md overflow-hidden rounded-lg border border-default">
            <TopBar
              back={{ label: "Back to Library", href: "#library" }}
              pageLabel="Karma Police"
              action={<IconButton icon={Ellipsis} aria-label="More actions" />}
            />
          </div>
        </Row>
      </Section>

      <Section title="SkipLink">
        <Row label="Hidden until it has the focus: press Tab from the start of the box. A press on it moves the focus to the main element of the box.">
          <div className="grid gap-3 rounded-lg border border-default p-4">
            <SkipLink href="#skip-link-example" />
            <nav aria-label="Example" className="flex gap-3 text-sm/5">
              <a href="#orders" className="text-brand underline">
                Orders
              </a>
              <a href="#clients" className="text-brand underline">
                Clients
              </a>
            </nav>
            <div id="skip-link-example" tabIndex={-1} className="rounded-lg bg-surface p-4 text-sm/5">
              The main element of the box, with tabIndex -1.
            </div>
          </div>
        </Row>
        <Row label={`The texts in Portuguese. The default target is "#${mainContentId}", the id AppShell gives its main element.`}>
          <div className="rounded-lg border border-default p-4">
            <SkipLink labels={{ skipToContent: "Pular para o conteúdo" }} />
            <p className="text-sm/5 text-secondary">Press Tab here.</p>
          </div>
        </Row>
      </Section>

      <Section title="OfflineBanner">
        <Row label='"offline" true: the band in the warning colors.'>
          <OfflineBanner offline />
        </Row>
        <Row label='"offline" false: nothing is rendered.'>
          <OfflineBanner offline={false} />
          <p className="text-sm/5 text-secondary">(nothing above this line)</p>
        </Row>
        <Row label="The texts in Portuguese.">
          <OfflineBanner
            offline
            labels={{
              title: "Sem conexão: só consulta.",
              description:
                "Os dados são os da última vez que cada tela foi aberta; nada pode ser salvo até a internet voltar.",
            }}
          />
        </Row>
      </Section>
    </>
  );
}

"use client";

import { useState } from "react";
import type { ComponentProps, ReactNode } from "react";
import {
  Bell,
  BookOpen,
  CalendarDays,
  Clock,
  Download,
  Headset,
  House,
  List,
  MessageSquarePlus,
  NotebookPen,
  ShoppingCart,
  Store,
  UserRound,
  Users,
} from "lucide-react";
import { BottomNav, Button, IconButton, NavLink, NavTree, Sidebar } from "@toraline.tech/ui";
import type { BottomNavItem, NavSection, SidebarLabels } from "@toraline.tech/ui";

/*
 * The examples of /sidebar. This file is a Client Component: the menu holds
 * state, and the examples hold the current path. The routes of the menu do
 * not exist in this app, so the link component changes the current path in
 * the place of a real navigation. A real app gives usePathname() and the Link
 * of "next/link".
 */

/** The menu of an app with 3 sections. "Hours" has no pages: it is a link. The others are accordions. */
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

const portugueseLabels: Partial<SidebarLabels> = {
  home: "Início",
  navigation: "Principal",
  openMenu: "Abrir menu",
  closeMenu: "Fechar menu",
  withPending: "com pendências",
  pendingCount: (count) => `${count} pendente${count > 1 ? "s" : ""}`,
};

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

/** The bottom of the menu: 3 buttons and the user. While the menu is closed, the name is not shown. */
const footer = (open: boolean) => (
  <>
    <div className={open ? "flex items-center gap-1" : "flex flex-col items-center gap-1"}>
      <IconButton icon={Download} size="sm" aria-label="Install the app" />
      <IconButton icon={MessageSquarePlus} size="sm" aria-label="Send feedback" />
      <IconButton icon={Bell} size="sm" aria-label="Notifications" />
    </div>
    <div className={open ? "flex min-h-12 items-center gap-3 px-2" : "mt-1"}>
      <span className="flex size-8 items-center justify-center rounded-full bg-primary-subtle text-icon-brand">
        <UserRound className="size-5" aria-hidden="true" />
      </span>
      {open ? <span className="font-heading text-sm/5 font-medium text-primary">Ana Souza</span> : null}
    </div>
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

/** A menu in a box 640 pixels high, with the current path beside it. */
function SidebarExample({
  firstPath,
  children,
}: {
  firstPath: string;
  children: (routes: ReturnType<typeof useRoutes>) => ReactNode;
}) {
  const routes = useRoutes(firstPath);
  return (
    <div className="flex h-160 overflow-hidden rounded-lg border border-default bg-page">
      {children(routes)}
      <p className="p-4 text-sm/5 text-secondary">The current path: {routes.currentPath}</p>
    </div>
  );
}

function ControlledSidebar() {
  const [open, setOpen] = useState(false);
  return (
    <div className="grid gap-4">
      <div>
        <Button variant="secondary" onClick={() => setOpen(!open)}>
          {open ? "Close the menu from outside" : "Open the menu from outside"}
        </Button>
      </div>
      <SidebarExample firstPath="/hours">
        {({ currentPath, RouteLink }) => (
          <Sidebar
            sections={sections}
            currentPath={currentPath}
            linkComponent={RouteLink}
            logo={Logo}
            open={open}
            onOpenChange={setOpen}
          />
        )}
      </SidebarExample>
    </div>
  );
}

function NavTreeExample({ firstPath, labels }: { firstPath: string; labels?: Partial<SidebarLabels> }) {
  const { currentPath, RouteLink } = useRoutes(firstPath);
  return (
    <div className="grid w-72 gap-4">
      <div className="rounded-lg border border-default bg-surface p-3">
        <NavTree sections={sections} currentPath={currentPath} linkComponent={RouteLink} labels={labels} />
      </div>
      <p className="text-sm/5 text-secondary">The current path: {currentPath}</p>
    </div>
  );
}

export function SidebarExamples() {
  return (
    <>
      <Section title="Sidebar">
        <Row label='Open (the default), with a footer. "Stock" is the current page.'>
          <SidebarExample firstPath="/juno/stock">
            {({ currentPath, RouteLink }) => (
              <Sidebar
                sections={sections}
                currentPath={currentPath}
                linkComponent={RouteLink}
                logo={Logo}
                footer={footer}
              />
            )}
          </SidebarExample>
        </Row>
        <Row label='Closed ("defaultOpen" false), with a footer. "Juno management" is the current app, with pending items.'>
          <SidebarExample firstPath="/juno/stock">
            {({ currentPath, RouteLink }) => (
              <Sidebar
                sections={sections}
                currentPath={currentPath}
                linkComponent={RouteLink}
                logo={Logo}
                footer={footer}
                defaultOpen={false}
              />
            )}
          </SidebarExample>
        </Row>
        <Row label='Controlled ("open" and "onOpenChange"): the page holds the state, and the button outside changes it too.'>
          <ControlledSidebar />
        </Row>
        <Row label="On the home page, without a logo and without a footer.">
          <SidebarExample firstPath="/">
            {({ currentPath, RouteLink }) => (
              <Sidebar sections={sections} currentPath={currentPath} linkComponent={RouteLink} />
            )}
          </SidebarExample>
        </Row>
        <Row label='The texts in Portuguese, through the prop "labels".'>
          <SidebarExample firstPath="/support/tickets">
            {({ currentPath, RouteLink }) => (
              <Sidebar
                sections={sections}
                currentPath={currentPath}
                linkComponent={RouteLink}
                logo={Logo}
                labels={portugueseLabels}
                defaultOpen={false}
              />
            )}
          </SidebarExample>
        </Row>
      </Section>

      <Section title="NavTree">
        <Row label='On a page of an app: the accordion of "Juno management" is open, with a mark next to "Stock".'>
          <NavTreeExample firstPath="/juno/stock" />
        </Row>
        <Row label="On a path that is in no app: nothing is current, and a closed accordion with pending items shows a dot.">
          <NavTreeExample firstPath="/settings" />
        </Row>
        <Row label="The texts in Portuguese.">
          <NavTreeExample firstPath="/settings" labels={portugueseLabels} />
        </Row>
      </Section>

      <Section title="NavLink">
        <Row label="Not current, current, with a badge, current with a badge, and a long text in a narrow menu.">
          <ul className="w-72 space-y-0.5 rounded-lg border border-default bg-surface p-3">
            <li>
              <NavLink href="/events" label="Events" icon={CalendarDays} />
            </li>
            <li>
              <NavLink href="/hours" label="Hours" icon={Clock} current />
            </li>
            <li>
              <NavLink href="/support" label="Support" icon={Headset} badge={2} />
            </li>
            <li>
              <NavLink href="/juno" label="Juno management" icon={Store} current badge={3} />
            </li>
            <li className="w-48">
              <NavLink href="/providers" label="Management of the services of the providers" icon={Clock} badge={12} />
            </li>
          </ul>
        </Row>
      </Section>

      <Section title="BottomNav">
        <Row label="The bottom menu of a phone with 5 items. Press an item: it becomes the current one, in the pill.">
          <BottomNavExample items={bottomNavItems} firstPath="/" />
        </Row>
        <Row label="3 items, and a long name in the pill, cut at 120 pixels.">
          <BottomNavExample items={shortBottomNavItems} firstPath="/library-and-wish-lists" />
        </Row>
        <Row label="A number at the corner of the icon of the cart. Press the cart: the number stays, in the pill.">
          <BottomNavExample items={cartBottomNavItems} firstPath="/" />
        </Row>
      </Section>
    </>
  );
}

/** The 5 main pages of a mobile-first app. */
const bottomNavItems: BottomNavItem[] = [
  { label: "Home", href: "/", icon: House },
  { label: "Library", href: "/library", icon: BookOpen },
  { label: "Lists", href: "/lists", icon: List },
  { label: "Journal", href: "/journal", icon: NotebookPen },
  { label: "Friends", href: "/friends", icon: Users },
];

const shortBottomNavItems: BottomNavItem[] = [
  { label: "Home", href: "/", icon: House },
  { label: "Library and wish lists", href: "/library-and-wish-lists", icon: BookOpen },
  { label: "Friends", href: "/friends", icon: Users },
];

/** The item "Cart" has a number. */
const cartBottomNavItems: BottomNavItem[] = [
  { label: "Home", href: "/", icon: House },
  { label: "Lists", href: "/lists", icon: List },
  { label: "Cart", href: "/cart", icon: ShoppingCart, count: 3, countLabel: "3 items" },
];

/**
 * The bar in a box of the width of a phone. The box has a "transform", so the
 * fixed bar stays inside it, as it stays inside the screen of a phone.
 */
function BottomNavExample({ items, firstPath }: { items: BottomNavItem[]; firstPath: string }) {
  const { currentPath, RouteLink } = useRoutes(firstPath);
  return (
    <div className="relative h-48 max-w-sm [transform:translateZ(0)] overflow-hidden rounded-lg border border-default bg-page">
      <p className="p-4 text-sm/5 text-secondary">The current path: {currentPath}</p>
      <BottomNav items={items} currentPath={currentPath} aria-label="Main menu" linkComponent={RouteLink} />
    </div>
  );
}

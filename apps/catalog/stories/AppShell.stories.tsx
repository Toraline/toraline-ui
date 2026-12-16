import type { ComponentProps } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
  Bell,
  BookOpen,
  CalendarDays,
  Clock,
  Headset,
  House,
  List,
  Menu,
  MessageSquarePlus,
  NotebookPen,
  Plus,
  Store,
  Users,
} from "lucide-react";
import {
  ActionBar,
  AppShell,
  BottomNav,
  Button,
  FloatingActionButton,
  IconButton,
  ModuleShell,
  NavTree,
  OfflineBanner,
  Panel,
  Sidebar,
  TopBar,
  appShellLayouts,
  findActiveNavItem,
} from "@toraline.tech/ui";
import type { BottomNavItem, ModuleApp, NavSection } from "@toraline.tech/ui";
import { optionList } from "./shared/option-list";

/** The menu of an app with 3 sections, as in the stories of Sidebar. */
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

/** The apps of the module "Juno management", for the ModuleShell page: the same pages as in the menu, with a description. */
const junoApps: ModuleApp[] = [
  { href: "/juno/catalog", label: "Catalog", description: "The products and their prices." },
  { href: "/juno/stock", label: "Stock", description: "What is in the store today." },
  { href: "/juno/costs", label: "Costs" },
];

const currentPath = "/juno/stock";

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

/** The catalog has no routes: a press on a link does nothing. A Next.js app gives the Link of "next/link". */
function StaticLink(anchorProps: ComponentProps<"a">) {
  return <a {...anchorProps} onClick={(event) => event.preventDefault()} />;
}

/** The actions of the app, at the bottom of the menu and at the right of the top bar. */
const appActions = (
  <>
    <IconButton icon={MessageSquarePlus} size="sm" aria-label="Send feedback" />
    <IconButton icon={Bell} size="sm" aria-label="Notifications" />
  </>
);

const activeItem = findActiveNavItem(sections, currentPath);

const topBar = <TopBar moduleLabel={activeItem?.label} pageLabel="Stock" action={appActions} />;

/**
 * The bar at the bottom of a phone, as the app writes it (BottomNav stays in
 * Intraweb): the home page, the main modules, and a button that opens the
 * drawer. It is fixed at the bottom of the window.
 */
function PhoneBottomBar() {
  const slotClass =
    "flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 font-heading text-xs/4 font-medium no-underline aria-[current=page]:text-brand";
  return (
    <nav
      aria-label="Modules"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-default bg-surface pb-[env(safe-area-inset-bottom)]"
    >
      <ul className="flex">
        <li className="flex flex-1">
          <StaticLink href="/" className={`${slotClass} text-secondary`}>
            <House aria-hidden="true" className="size-6" />
            Home
          </StaticLink>
        </li>
        <li className="flex flex-1">
          <StaticLink href="/hours" className={`${slotClass} text-secondary`}>
            <Clock aria-hidden="true" className="size-6" />
            Hours
          </StaticLink>
        </li>
        <li className="flex flex-1">
          <StaticLink href="/juno/catalog" aria-current="page" className={`${slotClass} text-secondary`}>
            <Store aria-hidden="true" className="size-6" />
            Juno
          </StaticLink>
        </li>
        <li className="flex flex-1">
          <button type="button" className={`${slotClass} text-secondary`}>
            <Menu aria-hidden="true" className="size-6" />
            Menu
          </button>
        </li>
      </ul>
    </nav>
  );
}

/**
 * The drawer of a phone, as the app writes it (NavDrawer stays in Intraweb):
 * a panel over the page with every app, from the NavTree of the library.
 */
function PhoneDrawer() {
  return (
    <div className="fixed inset-0 z-50">
      <div aria-hidden="true" className="absolute inset-0 bg-overlay" />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        className="absolute inset-y-0 left-0 flex w-[min(320px,85vw)] flex-col rounded-r-2xl bg-surface shadow-2xl"
      >
        <nav aria-label="Main" className="flex-1 overflow-y-auto px-3 pt-4 pb-4">
          <NavTree sections={sections} currentPath={currentPath} linkComponent={StaticLink} />
        </nav>
      </div>
    </div>
  );
}

/** The content of a page: the header of the module and a card. */
const page = (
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
);

/**
 * The frame of a page of an app, after the person signed in. From 1024
 * pixels: the side menu at the left and the content at its right. Under 1024
 * pixels: the top bar, the content, and the navigation of a phone, which the
 * app gives (a bar at the bottom and a drawer). The skip link is the first
 * element: press Tab with the story focused to see it. The app holds the
 * state of the menu: Intraweb stores it in localStorage, and starts with the
 * menu closed under 1280 pixels.
 */
const meta = {
  title: "Components/AppShell",
  component: AppShell,
  args: {
    sidebar: (
      <Sidebar
        sections={sections}
        currentPath={currentPath}
        linkComponent={StaticLink}
        logo={Logo}
        footer={(open) => <div className={open ? "flex gap-1" : "flex flex-col gap-1"}>{appActions}</div>}
      />
    ),
    topBar,
    children: page,
  },
  argTypes: {
    layout: optionList(appShellLayouts, "inline-radio"),
    // Elements cannot be edited in the panel "Controls".
    sidebar: { control: false },
    topBar: { control: false },
    banner: { control: false },
    phoneNavigation: { control: false },
    floatingAction: { control: false },
    bottomBar: { control: false },
    children: { control: false },
    labels: { control: false },
  },
  parameters: {
    // The shell fills the window, as in an app.
    layout: "fullscreen",
  },
  decorators: [
    (Story) => (
      <div className="flex min-h-screen flex-col bg-page">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof AppShell>;

export default meta;

type Story = StoryObj<typeof meta>;

/** On a desktop screen, with the menu open: the menu at the left, the content at its right. The top bar is hidden. */
export const MenuOpen: Story = {};

/** With the menu closed: only the icons of the menu. The app gives "defaultOpen" false, or "open" false. */
export const MenuClosed: Story = {
  args: {
    sidebar: (
      <Sidebar
        sections={sections}
        currentPath={currentPath}
        linkComponent={StaticLink}
        logo={Logo}
        defaultOpen={false}
        footer={(open) => <div className={open ? "flex gap-1" : "flex flex-col gap-1"}>{appActions}</div>}
      />
    ),
  },
};

/** The prop "banner": the OfflineBanner between the top bar and the content, shown at every width. */
export const WithBanner: Story = {
  args: { banner: <OfflineBanner offline /> },
};

/** On a phone: the top bar at the top, the content, and the bar at the bottom from the prop "phoneNavigation". The menu is hidden. */
export const OnAPhone: Story = {
  args: { phoneNavigation: <PhoneBottomBar /> },
  globals: { viewport: { value: "mobile1", isRotated: false } },
};

/** On a phone with the banner: the band under the top bar. */
export const OnAPhoneWithBanner: Story = {
  args: { phoneNavigation: <PhoneBottomBar />, banner: <OfflineBanner offline /> },
  globals: { viewport: { value: "mobile1", isRotated: false } },
};

/** On a phone with the drawer open: the app renders the drawer in "phoneNavigation" too, over the page. */
export const OnAPhoneWithTheDrawerOpen: Story = {
  args: {
    phoneNavigation: (
      <>
        <PhoneBottomBar />
        <PhoneDrawer />
      </>
    ),
  },
  globals: { viewport: { value: "mobile1", isRotated: false } },
};

/** Without a menu, a top bar and a page: only the skip link and the main element. */
export const Empty: Story = {
  args: {
    sidebar: undefined,
    topBar: undefined,
    children: <p className="text-sm/5 text-body">The content of the page.</p>,
  },
};

/** The prop "mainId": another id for the main element, and the skip link points to it. */
export const WithAnotherMainId: Story = {
  args: { mainId: "page" },
};

/** The text of the skip link in Portuguese, through the prop "labels". The story presses Tab by itself, so the link is shown. */
export const InPortuguese: Story = {
  args: { labels: { skipToContent: "Pular para o conteúdo" } },
  play: async ({ canvasElement }) => {
    await userEvent.tab();
    await expect(within(canvasElement).getByRole("link", { name: "Pular para o conteúdo" })).toHaveFocus();
  },
};

/** The first Tab of the page focuses the skip link, which is then shown in the top left corner. The story presses Tab by itself. */
export const SkipLinkFocused: Story = {
  play: async ({ canvasElement }) => {
    const link = within(canvasElement).getByRole("link", { name: "Skip to content" });
    await userEvent.tab();
    await expect(link).toHaveFocus();
    await expect(link).toBeVisible();
  },
};

/** A press on the skip link moves the focus to the main element, past the menu. The story presses Tab and Enter by itself. */
export const AfterAPressOnTheSkipLink: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.tab();
    await userEvent.keyboard("{Enter}");
    await expect(canvas.getByRole("main")).toHaveFocus();
  },
};

/*
 * The layout "mobile-first", with the library's BottomNav, FloatingActionButton
 * and ActionBar in the slots.
 */

const bottomNavItems: BottomNavItem[] = [
  { label: "Home", href: "/", icon: House },
  { label: "Library", href: "/library", icon: BookOpen },
  { label: "Lists", href: "/lists", icon: List },
  { label: "Journal", href: "/journal", icon: NotebookPen },
  { label: "Friends", href: "/friends", icon: Users },
];

const mobileFirstBottomNav = (
  <BottomNav items={bottomNavItems} currentPath="/" aria-label="Main menu" linkComponent={StaticLink} />
);

const mobileFirstFloatingAction = <FloatingActionButton icon={Plus} aria-label="Add an item" />;

const mobileFirstActionBar = (
  <ActionBar aria-label="Actions of the list">
    <Button icon={Plus}>Add items</Button>
  </ActionBar>
);

const mobileFirstTopBar = <TopBar pageLabel="Home" action={<IconButton icon={Bell} aria-label="Notifications" />} />;

const mobileFirstPage = (
  <>
    {Array.from({ length: 12 }, (_, index) => (
      <Panel key={index} title={`Item ${index + 1}`}>
        <p className="text-sm/5 text-body">An item of the list. The last one is never under the bars.</p>
      </Panel>
    ))}
  </>
);

/**
 * The layout "mobile-first" on a desktop: no side menu; the top bar, the
 * content, the bottom menu and the round button in a centered column of 640
 * pixels, with the color of the page around it.
 */
export const MobileFirst: Story = {
  args: {
    layout: "mobile-first",
    sidebar: undefined,
    topBar: mobileFirstTopBar,
    phoneNavigation: mobileFirstBottomNav,
    floatingAction: mobileFirstFloatingAction,
    children: mobileFirstPage,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const menu = canvas.getByRole("navigation", { name: "Main menu" });
    const button = canvas.getByRole("button", { name: "Add an item" });
    await expect(menu).toBeVisible();
    await expect(button).toBeVisible();
    // AppShell gives the button "aboveBottomNav": it sits above the menu, not on it.
    await expect(button.getBoundingClientRect().bottom).toBeLessThanOrEqual(menu.getBoundingClientRect().top);
  },
};

/** The layout "mobile-first" on a phone: the same parts, as wide as the screen. */
export const MobileFirstOnAPhone: Story = {
  args: MobileFirst.args,
  globals: { viewport: { value: "mobile1", isRotated: false } },
};

/** An inside page of the layout "mobile-first": no bottom menu and no round button; a bar of actions in "bottomBar". */
export const MobileFirstInsidePage: Story = {
  args: {
    layout: "mobile-first",
    sidebar: undefined,
    topBar: <TopBar pageLabel="Books" />,
    bottomBar: mobileFirstActionBar,
    children: mobileFirstPage,
  },
  globals: { viewport: { value: "mobile1", isRotated: false } },
};

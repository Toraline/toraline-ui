import { useState } from "react";
import type { ComponentProps } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import {
  Bell,
  CalendarDays,
  Clock,
  Download,
  Headset,
  MessageSquarePlus,
  Store,
  UserRound,
} from "lucide-react";
import { Button, IconButton, Sidebar } from "@toraline.tech/ui";
import type { NavSection, SidebarProps } from "@toraline.tech/ui";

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
          { href: "/juno/sales", label: "Sales" },
        ],
      },
    ],
  },
];

/** The logo of the app: a door, drawn with the color of the text, as the logo of Intraweb. */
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

/** The bottom of the menu, as an app gives it: 3 buttons and the user. While the menu is closed, the name is not shown. */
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

/**
 * The catalog has no routes. This wrapper stands for the app: it holds the
 * current path, and its link component changes that path on a press, in the
 * place of a real navigation. A Next.js app gives usePathname() and the Link
 * of "next/link". The box is 640 pixels high, so the menu has a height to fill.
 */
function SidebarWithRoutes({ currentPath: firstPath, ...sidebarProps }: SidebarProps) {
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

  return (
    <div className="flex h-160 overflow-hidden rounded-lg border border-default bg-page">
      <Sidebar {...sidebarProps} currentPath={currentPath} linkComponent={RouteLink} />
      <p className="p-4 text-sm/5 text-secondary">The current path: {currentPath}</p>
    </div>
  );
}

/**
 * The side menu of a desktop app. Open (288 pixels wide): the link to the home
 * page, the sections with their apps and pages, and the footer. Closed (80
 * pixels): only the icons, each with a tooltip, linking to the first page of
 * its app. The icons are the ones of the package "lucide-react", which the
 * library does not depend on. The app decides where the menu is shown: Intraweb
 * shows it from 1024 pixels, open from 1280.
 */
const meta = {
  title: "Components/Sidebar",
  component: Sidebar,
  args: {
    sections,
    currentPath: "/juno/stock",
    logo: Logo,
    onOpenChange: fn(),
  },
  argTypes: {
    // Elements and components cannot be edited in the panel "Controls".
    sections: { control: false },
    linkComponent: { control: false },
    logo: { control: false },
    footer: { control: false },
    labels: { control: false },
  },
  render: (args) => <SidebarWithRoutes {...args} />,
} satisfies Meta<typeof Sidebar>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The menu open, on a page of an app: the accordion of "Juno management" is open, and "Stock" is the current page. */
export const Open: Story = {};

/** The menu closed ("defaultOpen" false): only the icons. "Juno management" is the current app, and the dot says it has pending items. */
export const Closed: Story = {
  args: { defaultOpen: false },
};

/** The prop "footer": what the app puts at the bottom, here 3 buttons and the user. */
export const WithFooter: Story = {
  args: { footer },
};

/** The footer while the menu is closed: the function received false, so the name of the user is not shown. */
export const ClosedWithFooter: Story = {
  args: { defaultOpen: false, footer },
};

/** On the home page: the link to the home page is the current one, and no app is marked. */
export const OnTheHomePage: Story = {
  args: { currentPath: "/" },
};

/** On an app without pages: "Hours" is a link, and it is the current one. */
export const OnAnAppWithoutPages: Story = {
  args: { currentPath: "/hours" },
};

/** Without "logo": the link to the home page has only the text. */
export const WithoutLogo: Story = {
  args: { logo: undefined },
};

/** The props "open" and "onOpenChange": the app holds the state. The button outside the menu changes it too. */
export const Controlled: Story = {
  render: function Render(args) {
    const [open, setOpen] = useState(false);
    return (
      <div className="grid gap-4">
        <div>
          <Button variant="secondary" onClick={() => setOpen(!open)}>
            {open ? "Close the menu from outside" : "Open the menu from outside"}
          </Button>
        </div>
        <SidebarWithRoutes {...args} open={open} onOpenChange={setOpen} />
      </div>
    );
  },
};

/** The texts in Portuguese, through the prop "labels". */
export const InPortuguese: Story = {
  args: {
    labels: {
      home: "Início",
      navigation: "Principal",
      openMenu: "Abrir menu",
      closeMenu: "Fechar menu",
      withPending: "com pendências",
      pendingCount: (count) => `${count} pendente${count > 1 ? "s" : ""}`,
    },
  },
};

/** A press on the toggle button closes the menu, and a second press opens it again. The story presses it by itself. */
export const AfterAPressOnTheToggle: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Close menu" }));
    const openButton = canvas.getByRole("button", { name: "Open menu" });
    await expect(openButton).toHaveAttribute("aria-expanded", "false");
    await expect(canvas.queryByRole("heading")).not.toBeInTheDocument();
    await expect(canvas.getByRole("link", { name: "Juno management, with pending items" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    await userEvent.click(openButton);
    await expect(canvas.getByRole("heading", { name: "Juno" })).toBeInTheDocument();
  },
};

/** A press on a page goes to its route, and that page becomes the current one. The story presses "Catalog" by itself. */
export const AfterAPressOnAPage: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("link", { name: "Catalog" }));
    await expect(canvas.getByRole("link", { name: "Catalog" })).toHaveAttribute("aria-current", "page");
    await expect(canvas.getByRole("link", { name: /^Stock/ })).not.toHaveAttribute("aria-current");
    await expect(canvas.getByText("The current path: /juno/catalog")).toBeInTheDocument();
  },
};

/** The state with the keyboard focus on a link of the open menu. */
export const Focused: Story = {
  play: async ({ canvasElement }) => {
    const link = within(canvasElement).getByRole("link", { name: "Hours" });
    link.focus();
    await expect(link).toHaveFocus();
  },
};

/** The state with the keyboard focus on an icon of the closed menu: its tooltip is shown. The story presses Tab by itself, past the home link and the toggle button. */
export const ClosedFocused: Story = {
  args: { defaultOpen: false },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.tab();
    await userEvent.tab();
    await userEvent.tab();
    const link = canvas.getByRole("link", { name: "Events" });
    await expect(link).toHaveFocus();
    // The tooltip is the next element in the <span> of Tooltip. It fades in, so the story waits for it.
    const tooltip = link.parentElement?.querySelector('[role="tooltip"]') as HTMLElement;
    await waitFor(() => expect(tooltip).toBeVisible());
  },
};

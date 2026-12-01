import { useState } from "react";
import type { ComponentProps } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import { CalendarDays, Clock, Headset, Store } from "lucide-react";
import { NavTree } from "@toraline.tech/ui";
import type { NavSection, NavTreeProps } from "@toraline.tech/ui";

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

/**
 * The catalog has no routes. This wrapper stands for the app: it holds the
 * current path, and its link component changes that path on a press, in the
 * place of a real navigation. A Next.js app gives usePathname() and the Link
 * of "next/link". The box is as wide as the open Sidebar.
 */
function NavTreeWithRoutes({ currentPath: firstPath, ...navTreeProps }: NavTreeProps) {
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
    <div className="grid w-72 gap-4">
      <div className="rounded-lg border border-default bg-surface p-3">
        <NavTree {...navTreeProps} currentPath={currentPath} linkComponent={RouteLink} />
      </div>
      <p className="text-sm/5 text-secondary">The current path: {currentPath}</p>
    </div>
  );
}

/**
 * The sections of the menu of a desktop app, each with a title and its apps.
 * An app with pages is an accordion; an app without pages is a link. The
 * accordion of the app of the current page starts open. The Sidebar shows it
 * while the menu is open; a drawer can show it on a small screen. The icons
 * are the ones of the package "lucide-react", which the library does not depend on.
 */
const meta = {
  title: "Components/NavTree",
  component: NavTree,
  args: {
    sections,
    currentPath: "/juno/stock",
    onNavigate: fn(),
  },
  argTypes: {
    // Elements and components cannot be edited in the panel "Controls".
    sections: { control: false },
    linkComponent: { control: false },
    labels: { control: false },
  },
  render: (args) => <NavTreeWithRoutes {...args} />,
} satisfies Meta<typeof NavTree>;

export default meta;

type Story = StoryObj<typeof meta>;

/** On a page of an app: the accordion of "Juno management" is open, with a mark on the guide line next to "Stock", the current page. */
export const Default: Story = {};

/** On an app without pages: "Hours" is a link, and it is the current one. Every accordion is closed. */
export const OnAnAppWithoutPages: Story = {
  args: { currentPath: "/hours" },
};

/** On a path that is in no app: nothing is current. A closed accordion with a page that has pending items shows a dot. */
export const NoCurrentPage: Story = {
  args: { currentPath: "/settings" },
};

/** The texts in Portuguese, through the prop "labels". */
export const InPortuguese: Story = {
  args: {
    currentPath: "/settings",
    labels: {
      withPending: "com pendências",
      pendingCount: (count) => `${count} pendente${count > 1 ? "s" : ""}`,
    },
  },
};

/** A press on the button of an accordion closes it: the pages are hidden, and the dot of the pending items is shown. The story presses it by itself. */
export const AfterAPressOnAnAccordion: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Juno management" }));
    const button = canvas.getByRole("button", { name: "Juno management with pending items" });
    await expect(button).toHaveAttribute("aria-expanded", "false");
    await expect(canvas.queryByRole("link", { name: "Catalog" })).not.toBeInTheDocument();
  },
};

/** The keyboard: Tab reaches the button of an accordion, Enter opens it, and Tab goes on to its pages. The story presses the keys by itself. */
export const Keyboard: Story = {
  args: { currentPath: "/hours" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    canvas.getByRole("button", { name: "Events" }).focus();
    await userEvent.keyboard("{Enter}");
    await expect(canvas.getByRole("button", { name: "Events" })).toHaveAttribute("aria-expanded", "true");
    await userEvent.tab();
    await expect(canvas.getByRole("link", { name: "Agenda" })).toHaveFocus();
    await userEvent.tab({ shift: true });
    await userEvent.keyboard(" ");
    await expect(canvas.getByRole("button", { name: "Events" })).toHaveAttribute("aria-expanded", "false");
  },
};

/** A press on a page goes to its route, and that page becomes the current one. The story presses "Catalog" by itself. */
export const AfterAPressOnAPage: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("link", { name: "Catalog" }));
    await expect(canvas.getByRole("link", { name: "Catalog" })).toHaveAttribute("aria-current", "page");
    await expect(canvas.getByText("The current path: /juno/catalog")).toBeInTheDocument();
  },
};

/** The state with the keyboard focus on the button of an accordion. */
export const Focused: Story = {
  play: async ({ canvasElement }) => {
    const button = within(canvasElement).getByRole("button", { name: "Juno management" });
    button.focus();
    await expect(button).toHaveFocus();
  },
};

import type { Meta, StoryObj } from "@storybook/react-vite";
import { BookOpen, House, List, NotebookPen, Users } from "lucide-react";
import { useState } from "react";
import type { ComponentProps } from "react";
import { expect, userEvent, within } from "storybook/test";
import { BottomNav } from "@toraline.tech/ui";
import type { BottomNavItem } from "@toraline.tech/ui";

/**
 * The menu fixed at the bottom of a phone, with the 3 to 5 main pages of a
 * mobile-first app. In the catalog each story puts it in a box with a
 * "transform", so the fixed bar stays inside the box, as it stays inside the
 * screen of a phone.
 */

const items: BottomNavItem[] = [
  { key: "home", label: "Home", href: "/", icon: House },
  { key: "library", label: "Library", href: "/library", icon: BookOpen },
  { key: "lists", label: "Lists", href: "/lists", icon: List },
  { key: "journal", label: "Journal", href: "/journal", icon: NotebookPen },
  { key: "friends", label: "Friends", href: "/friends", icon: Users },
];

const meta = {
  title: "Components/BottomNav",
  component: BottomNav,
  args: {
    items,
    currentHref: "/",
    label: "Main menu",
  },
  argTypes: {
    items: { control: false },
    linkComponent: { control: false },
  },
  decorators: [
    (Story) => (
      <div className="relative h-48 max-w-sm [transform:translateZ(0)] overflow-hidden rounded-lg border border-default bg-page">
        <p className="p-4 text-sm/5 text-secondary">The content of a page.</p>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof BottomNav>;

export default meta;

type Story = StoryObj<typeof meta>;

/** 5 items, "Home" current: its icon and its name in the pill. The others show only the icon. */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const nav = within(canvasElement).getByRole("navigation", { name: "Main menu" });
    const current = within(nav).getByRole("link", { name: "Home" });
    await expect(current).toHaveAttribute("aria-current", "page");
    await expect(within(nav).getByRole("link", { name: "Library" })).not.toHaveAttribute("aria-current");
  },
};

/** Another page is current: the pill moves to "Lists". */
export const AnotherPage: Story = {
  args: { currentHref: "/lists" },
};

/** 3 items, the fewest the menu is made for. */
export const ThreeItems: Story = {
  args: { items: items.slice(0, 3), currentHref: "/library" },
};

/** A long name in the pill ends with three dots at 120 pixels. A screen reader reads the full name. */
export const LongName: Story = {
  args: {
    items: [items[0]!, { ...items[1]!, label: "Library and wish lists" }, items[4]!],
    currentHref: "/library",
  },
};

/** Tab moves the focus to the links, one after the other. */
export const Focused: Story = {
  play: async ({ canvasElement }) => {
    const nav = within(canvasElement).getByRole("navigation", { name: "Main menu" });
    await userEvent.tab();
    await expect(within(nav).getByRole("link", { name: "Home" })).toHaveFocus();
    await userEvent.tab();
    await expect(within(nav).getByRole("link", { name: "Library" })).toHaveFocus();
  },
};

/** A press on an item makes it the current one. The link component of the story changes the current page in the place of a real navigation. */
export const Navigation: Story = {
  render: function Render(args) {
    const [currentHref, setCurrentHref] = useState(args.currentHref);
    const RouteLink = ({ href, ...anchorProps }: ComponentProps<"a">) => (
      <a
        {...anchorProps}
        href={href}
        onClick={(event) => {
          event.preventDefault();
          setCurrentHref(href);
        }}
      />
    );
    return <BottomNav {...args} currentHref={currentHref} linkComponent={RouteLink} />;
  },
  play: async ({ canvasElement }) => {
    const nav = within(canvasElement).getByRole("navigation", { name: "Main menu" });
    await userEvent.click(within(nav).getByRole("link", { name: "Journal" }));
    await expect(within(nav).getByRole("link", { name: "Journal" })).toHaveAttribute("aria-current", "page");
    await expect(within(nav).getByRole("link", { name: "Home" })).not.toHaveAttribute("aria-current");
  },
};

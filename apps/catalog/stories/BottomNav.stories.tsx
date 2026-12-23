import type { Meta, StoryObj } from "@storybook/react-vite";
import { BookOpen, House, List, LogOut, NotebookPen, ShoppingCart, Users } from "lucide-react";
import { useState } from "react";
import type { ComponentProps } from "react";
import { expect, fn, userEvent, within } from "storybook/test";
import { BottomNav } from "@toraline.tech/ui";
import type { BottomNavItem } from "@toraline.tech/ui";

/**
 * The menu fixed at the bottom of a phone, with the 3 to 5 main pages of a
 * mobile-first app. In the catalog each story puts it in a box with a
 * "transform", so the fixed bar stays inside the box, as it stays inside the
 * screen of a phone.
 */

const items: BottomNavItem[] = [
  { label: "Home", href: "/", icon: House },
  { label: "Library", href: "/library", icon: BookOpen },
  { label: "Lists", href: "/lists", icon: List },
  { label: "Journal", href: "/journal", icon: NotebookPen },
  { label: "Friends", href: "/friends", icon: Users },
];

/** A shop: the item "Cart" with a number at the corner of its icon. */
function shopItems(count: number): BottomNavItem[] {
  return [
    { label: "Home", href: "/", icon: House },
    { label: "Lists", href: "/lists", icon: List },
    {
      label: "Cart",
      href: "/cart",
      icon: ShoppingCart,
      count,
      countLabel: count === 1 ? "1 item" : `${count} items`,
    },
  ];
}

const meta = {
  title: "Components/BottomNav",
  component: BottomNav,
  args: {
    items,
    currentPath: "/",
    "aria-label": "Main menu",
  },
  argTypes: {
    items: { control: false },
    linkComponent: { control: false },
  },
  decorators: [
    // A story with its own boxes has the parameter "phoneBox: false".
    (Story, { parameters }) =>
      parameters.phoneBox === false ? (
        <Story />
      ) : (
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
  args: { currentPath: "/lists" },
};

/** 3 items, the fewest the menu is made for. */
export const ThreeItems: Story = {
  args: { items: items.slice(0, 3), currentPath: "/library" },
};

/** A long name in the pill ends with three dots at 120 pixels. A screen reader reads the full name. */
export const LongName: Story = {
  args: {
    items: [items[0]!, { ...items[1]!, label: "Library and wish lists" }, items[4]!],
    currentPath: "/library",
  },
};

/** The last item has "onClick" in the place of "href": it is a button. It looks like the other items, and it is never the current one. */
export const WithAButton: Story = {
  args: { items: [...items.slice(0, 3), { label: "Log out", icon: LogOut, onClick: fn() }] },
  play: async ({ canvasElement }) => {
    const button = within(canvasElement).getByRole("button", { name: "Log out" });
    const link = within(canvasElement).getByRole("link", { name: "Lists" });
    await expect(button).not.toHaveAttribute("aria-current");
    const look = (element: HTMLElement) => {
      const { width, height } = element.getBoundingClientRect();
      const { color, backgroundColor, borderWidth, borderRadius, boxShadow, outlineStyle, padding } =
        getComputedStyle(element);
      return { width, height, color, backgroundColor, borderWidth, borderRadius, boxShadow, outlineStyle, padding };
    };
    await expect(look(button)).toEqual(look(link));
  },
};

/** The number at the corner of an icon. A screen reader says "Cart, 3 items". */
export const WithCount: Story = {
  args: { items: shopItems(3) },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole("link", { name: "Cart, 3 items" })).toBeVisible();
  },
};

/** The item with the number is the current one: the ring around the number has the color of the pill. */
export const WithCountOnTheCurrentPage: Story = {
  args: { items: shopItems(3), currentPath: "/cart" },
  play: async ({ canvasElement }) => {
    const cart = within(canvasElement).getByRole("link", { name: "Cart, 3 items" });
    await expect(cart).toHaveAttribute("aria-current", "page");
  },
};

/** On a screen of 320 pixels, with 0 (no number), 1, 12 and 128: the items stay in the same place. */
export const Counts: Story = {
  parameters: { layout: "fullscreen", phoneBox: false },
  render: (args) => (
    <div className="flex flex-col gap-4 bg-page">
      {[0, 1, 12, 128].map((count) => (
        <div key={count} className="relative h-14 w-80 [transform:translateZ(0)]">
          <BottomNav {...args} items={shopItems(count)} aria-label={`Main menu, ${count}`} />
        </div>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const carts = within(canvasElement).getAllByRole("link", { name: /^Cart/ });
    const lefts = carts.map(
      (cart) => cart.getBoundingClientRect().left - cart.closest("nav")!.getBoundingClientRect().left,
    );
    await expect(new Set(lefts).size).toBe(1);
    for (const cart of carts) {
      const number = cart.querySelector('[data-slot="count"]');
      const navRight = cart.closest("nav")!.getBoundingClientRect().right;
      if (number) await expect(number.getBoundingClientRect().right).toBeLessThan(navRight);
    }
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
    const [currentPath, setCurrentPath] = useState(args.currentPath);
    const RouteLink = ({ href, ...anchorProps }: ComponentProps<"a">) => (
      <a
        {...anchorProps}
        href={href}
        onClick={(event) => {
          event.preventDefault();
          setCurrentPath(href);
        }}
      />
    );
    return <BottomNav {...args} currentPath={currentPath} linkComponent={RouteLink} />;
  },
  play: async ({ canvasElement }) => {
    const nav = within(canvasElement).getByRole("navigation", { name: "Main menu" });
    await userEvent.click(within(nav).getByRole("link", { name: "Journal" }));
    await expect(within(nav).getByRole("link", { name: "Journal" })).toHaveAttribute("aria-current", "page");
    await expect(within(nav).getByRole("link", { name: "Home" })).not.toHaveAttribute("aria-current");
  },
};

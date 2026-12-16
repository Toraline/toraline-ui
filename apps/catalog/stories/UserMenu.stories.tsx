import type { CSSProperties } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Bell, CircleUserRound, LogOut, Palette } from "lucide-react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { page as browserPage } from "vitest/browser";
import { UserMenu } from "@toraline.tech/ui";
import type { UserMenuItem } from "@toraline.tech/ui";

/** A picture drawn by the catalog itself, so the story needs no network. */
const picture =
  "data:image/svg+xml," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><rect width="96" height="96" fill="#5b8def"/><circle cx="48" cy="38" r="18" fill="#fde68a"/><ellipse cx="48" cy="86" rx="30" ry="22" fill="#fde68a"/></svg>',
  );

/** The links go to a part of this page, so a press does not leave the story. */
const items: UserMenuItem[] = [
  { key: "account", label: "My account", href: "#account", icon: CircleUserRound },
  { key: "appearance", label: "Appearance", href: "#appearance", icon: Palette },
  { key: "notifications", label: "Notifications", href: "#notifications", icon: Bell },
  { key: "sign-out", label: "Sign out", icon: LogOut, onSelect: fn(), dividerBefore: true },
];

// The menu sits above the page content. This space keeps an open menu inside the story.
const roomForTheMenu: CSSProperties = {
  display: "flex",
  justifyContent: "flex-start",
  paddingBlockEnd: "calc(var(--spacing) * 64)",
};

/** The menu is rendered in <body>, outside the element of the story. */
const getPage = (canvasElement: HTMLElement) => within(canvasElement.ownerDocument.body);

/**
 * The avatar of the person who is signed in, as a button that opens a menu
 * with their name, the links of their personal area and "Sign out". The app
 * Intraweb shows it at the bottom of the side menu. The menu opens under the
 * button, above it when there is no room, and stays inside the window. The
 * icons are the ones of the package "lucide-react", which the library does
 * not depend on.
 */
const meta = {
  title: "Components/UserMenu",
  component: UserMenu,
  args: {
    name: "Ana Souza",
    description: "Level 3 · 120 z",
    items,
  },
  argTypes: {
    // Elements and lists cannot be edited in the panel "Controls".
    badge: { control: false },
    items: { control: false },
    linkComponent: { control: false },
    labels: { control: false },
  },
  decorators: [(Story) => <div style={roomForTheMenu}>{Story()}</div>],
} satisfies Meta<typeof UserMenu>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The state "closed": the avatar alone, as in the collapsed side menu of Intraweb. */
export const Closed: Story = {};

/** The state "open". The story presses the button by itself. The focus is on the first item. */
export const Open: Story = {
  play: async ({ canvasElement }) => {
    const page = getPage(canvasElement);
    await userEvent.click(page.getByRole("button", { name: /^Menu of Ana Souza/ }));
    await expect(page.getByRole("menu", { name: "Menu of Ana Souza" })).toBeVisible();
    await waitFor(() => expect(page.getByRole("menuitem", { name: "My account" })).toHaveFocus());
  },
};

/** The keyboard: the Down arrow opens the menu, the arrows move, and Escape closes it and gives the focus back. */
export const Keyboard: Story = {
  play: async ({ canvasElement }) => {
    const page = getPage(canvasElement);
    const trigger = page.getByRole("button", { name: /^Menu of Ana Souza/ });
    trigger.focus();
    await userEvent.keyboard("{ArrowDown}");
    await waitFor(() => expect(page.getByRole("menuitem", { name: "My account" })).toHaveFocus());
    await userEvent.keyboard("{ArrowDown}");
    await expect(page.getByRole("menuitem", { name: "Appearance" })).toHaveFocus();
    await userEvent.keyboard("{End}");
    await expect(page.getByRole("menuitem", { name: "Sign out" })).toHaveFocus();
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(page.queryByRole("menu")).toBeNull());
    await expect(trigger).toHaveFocus();
  },
};

/** The prop "showName": the name and the description next to the avatar, as in the open side menu of Intraweb. The button is as wide as its container. */
export const WithName: Story = {
  args: { showName: true },
  decorators: [(Story) => <div style={{ ...roomForTheMenu, width: 240 }}>{Story()}</div>],
};

/** The prop "showName", open. */
export const WithNameOpen: Story = {
  args: { showName: true },
  decorators: WithName.decorators,
  play: Open.play,
};

/** The prop "src": the picture of the person, on the button and in the header of the menu. */
export const WithPicture: Story = {
  args: { src: picture },
  play: Open.play,
};

/** The prop "badge": the level at the corner of the avatar. It is shown only while "showName" is false. */
export const WithBadge: Story = {
  args: { badge: 3 },
};

/** No description: the button is named "Menu of Ana Souza", and the header has only the name. */
export const WithoutDescription: Story = {
  args: { description: undefined },
  play: Open.play,
};

/** An action that cannot be chosen. It can get the focus, and its hint says why. */
export const DisabledAction: Story = {
  args: {
    items: [
      ...items.slice(0, 3),
      {
        key: "sign-out",
        label: "Sign out",
        icon: LogOut,
        onSelect: fn(),
        disabled: true,
        hint: "You are offline.",
        dividerBefore: true,
      },
    ],
  },
  play: Open.play,
};

/** The state "disabled": the button cannot be pressed. */
export const Disabled: Story = {
  args: { disabled: true },
};

/** A long name and a long description in a narrow side menu: the texts are cut with "…", in the button and in the header. */
export const LongContent: Story = {
  args: {
    name: "Ana Maria da Conceição de Souza e Silva",
    description: "Level 12 · 1,234,567 z · 3 titles",
    showName: true,
  },
  decorators: WithName.decorators,
  play: async ({ canvasElement }) => {
    const page = getPage(canvasElement);
    await userEvent.click(page.getByRole("button", { name: /^Menu of Ana Maria/ }));
    await expect(page.getByRole("menu", { name: /^Menu of Ana Maria/ })).toBeVisible();
    await waitFor(() => expect(page.getByRole("menuitem", { name: "My account" })).toHaveFocus());
  },
};

/** The prop "labels": the name of the menu in the language of the app. */
export const Labels: Story = {
  args: { labels: { menu: (name) => `Menu de ${name}` } },
  play: async ({ canvasElement }) => {
    const page = getPage(canvasElement);
    await userEvent.click(page.getByRole("button", { name: "Menu de Ana Souza, Level 3 · 120 z" }));
    await expect(page.getByRole("menu", { name: "Menu de Ana Souza" })).toBeVisible();
  },
};

/** Near the bottom of the window: the menu opens above the button and stays inside the window. */
export const NearTheEdge: Story = {
  decorators: [
    (Story) => <div style={{ position: "fixed", insetBlockEnd: 8, insetInlineStart: 8 }}>{Story()}</div>,
  ],
  play: async ({ canvasElement }) => {
    const page = getPage(canvasElement);
    const trigger = page.getByRole("button", { name: /^Menu of Ana Souza/ });
    await userEvent.click(trigger);
    const menu = page.getByRole("menu");
    await waitFor(() => expect(page.getByRole("menuitem", { name: "My account" })).toHaveFocus());
    const menuBox = menu.getBoundingClientRect();
    await expect(menuBox.bottom).toBeLessThanOrEqual(trigger.getBoundingClientRect().top);
    await expect(menuBox.left).toBeGreaterThanOrEqual(0);
    await expect(menuBox.top).toBeGreaterThanOrEqual(0);
  },
};

/**
 * In the tests of the catalog the window is wider than 768 pixels: the phone
 * stories make it a phone (390 by 844 pixels, an iPhone 13) before the press,
 * and give it its size back at the end. In Storybook itself there is no test
 * browser to resize; the viewport "mobile1" of the story is the phone.
 */
async function asAPhone(check: () => Promise<void>) {
  // Outside a Vitest test the browser page is not there.
  if ((browserPage as typeof browserPage | null) === null) {
    await check();
    return;
  }
  const width = window.innerWidth;
  const height = window.innerHeight;
  await browserPage.viewport(390, 844);
  try {
    await check();
  } finally {
    await browserPage.viewport(width, height);
  }
}

/**
 * On a phone, a press opens a Sheet: the large avatar, the name and the
 * description, then one row per item. The links have a chevron, "Sign out"
 * has none. The story presses the button by itself.
 */
export const OnAPhone: Story = {
  args: { src: picture, description: "@ana.souza" },
  globals: { viewport: { value: "mobile1", isRotated: false } },
  play: async ({ canvasElement }) =>
    asAPhone(async () => {
      const page = getPage(canvasElement);
      await userEvent.click(page.getByRole("button", { name: /^Menu of Ana Souza/ }));
      const sheet = page.getByRole("dialog", { name: "Ana Souza" });
      await expect(sheet).toBeVisible();
      await expect(within(sheet).getByRole("link", { name: "My account" })).toBeVisible();
      await expect(within(sheet).getByRole("button", { name: "Sign out" })).toBeVisible();
    }),
};

/** On a phone, a disabled action is a row with half of its opacity and its hint as the second line. It can get the focus. */
export const OnAPhoneDisabledAction: Story = {
  args: {
    items: [
      items[0]!,
      { key: "export", label: "Export my data", icon: Bell, onSelect: fn(), disabled: true, hint: "Only on a computer" },
      items[3]!,
    ],
  },
  globals: { viewport: { value: "mobile1", isRotated: false } },
  play: async ({ canvasElement }) =>
    asAPhone(async () => {
      const page = getPage(canvasElement);
      await userEvent.click(page.getByRole("button", { name: /^Menu of Ana Souza/ }));
      const row = within(page.getByRole("dialog")).getByRole("button", { name: /Export my data/ });
      await expect(row).toHaveAttribute("aria-disabled", "true");
      await expect(page.getByText("Only on a computer")).toBeVisible();
    }),
};

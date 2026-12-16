import type { CSSProperties } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Copy, Pencil, Trash2 } from "lucide-react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { page as browserPage } from "vitest/browser";
import { ActionMenu, actionMenuTriggers } from "@toraline.tech/ui";
import { optionList } from "./shared/option-list";

const items = [
  { key: "edit", label: "Edit", icon: Pencil, onSelect: fn() },
  { key: "copy", label: "Copy", icon: Copy, onSelect: fn() },
  { key: "delete", label: "Delete", icon: Trash2, onSelect: fn() },
];

// The menu sits above the page content. This space keeps an open menu inside the story.
const roomForTheMenu: CSSProperties = {
  display: "flex",
  justifyContent: "center",
  paddingBlockEnd: "calc(var(--spacing) * 44)",
};

/** The menu is rendered in <body>, outside the element of the story. */
const getPage = (canvasElement: HTMLElement) => within(canvasElement.ownerDocument.body);

/**
 * A button that opens a menu of actions, for example the actions of one row of
 * a table. The menu opens under the button, above it when there is no room,
 * and stays inside the window. The icons are the ones of the package
 * "lucide-react", which the library does not depend on.
 */
const meta = {
  title: "Overlays/ActionMenu",
  component: ActionMenu,
  args: {
    items,
    "aria-label": "Actions of Ana",
  },
  argTypes: {
    trigger: optionList(actionMenuTriggers, "inline-radio"),
  },
  decorators: [(Story) => <div style={roomForTheMenu}>{Story()}</div>],
} satisfies Meta<typeof ActionMenu>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The state "closed": the small button with 3 dots. */
export const Closed: Story = {};

/** The state "open". The story presses the button by itself. The focus is on the first action. */
export const Open: Story = {
  play: async ({ canvasElement }) => {
    const page = getPage(canvasElement);
    await userEvent.click(page.getByRole("button", { name: "Actions of Ana" }));
    await expect(page.getByRole("menu", { name: "Actions of Ana" })).toBeVisible();
    await waitFor(() => expect(page.getByRole("menuitem", { name: "Edit" })).toHaveFocus());
  },
};

/** The keyboard: the Down arrow opens the menu, the arrows move, and Escape closes it and gives the focus back. */
export const Keyboard: Story = {
  play: async ({ canvasElement }) => {
    const page = getPage(canvasElement);
    const trigger = page.getByRole("button", { name: "Actions of Ana" });
    trigger.focus();
    await userEvent.keyboard("{ArrowDown}");
    await waitFor(() => expect(page.getByRole("menuitem", { name: "Edit" })).toHaveFocus());
    await userEvent.keyboard("{ArrowDown}");
    await expect(page.getByRole("menuitem", { name: "Copy" })).toHaveFocus();
    await userEvent.keyboard("{End}");
    await expect(page.getByRole("menuitem", { name: "Delete" })).toHaveFocus();
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(page.queryByRole("menu")).toBeNull());
    await expect(trigger).toHaveFocus();
  },
};

/** The trigger "button": a small button with a text and an arrow. The story opens the menu. */
export const ButtonTrigger: Story = {
  args: { trigger: "button", children: "Actions", "aria-label": "Actions of Ana" },
  play: Open.play,
};

/** An action that cannot be chosen. It can get the focus, and its hint says why. */
export const DisabledAction: Story = {
  args: {
    items: [
      items[0],
      { key: "delete", label: "Delete", icon: Trash2, onSelect: fn(), disabled: true, hint: "Ana has open orders." },
    ] as typeof items,
  },
  play: Open.play,
};

/** The state "disabled": the button cannot be pressed. */
export const Disabled: Story = {
  args: { disabled: true },
};

/** Actions with no icon, and a long text. */
export const LongContent: Story = {
  args: {
    items: [
      { key: "edit", label: "Edit", onSelect: fn() },
      { key: "move", label: "Move the client to the list of clients that pay at the end of the month", onSelect: fn() },
    ],
  },
  play: Open.play,
};

/** Near the bottom and the right edge of the window: the menu opens above the button and stays inside the window. */
export const NearTheEdge: Story = {
  decorators: [
    (Story) => (
      <div style={{ position: "fixed", insetBlockEnd: 8, insetInlineEnd: 8 }}>{Story()}</div>
    ),
  ],
  play: async ({ canvasElement }) => {
    const page = getPage(canvasElement);
    const trigger = page.getByRole("button", { name: "Actions of Ana" });
    await userEvent.click(trigger);
    const menu = page.getByRole("menu");
    await waitFor(() => expect(page.getByRole("menuitem", { name: "Edit" })).toHaveFocus());
    const menuBox = menu.getBoundingClientRect();
    await expect(menuBox.bottom).toBeLessThanOrEqual(trigger.getBoundingClientRect().top);
    await expect(menuBox.right).toBeLessThanOrEqual(window.innerWidth);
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
 * On a phone, a press opens a Sheet with one row per action, its icon in a
 * box of 32 pixels, and the visible title of "sheetTitle". A disabled action
 * can get the focus and shows its hint. The story presses the button by itself.
 */
export const OnAPhone: Story = {
  args: {
    "aria-label": "Options of the collection Records",
    sheetTitle: "Collection options",
    items: [
      items[0]!,
      items[1]!,
      { key: "archive", label: "Archive", icon: Trash2, onSelect: fn(), disabled: true, hint: "Only the owner can archive" },
    ],
  },
  globals: { viewport: { value: "mobile1", isRotated: false } },
  play: async ({ canvasElement }) =>
    asAPhone(async () => {
      const page = getPage(canvasElement);
      await userEvent.click(page.getByRole("button", { name: "Options of the collection Records" }));
      const sheet = page.getByRole("dialog", { name: "Collection options" });
      await expect(sheet).toBeVisible();
      await expect(within(sheet).getByRole("button", { name: "Edit" })).toBeVisible();
      await expect(within(sheet).getByRole("button", { name: /Archive/ })).toHaveAttribute("aria-disabled", "true");
      await expect(within(sheet).getByText("Only the owner can archive")).toBeVisible();
    }),
};

/**
 * On a phone, with no "sheetTitle": the title of the Sheet is "aria-label",
 * read by a screen reader and not shown. The list starts under the close
 * button, so the first action is never under it.
 */
export const OnAPhoneWithoutTitle: Story = {
  globals: { viewport: { value: "mobile1", isRotated: false } },
  play: async ({ canvasElement }) =>
    asAPhone(async () => {
      const page = getPage(canvasElement);
      await userEvent.click(page.getByRole("button", { name: "Actions of Ana" }));
      const sheet = page.getByRole("dialog", { name: "Actions of Ana" });
      await expect(sheet).toBeVisible();
      const close = within(sheet).getByRole("button", { name: "Close" }).getBoundingClientRect();
      const first = within(sheet).getByRole("button", { name: "Edit" }).getBoundingClientRect();
      await expect(first.top).toBeGreaterThanOrEqual(close.bottom);
    }),
};

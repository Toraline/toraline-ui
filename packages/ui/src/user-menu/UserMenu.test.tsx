// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef, useState } from "react";
import type { ComponentProps } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, test, vi } from "vitest";
import { Modal } from "../modal/index";
import { UserMenu } from "./index";
import type { UserMenuItem, UserMenuProps } from "./index";

afterEach(cleanup);

/** A small icon component, with the props an icon of "lucide-react" accepts. */
function UserIcon(props: { className?: string; "aria-hidden"?: boolean | "true" | "false" }) {
  return (
    <svg {...props} data-testid="icon" viewBox="0 0 24 24">
      <circle cx="12" cy="8" r="4" />
    </svg>
  );
}

/** A link component that does not leave the page, as the Link of Next.js would in an app. */
function AppLink({ href, onClick, ...anchorProps }: ComponentProps<"a">) {
  return (
    <a
      {...anchorProps}
      href={`/app${href}`}
      data-app-link=""
      onClick={(event) => {
        event.preventDefault();
        onClick?.(event);
      }}
    />
  );
}

const makeItems = () => {
  const signOut = vi.fn();
  const items: UserMenuItem[] = [
    { key: "account", label: "My account", href: "/personal/account", icon: UserIcon },
    { key: "appearance", label: "Appearance", href: "/personal/appearance" },
    { key: "sign-out", label: "Sign out", onSelect: signOut, dividerBefore: true },
  ];
  return { items, signOut };
};

const renderMenu = (props: Partial<UserMenuProps> = {}) => {
  const { items, signOut } = makeItems();
  const result = render(
    <>
      <button>Before</button>
      <UserMenu name="Ana Souza" description="Level 3" items={items} linkComponent={AppLink} {...props} />
      <button>After</button>
    </>,
  );
  return { items, signOut, ...result };
};

const getTrigger = () => screen.getByRole("button", { name: /^Menu of Ana Souza/ });
const getMenu = () => screen.getByRole("menu", { name: "Menu of Ana Souza" });
const queryMenu = () => screen.queryByRole("menu");
const getItem = (name: string) => screen.getByRole("menuitem", { name });

describe("UserMenu", () => {
  test("renders a round button with the avatar, named for a screen reader, with the menu closed", () => {
    renderMenu();
    const trigger = screen.getByRole("button", { name: "Menu of Ana Souza, Level 3" });
    expect(trigger.tagName).toBe("BUTTON");
    expect(trigger.getAttribute("type")).toBe("button");
    expect(trigger.getAttribute("aria-haspopup")).toBe("menu");
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    expect(trigger.hasAttribute("aria-controls")).toBe(false);
    expect(trigger.className.split(" ")).toContain("rounded-full");
    // The avatar is decoration: the name is in the button's name.
    const avatar = trigger.querySelector('[data-size="md"]');
    expect(avatar?.getAttribute("aria-hidden")).toBe("true");
    expect(avatar?.textContent).toBe("AS");
    expect(trigger.textContent).toBe("ASMenu of Ana Souza, Level 3");
    expect(queryMenu()).toBeNull();
  });

  test("with no description, the button has only the name of the menu", () => {
    renderMenu({ description: undefined });
    expect(screen.getByRole("button", { name: "Menu of Ana Souza" })).toBeDefined();
  });

  test("src: the avatar shows the picture", () => {
    renderMenu({ src: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg'/%3E" });
    expect(getTrigger().querySelector("img")?.getAttribute("alt")).toBe("");
  });

  test("badge: a small text at the corner of the avatar, hidden from a screen reader", () => {
    renderMenu({ badge: 3 });
    const badge = getTrigger().querySelector('[data-slot="badge"]');
    expect(badge?.textContent).toBe("3");
    expect(badge?.getAttribute("aria-hidden")).toBe("true");
    expect(screen.getByRole("button", { name: "Menu of Ana Souza, Level 3" })).toBeDefined();
  });

  test("showName: the name and the description are shown next to the avatar, and the badge is not", () => {
    renderMenu({ badge: 3, showName: true });
    const trigger = getTrigger();
    expect(trigger.className.split(" ")).toContain("w-full");
    expect(trigger.className.split(" ")).not.toContain("rounded-full");
    expect(trigger.querySelector('[data-slot="name"]')?.textContent).toBe("Ana Souza");
    expect(trigger.querySelector('[data-slot="description"]')?.textContent).toBe("Level 3");
    expect(trigger.querySelector('[data-slot="texts"]')?.getAttribute("aria-hidden")).toBe("true");
    expect(trigger.querySelector('[data-slot="badge"]')).toBeNull();
  });

  test("a click opens the menu in <body>, with the header and the items, and moves the focus to the first item", async () => {
    const user = userEvent.setup();
    renderMenu();
    await user.click(getTrigger());

    const menu = getMenu();
    expect(menu.parentElement).toBe(document.body);
    expect(getTrigger().getAttribute("aria-expanded")).toBe("true");
    expect(getTrigger().getAttribute("aria-controls")).toBe(menu.id);
    expect(menu.className.split(" ")).not.toContain("invisible");
    const header = menu.querySelector('[data-slot="header"]');
    expect(header?.querySelector('[data-slot="name"]')?.textContent).toBe("Ana Souza");
    expect(header?.querySelector('[data-slot="description"]')?.textContent).toBe("Level 3");
    expect(within(menu).getAllByRole("menuitem").map((item) => item.textContent)).toEqual([
      "My account",
      "Appearance",
      "Sign out",
    ]);
    expect(document.activeElement).toBe(getItem("My account"));

    await user.click(getTrigger());
    expect(queryMenu()).toBeNull();
    expect(getTrigger().getAttribute("aria-expanded")).toBe("false");
  });

  test("a link is rendered with linkComponent, with its href; an action is a button", async () => {
    const user = userEvent.setup();
    renderMenu();
    await user.click(getTrigger());
    const link = getItem("My account");
    expect(link.tagName).toBe("A");
    expect(link.getAttribute("href")).toBe("/app/personal/account");
    expect(link.hasAttribute("data-app-link")).toBe(true);
    expect(link.getAttribute("data-slot")).toBe("item");
    expect(link.getAttribute("tabindex")).toBe("-1");
    const action = getItem("Sign out");
    expect(action.tagName).toBe("BUTTON");
    expect(action.getAttribute("type")).toBe("button");
  });

  test("with no linkComponent, a link is an <a>", async () => {
    const user = userEvent.setup();
    renderMenu({ linkComponent: undefined });
    await user.click(getTrigger());
    const link = getItem("My account");
    expect(link.tagName).toBe("A");
    expect(link.getAttribute("href")).toBe("/personal/account");
  });

  test("dividerBefore: the item starts a new group, with a line above it", async () => {
    const user = userEvent.setup();
    renderMenu();
    await user.click(getTrigger());
    const groups = within(getMenu()).getAllByRole("group");
    expect(groups).toHaveLength(2);
    expect(groups[0]?.className.split(" ")).not.toContain("border-t");
    expect(groups[1]?.className.split(" ")).toContain("border-t");
    expect(within(groups[1] as HTMLElement).getByRole("menuitem", { name: "Sign out" })).toBeDefined();
  });

  test("an icon of an item is drawn by the library and hidden from a screen reader", async () => {
    const user = userEvent.setup();
    renderMenu();
    await user.click(getTrigger());
    const icon = screen.getByTestId("icon");
    expect(icon.getAttribute("aria-hidden")).toBe("true");
    expect(icon.getAttribute("class")).toBe("size-4 shrink-0 text-icon");
    expect(getItem("My account").contains(icon)).toBe(true);
  });

  test.each([
    ["{Enter}", "My account"],
    [" ", "My account"],
    ["{ArrowDown}", "My account"],
    ["{ArrowUp}", "Sign out"],
  ])("the keyboard: the key %s opens the menu with the focus on an item", async (key, focused) => {
    const user = userEvent.setup();
    renderMenu();
    getTrigger().focus();
    await user.keyboard(key);
    expect(getMenu()).toBeDefined();
    expect(document.activeElement).toBe(getItem(focused));
  });

  test("the keyboard: the arrow keys move between items and go around; Home and End", async () => {
    const user = userEvent.setup();
    renderMenu();
    await user.click(getTrigger());
    await user.keyboard("{ArrowDown}");
    expect(document.activeElement).toBe(getItem("Appearance"));
    await user.keyboard("{ArrowDown}{ArrowDown}");
    expect(document.activeElement).toBe(getItem("My account"));
    await user.keyboard("{ArrowUp}");
    expect(document.activeElement).toBe(getItem("Sign out"));
    await user.keyboard("{Home}");
    expect(document.activeElement).toBe(getItem("My account"));
    await user.keyboard("{End}");
    expect(document.activeElement).toBe(getItem("Sign out"));
  });

  test("the keyboard: a letter moves the focus to the next item that starts with it", async () => {
    const user = userEvent.setup();
    renderMenu();
    await user.click(getTrigger());
    await user.keyboard("s");
    expect(document.activeElement).toBe(getItem("Sign out"));
    await user.keyboard("a");
    expect(document.activeElement).toBe(getItem("Appearance"));
  });

  test.each(["{Enter}", " "])(
    "the keyboard: the key %s chooses the action, closes the menu and gives the focus back",
    async (key) => {
      const user = userEvent.setup();
      const { signOut } = renderMenu();
      await user.click(getTrigger());
      await user.keyboard("{End}");
      await user.keyboard(key);
      expect(signOut).toHaveBeenCalledTimes(1);
      expect(queryMenu()).toBeNull();
      expect(document.activeElement).toBe(getTrigger());
    },
  );

  test.each(["{Enter}", " "])("the keyboard: the key %s chooses a link and closes the menu", async (key) => {
    const user = userEvent.setup();
    const onFollow = vi.fn();
    function Link({ onClick, ...anchorProps }: ComponentProps<"a">) {
      return (
        <a
          {...anchorProps}
          onClick={(event) => {
            event.preventDefault();
            onFollow(anchorProps.href);
            onClick?.(event);
          }}
        />
      );
    }
    renderMenu({ linkComponent: Link });
    await user.click(getTrigger());
    await user.keyboard("{ArrowDown}");
    await user.keyboard(key);
    expect(onFollow).toHaveBeenCalledWith("/personal/appearance");
    expect(queryMenu()).toBeNull();
  });

  test("a click on a link closes the menu; a click on an action chooses it and closes the menu", async () => {
    const user = userEvent.setup();
    const { signOut } = renderMenu();
    await user.click(getTrigger());
    await user.click(getItem("My account"));
    expect(queryMenu()).toBeNull();
    await user.click(getTrigger());
    await user.click(getItem("Sign out"));
    expect(signOut).toHaveBeenCalledTimes(1);
    expect(queryMenu()).toBeNull();
  });

  test("the keyboard: Escape closes the menu and gives the focus back to the button", async () => {
    const user = userEvent.setup();
    const { signOut } = renderMenu();
    await user.click(getTrigger());
    await user.keyboard("{Escape}");
    expect(queryMenu()).toBeNull();
    expect(document.activeElement).toBe(getTrigger());
    expect(signOut).not.toHaveBeenCalled();
  });

  test("the keyboard: Tab closes the menu and moves the focus to the next element of the page", async () => {
    const user = userEvent.setup();
    renderMenu();
    await user.click(getTrigger());
    await user.tab();
    expect(queryMenu()).toBeNull();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "After" }));
  });

  test("the items of the menu are not in the Tab order", async () => {
    const user = userEvent.setup();
    renderMenu();
    await user.click(getTrigger());
    for (const item of screen.getAllByRole("menuitem")) {
      expect(item.getAttribute("tabindex")).toBe("-1");
    }
  });

  test("a press outside the menu closes it, and the focus is not moved", async () => {
    const user = userEvent.setup();
    renderMenu();
    await user.click(getTrigger());
    await user.click(screen.getByRole("button", { name: "Before" }));
    expect(queryMenu()).toBeNull();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Before" }));
  });

  test("a disabled action can get the focus, says why, and cannot be chosen", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(
      <UserMenu
        name="Ana Souza"
        items={[
          { key: "account", label: "My account", href: "/personal/account" },
          { key: "sign-out", label: "Sign out", onSelect, disabled: true, hint: "You are offline." },
        ]}
      />,
    );
    await user.click(getTrigger());
    const item = getItem("Sign out");
    expect(item.getAttribute("aria-disabled")).toBe("true");
    expect(item.getAttribute("title")).toBe("You are offline.");
    expect(getItem("My account").hasAttribute("aria-disabled")).toBe(false);

    await user.keyboard("{ArrowDown}");
    expect(document.activeElement).toBe(item);
    await user.keyboard("{Enter}");
    await user.click(item);
    expect(onSelect).not.toHaveBeenCalled();
    expect(queryMenu()).not.toBeNull();
  });

  test("labels: an app gives the name of the menu in its language", async () => {
    const user = userEvent.setup();
    renderMenu({ labels: { menu: (name) => `Menu de ${name}` } });
    const trigger = screen.getByRole("button", { name: "Menu de Ana Souza, Level 3" });
    await user.click(trigger);
    expect(screen.getByRole("menu", { name: "Menu de Ana Souza" })).toBeDefined();
  });

  test("the name of the button is a hidden text, not an aria-label, so it cannot differ from the visible text", () => {
    renderMenu({ showName: true });
    const trigger = getTrigger();
    expect(trigger.hasAttribute("aria-label")).toBe(false);
    const label = trigger.querySelector('[data-slot="label"]');
    expect(label?.className).toBe("sr-only");
    expect(label?.textContent).toBe("Menu of Ana Souza, Level 3");
  });

  test("disabled: the button is disabled and the menu does not open", async () => {
    const user = userEvent.setup();
    renderMenu({ disabled: true });
    expect(getTrigger().hasAttribute("disabled")).toBe(true);
    await user.click(getTrigger());
    expect(queryMenu()).toBeNull();
  });

  test("with no item, it renders nothing", () => {
    const { container } = render(<UserMenu name="Ana Souza" items={[]} />);
    expect(container.innerHTML).toBe("");
  });

  test("puts the app's className on the button after the library's classes, passes other attributes, and ref points to it", () => {
    const ref = createRef<HTMLButtonElement>();
    renderMenu({ ref, className: "mt-4 rounded-md", "data-testid": "trigger" } as Partial<UserMenuProps>);
    expect(ref.current).toBe(getTrigger());
    expect(ref.current).toBe(screen.getByTestId("trigger"));
    const classes = getTrigger().className.split(" ");
    expect(classes.slice(-2)).toEqual(["mt-4", "rounded-md"]);
    // The app's "rounded-md" replaces the library's "rounded-full".
    expect(classes).not.toContain("rounded-full");
  });

  test("the closed menu renders on the server", () => {
    const { items } = makeItems();
    const html = renderToString(<UserMenu name="Ana Souza" description="Level 3" items={items} />);
    expect(html).toContain('aria-haspopup="menu"');
    expect(html).toContain('<span class="sr-only" data-slot="label">Menu of Ana Souza, Level 3</span>');
    expect(html).not.toContain('role="menu"');
  });
});

describe("UserMenu inside a Modal", () => {
  function ModalWithMenu() {
    const [isOpen, setIsOpen] = useState(true);
    const { items } = makeItems();
    return isOpen ? (
      <Modal title="Account" onClose={() => setIsOpen(false)}>
        <UserMenu name="Ana Souza" items={items} linkComponent={AppLink} />
      </Modal>
    ) : null;
  }

  test("Escape closes only the menu; a second Escape closes the Modal", async () => {
    const user = userEvent.setup();
    render(<ModalWithMenu />);
    await user.click(getTrigger());
    expect(document.activeElement).toBe(getItem("My account"));

    await user.keyboard("{Escape}");
    expect(queryMenu()).toBeNull();
    expect(screen.queryByRole("dialog")).not.toBeNull();
    expect(document.activeElement).toBe(getTrigger());

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});

/** Makes the window a phone (narrower than 768 pixels) for window.matchMedia. */
function setPhone() {
  window.matchMedia = vi.fn().mockImplementation((query: string) => ({
    matches: true,
    media: query,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  })) as unknown as typeof window.matchMedia;
}

describe("UserMenu on a phone", () => {
  afterEach(() => {
    // @ts-expect-error jsdom has no matchMedia: the other tests run without it, as a desktop.
    delete window.matchMedia;
  });

  test("a press opens a Sheet, not the menu, named by the person", async () => {
    setPhone();
    renderMenu();
    const user = userEvent.setup();
    await user.click(getTrigger());
    expect(screen.queryByRole("menu")).toBeNull();
    const sheet = screen.getByRole("dialog", { name: "Ana Souza" });
    expect(sheet.getAttribute("aria-modal")).toBe("true");
    expect(getTrigger().getAttribute("aria-expanded")).toBe("true");
  });

  test("the header has the large avatar, the name and the description", async () => {
    setPhone();
    renderMenu();
    await userEvent.setup().click(getTrigger());
    const header = screen.getByRole("dialog").querySelector('[data-slot="sheet-header"]') as HTMLElement;
    expect(header.querySelector('[data-size="lg"]')).not.toBeNull();
    expect(within(header).getByText("Ana Souza")).toBeDefined();
    expect(within(header).getByText("Level 3")).toBeDefined();
  });

  test("the rows: links with a chevron, an action without one, a line before a group", async () => {
    setPhone();
    renderMenu();
    await userEvent.setup().click(getTrigger());
    const sheet = screen.getByRole("dialog");
    const link = within(sheet).getByRole("link", { name: "My account" });
    expect(link.getAttribute("href")).toBe("/app/personal/account");
    expect(link.getAttribute("data-size")).toBe("sm");
    expect(link.querySelector('[data-slot="chevron"]')).not.toBeNull();
    const signOut = within(sheet).getByRole("button", { name: "Sign out" });
    expect(signOut.querySelector('[data-slot="chevron"]')).toBeNull();
    const groups = sheet.querySelectorAll('[data-slot="sheet-group"]');
    expect(groups).toHaveLength(2);
    expect(groups[1]?.className).toContain("border-t");
  });

  test("an action closes the Sheet, gives the focus back to the button and runs", async () => {
    setPhone();
    const { signOut } = renderMenu();
    const user = userEvent.setup();
    await user.click(getTrigger());
    await user.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Sign out" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(signOut).toHaveBeenCalledTimes(1);
    expect(document.activeElement).toBe(getTrigger());
  });

  test("a link closes the Sheet", async () => {
    setPhone();
    renderMenu();
    const user = userEvent.setup();
    await user.click(getTrigger());
    await user.click(within(screen.getByRole("dialog")).getByRole("link", { name: "Appearance" }));
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  test("a disabled action is a row that cannot be pressed, with its hint as the second line", async () => {
    setPhone();
    const onSelect = vi.fn();
    renderMenu({
      items: [{ key: "export", label: "Export", onSelect, disabled: true, hint: "Only on a computer" }],
    });
    await userEvent.setup().click(getTrigger());
    const sheet = screen.getByRole("dialog");
    const row = within(sheet).getByRole("button", { name: /Export/ });
    expect(row.getAttribute("aria-disabled")).toBe("true");
    expect(within(row).getByText("Only on a computer")).toBeDefined();
    const user = userEvent.setup();
    row.focus();
    expect(document.activeElement).toBe(row);
    await user.click(row);
    expect(onSelect).not.toHaveBeenCalled();
    expect(screen.getByRole("dialog")).toBeDefined();
  });

  test("Escape closes the Sheet and gives the focus back to the button", async () => {
    setPhone();
    renderMenu();
    const user = userEvent.setup();
    await user.click(getTrigger());
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement).toBe(getTrigger());
  });

  test('the button says aria-haspopup="dialog" on a phone, and "menu" on the server', () => {
    setPhone();
    renderMenu();
    expect(getTrigger().getAttribute("aria-haspopup")).toBe("dialog");
    const { items } = makeItems();
    expect(renderToString(<UserMenu name="Ana Souza" items={items} />)).toContain('aria-haspopup="menu"');
  });

  test("the Down arrow on the button opens the Sheet too", async () => {
    setPhone();
    renderMenu();
    const user = userEvent.setup();
    getTrigger().focus();
    await user.keyboard("{ArrowDown}");
    expect(screen.getByRole("dialog", { name: "Ana Souza" })).toBeDefined();
  });
});

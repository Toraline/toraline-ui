"use client";

import { useEffect, useId, useState } from "react";
import type { ComponentProps, ElementType, KeyboardEvent, ReactNode } from "react";
import { createPortal } from "react-dom";
import { useAnchoredPanel } from "../anchored-panel/use-anchored-panel.js";
import { Avatar } from "../avatar/Avatar.js";
import { ListItem } from "../list-item/ListItem.js";
import { classNames } from "../shared/class-names.js";
import { focusRingClass } from "../shared/focus-ring.js";
import type { IconComponent } from "../shared/icon.js";
import { menuClass, menuFocusTargetOfKey } from "../shared/menu/Menu.js";
import type { MenuFocusTarget } from "../shared/menu/Menu.js";
import { mergeRefs } from "../shared/merge-refs.js";
import { OVERLAY_PANEL_ATTRIBUTE } from "../shared/overlay/use-overlay-layer.js";
import { isPhoneWidth } from "../shared/phone.js";
import { Sheet } from "../sheet/Sheet.js";

/*
 * The classes are the ones of the UserMenu of the app Intraweb
 * (features/personal/components/user-menu.tsx). The look of the menu is the
 * one of the menu that SplitButton and ActionMenu share (shared/menu/Menu.tsx),
 * and the keyboard follows the same pattern of the WAI-ARIA Authoring
 * Practices Guide (https://www.w3.org/WAI/ARIA/apg/patterns/menubar/). The
 * list is written here, because the shared menu has no link, no header and no
 * group.
 */

/** The button with the avatar alone: a circle, so the focus ring is round. */
const triggerClass = classNames("relative rounded-full", focusRingClass);

/** The button with the avatar, the name and the description next to it (showName). */
const triggerWithNameClass = classNames(
  "flex w-full min-w-0 items-center gap-3 rounded-lg p-1.5 text-start motion-safe:transition-colors hover:bg-subtle",
  focusRingClass,
);

/** The avatar and the badge on it. */
const pictureClass = "relative shrink-0";

/**
 * The badge at the bottom right corner of the avatar: a small pill in the
 * brand color, with a ring in the color of the surface so it stands out from
 * the avatar. The text has the values of Intraweb's text style "label-sm".
 */
const badgeClass =
  "absolute -right-1 -bottom-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 font-heading text-xs/4 font-medium text-inverse ring-2 ring-(color:--bg-surface)";

/** The name and the description next to the avatar, and in the header of the menu. */
const textsClass = "min-w-0 flex-1";
/** The name: the values of Intraweb's text style "label". */
const nameClass = "block truncate font-heading text-sm/5 font-medium text-primary";
const descriptionClass = "block truncate text-sm text-secondary";

/** The menu is rendered in <body> with a fixed position, so a side panel that scrolls does not cut it. */
const menuPlaceClass = "fixed z-50 w-64";

/** The header of the menu: the avatar, the name and the description, above a line. */
const headerClass = "flex items-center gap-3 border-b border-subtle px-3 pt-2 pb-3";

/**
 * One item. The item under the pointer and the item that has the keyboard
 * focus have a quiet background. The focus ring is drawn inside the item,
 * because the items touch each other. An action that cannot be chosen
 * (aria-disabled) has half of its opacity and no background.
 */
const itemClass = classNames(
  "flex w-full items-center gap-2 px-3 py-2 text-start font-body text-sm text-body",
  "hover:bg-subtle focus:bg-subtle",
  focusRingClass,
  "focus-visible:-outline-offset-2",
  "aria-disabled:cursor-not-allowed aria-disabled:opacity-50 aria-disabled:hover:bg-transparent",
);

/** The icon of an item: 16 pixels, in the color of an icon. */
const itemIconClass = "size-4 shrink-0 text-icon";

/** The classes of a group of items: the first group, a group after a line, and the last group after a line. */
const groupClass = (index: number, count: number) => {
  if (index === 0) {
    return "py-1";
  }
  return index === count - 1 ? "border-t border-subtle pt-1" : "border-t border-subtle py-1";
};

/** The header of the Sheet on a phone: the large avatar, with the name and the description under it, centered. */
const sheetHeaderClass = "flex flex-col items-center gap-1 pb-4 text-center";
const sheetNameClass = "mt-2 font-heading text-base/6 font-medium text-primary";
const sheetDescriptionClass = "text-sm text-secondary";

/** A group of rows of the Sheet. A group after a line starts with the line. */
const sheetGroupClass = (index: number) => (index === 0 ? "" : "mt-2 border-t border-subtle pt-2");

/** A disabled action of the Sheet: shown with half of its opacity, with its hint as the second line. */
const sheetDisabledRowClass = "opacity-50";

type UserMenuItemBase = {
  /** A value that is different for each item of one menu. */
  key: string;
  /** The text of the item. */
  label: ReactNode;
  /** An icon shown before the text: a component that draws an <svg>. It is decoration: a screen reader skips it. */
  icon?: IconComponent;
  /** true: a line is drawn above the item, so it starts a new group. Intraweb draws one above "Sign out". */
  dividerBefore?: boolean;
};

/** A link of the menu: a page of the app. */
export type UserMenuLink = UserMenuItemBase & {
  /** The address of the page. The item is rendered with "linkComponent". */
  href: string;
  onSelect?: never;
  disabled?: never;
  hint?: never;
};

/** An action of the menu, for example "Sign out". */
export type UserMenuAction = UserMenuItemBase & {
  /** Called when a person chooses the action. */
  onSelect: () => void;
  /** true: the action is shown and cannot be chosen. */
  disabled?: boolean;
  /** Why the action cannot be chosen. A screen reader says it, and the pointer over the action shows it. */
  hint?: string;
  href?: never;
};

/** One item of the menu: a link, or an action. */
export type UserMenuItem = UserMenuLink | UserMenuAction;

/** The texts of the component. An app gives its own in the prop "labels". */
export type UserMenuLabels = {
  /** The name of the button and of the menu for a screen reader. Default: "Menu of Ana Souza". */
  menu: (name: string) => string;
};

const defaultLabels: UserMenuLabels = {
  menu: (name) => `Menu of ${name}`,
};

export type UserMenuProps = Omit<ComponentProps<"button">, "children" | "aria-label"> & {
  /** The name of the person. It is in the header of the menu, in the name of the button, and gives the initials of the avatar. */
  name: string;
  /** A second line under the name, for example the level of the person. It is also in the name of the button. */
  description?: string;
  /** The address of the picture of the person. When missing or empty, the avatar shows the initials. */
  src?: string;
  /** A short text at the corner of the avatar, for example the level. Shown only while "showName" is false. */
  badge?: ReactNode;
  /** true: the name and the description are shown next to the avatar, and the button is as wide as its container. When missing: false. */
  showName?: boolean;
  /** The items of the menu, in the order they are shown. With no item, the component renders nothing. */
  items: readonly UserMenuItem[];
  /**
   * The component that renders a link. It receives "href", "className",
   * "role", "tabIndex", "onClick", "data-slot" and "children". When missing:
   * "a". A Next.js app gives the Link of "next/link".
   */
  linkComponent?: ElementType;
  /** The texts. Each one that is missing has its English default. */
  labels?: Partial<UserMenuLabels>;
};

/** The name of the button for a screen reader: the name of the menu, and the description after a comma. */
const triggerNameOf = (menuName: string, description: string | undefined) =>
  description === undefined || description === "" ? menuName : `${menuName}, ${description}`;

/**
 * The avatar of the person who is signed in, as a button that opens a menu
 * with their name, the links of their personal area and an action such as
 * "Sign out". Intraweb shows it at the bottom of the side menu.
 *
 * - The menu opens under the button, lined up to its left edge. It opens
 *   above when there is no room below, and stays inside the window.
 * - Keyboard, on the button: Enter, Space and Down arrow open the menu with
 *   the focus on the first item; Up arrow opens it with the focus on the last.
 * - Keyboard, in the menu: the arrows move between items and go around, Home
 *   and End go to the first and the last, a letter goes to the next item that
 *   starts with it, Enter and Space choose the item, Escape closes the menu
 *   and gives the focus back to the button, Tab closes the menu.
 * - A press outside the menu closes it.
 * - On a phone (narrower than 768 pixels at the moment of the press), the
 *   items open in a Sheet instead: a header with the large avatar, the name
 *   and the description, then one row per item (a ListItem of the size
 *   "sm"). A link has a chevron, an action has none, a disabled action shows
 *   its hint as its second line. A press on a row closes the Sheet. The
 *   Sheet is a dialog: Tab stays inside, Escape and the dark layer close it,
 *   and the focus goes back to the button.
 * - Screen reader: the name of the button is "labels.menu(name)" and the
 *   description after a comma ("Menu of Ana Souza, Level 3"), written in a
 *   hidden text inside the button. The avatar, the badge and the visible
 *   texts of "showName" are decoration (aria-hidden): the name has them already.
 *   The button has no aria-label, so the visible text and the name cannot differ
 *   for a speech-input tool (WCAG 2.5.3).
 * - "disabled" disables the button. "className", every other prop and "ref" go to the button.
 */
export function UserMenu({
  name,
  description,
  src,
  badge,
  showName = false,
  items,
  linkComponent: LinkComponent = "a",
  labels: givenLabels,
  className,
  onClick,
  onKeyDown,
  ref,
  ...buttonProps
}: UserMenuProps) {
  const { open, toggle, show, close, triggerRef, panelRef, panelStyle, placed, handleEscape } =
    useAnchoredPanel({ align: "left" });
  const menuId = useId();
  // Which item gets the focus when the menu opens.
  const [focusOnOpen, setFocusOnOpen] = useState<MenuFocusTarget>("first");
  // On a phone the items open in a Sheet. The width is read at the press.
  const [sheetOpen, setSheetOpen] = useState(false);
  const labels = { ...defaultLabels, ...givenLabels };

  const getItems = () =>
    Array.from(panelRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? []);

  const focusItem = (index: number) => {
    const elements = getItems();
    if (elements.length > 0) {
      // The index goes around: after the last item comes the first.
      elements[(index + elements.length) % elements.length]?.focus();
    }
  };

  // After the menu is on the page and placed, move the focus into it.
  useEffect(() => {
    if (placed) {
      focusItem(focusOnOpen === "first" ? 0 : -1);
    }
    // Runs only when the menu becomes placed.
  }, [placed]);

  if (items.length === 0) {
    return null;
  }

  const menuName = labels.menu(name);

  const handleTriggerKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    onKeyDown?.(event);
    const focusTarget = menuFocusTargetOfKey(event.key);
    if (focusTarget !== undefined) {
      event.preventDefault();
      if (isPhoneWidth()) {
        setSheetOpen(true);
        return;
      }
      setFocusOnOpen(focusTarget);
      show();
    }
  };

  const closeSheet = () => setSheetOpen(false);

  const handleMenuKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") {
      handleEscape(event);
      return;
    }
    if (event.key === "Tab") {
      // The focus goes back to the button first. The browser then moves it
      // to the element after or before that button.
      close({ restoreFocus: true });
      return;
    }
    const elements = getItems();
    const currentIndex = elements.findIndex((element) => element === document.activeElement);
    const targets: Record<string, number> = {
      ArrowDown: currentIndex + 1,
      ArrowUp: currentIndex - 1,
      Home: 0,
      End: -1,
    };
    const targetIndex = targets[event.key];
    if (targetIndex !== undefined) {
      event.preventDefault();
      focusItem(targetIndex);
    } else if (event.key === " " && document.activeElement instanceof HTMLAnchorElement) {
      // Space chooses a link, as it chooses an action. The browser does it only for a button.
      event.preventDefault();
      document.activeElement.click();
    } else if (event.key.length === 1 && event.key !== " " && !event.ctrlKey && !event.metaKey) {
      // A letter: go to the next item whose text starts with it.
      const letter = event.key.toLowerCase();
      for (let step = 1; step <= elements.length; step += 1) {
        const index = (currentIndex + step) % elements.length;
        const text = elements[index]?.textContent ?? "";
        if (text.trim().toLowerCase().startsWith(letter)) {
          focusItem(index);
          break;
        }
      }
    }
  };

  const handleAction = (action: UserMenuAction) => {
    if (action.disabled === true) {
      return;
    }
    close({ restoreFocus: true });
    action.onSelect();
  };

  // The items, cut into groups where an item has "dividerBefore".
  const groups: UserMenuItem[][] = [];
  for (const item of items) {
    if (item.dividerBefore === true || groups.length === 0) {
      groups.push([]);
    }
    groups[groups.length - 1]?.push(item);
  }

  const renderItem = (item: UserMenuItem) => {
    const Icon = item.icon;
    const icon = Icon === undefined ? null : <Icon aria-hidden="true" className={itemIconClass} />;
    if (item.href !== undefined) {
      return (
        <LinkComponent
          key={item.key}
          href={item.href}
          role="menuitem"
          tabIndex={-1}
          className={itemClass}
          data-slot="item"
          onClick={() => close()}
        >
          {icon}
          {item.label}
        </LinkComponent>
      );
    }
    return (
      <button
        key={item.key}
        type="button"
        role="menuitem"
        tabIndex={-1}
        aria-disabled={item.disabled === true ? true : undefined}
        title={item.disabled === true ? item.hint : undefined}
        className={itemClass}
        data-slot="item"
        onClick={() => handleAction(item)}
      >
        {icon}
        {item.label}
      </button>
    );
  };

  const renderSheetRow = (item: UserMenuItem) => {
    if (item.href !== undefined) {
      return (
        <li key={item.key}>
          <ListItem
            size="sm"
            title={item.label}
            icon={item.icon}
            href={item.href}
            linkComponent={LinkComponent}
            onClick={closeSheet}
            data-slot="sheet-item"
          />
        </li>
      );
    }
    if (item.disabled === true) {
      return (
        <li key={item.key}>
          <ListItem
            size="sm"
            title={item.label}
            meta={item.hint}
            icon={item.icon}
            aria-disabled="true"
            className={sheetDisabledRowClass}
            data-slot="sheet-item"
          />
        </li>
      );
    }
    const action = item;
    return (
      <li key={item.key}>
        <ListItem
          size="sm"
          title={item.label}
          icon={item.icon}
          chevron={false}
          onClick={() => {
            closeSheet();
            action.onSelect();
          }}
          data-slot="sheet-item"
        />
      </li>
    );
  };

  return (
    <>
      <button
        type="button"
        {...buttonProps}
        ref={mergeRefs(triggerRef, ref)}
        aria-haspopup="menu"
        aria-expanded={open || sheetOpen}
        aria-controls={open ? menuId : undefined}
        className={classNames(showName ? triggerWithNameClass : triggerClass, className)}
        data-slot="trigger"
        onClick={(event) => {
          onClick?.(event);
          if (isPhoneWidth()) {
            close();
            setSheetOpen(true);
            return;
          }
          setFocusOnOpen("first");
          toggle();
        }}
        onKeyDown={handleTriggerKeyDown}
      >
        <span className={pictureClass} data-slot="picture">
          <Avatar name={name} src={src} />
          {badge !== undefined && badge !== null && !showName ? (
            <span aria-hidden="true" className={badgeClass} data-slot="badge">
              {badge}
            </span>
          ) : null}
        </span>
        <span className="sr-only" data-slot="label">
          {triggerNameOf(menuName, description)}
        </span>
        {showName ? (
          <span aria-hidden="true" className={textsClass} data-slot="texts">
            <span className={nameClass} data-slot="name">
              {name}
            </span>
            {description !== undefined && description !== "" ? (
              <span className={descriptionClass} data-slot="description">
                {description}
              </span>
            ) : null}
          </span>
        ) : null}
      </button>
      {open
        ? createPortal(
            <div
              ref={panelRef}
              id={menuId}
              role="menu"
              aria-label={menuName}
              style={panelStyle}
              className={classNames(menuClass, menuPlaceClass, !placed && "invisible")}
              data-slot="menu"
              // A click in the menu is not a click behind a Modal or a Drawer, and the focus may be in it.
              {...{ [OVERLAY_PANEL_ATTRIBUTE]: "" }}
              onKeyDown={handleMenuKeyDown}
            >
              <div className={headerClass} data-slot="header">
                <Avatar name={name} src={src} />
                <span className={textsClass}>
                  <span className={nameClass} data-slot="name">
                    {name}
                  </span>
                  {description !== undefined && description !== "" ? (
                    <span className={descriptionClass} data-slot="description">
                      {description}
                    </span>
                  ) : null}
                </span>
              </div>
              {groups.map((group, index) => (
                <div
                  key={group[0]?.key}
                  role="group"
                  className={groupClass(index, groups.length)}
                  data-slot="group"
                >
                  {group.map(renderItem)}
                </div>
              ))}
            </div>,
            document.body,
          )
        : null}
      {sheetOpen ? (
        <Sheet title={name} hideTitle onClose={closeSheet} data-slot="sheet">
          <div className={sheetHeaderClass} data-slot="sheet-header">
            <Avatar name={name} src={src} size="lg" />
            <span className={sheetNameClass} data-slot="sheet-name">
              {name}
            </span>
            {description !== undefined && description !== "" ? (
              <span className={sheetDescriptionClass} data-slot="sheet-description">
                {description}
              </span>
            ) : null}
          </div>
          {groups.map((group, index) => (
            <ul key={group[0]?.key} className={sheetGroupClass(index)} data-slot="sheet-group">
              {group.map(renderSheetRow)}
            </ul>
          ))}
        </Sheet>
      ) : null}
    </>
  );
}

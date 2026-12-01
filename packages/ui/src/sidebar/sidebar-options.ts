import type { IconComponent } from "../shared/icon.js";

/*
 * The shape of the menu of a desktop app, and the functions that read it.
 * This file has no "use client", so a Server Component can read the values
 * and the functions. The shape is the one of the app Intraweb
 * (features/auth/nav-items.ts), without the fields that only the app reads
 * (a description, the permissions).
 */

/** A page of an app: one link inside the accordion of the app. */
export type NavChild = {
  /** The address of the page. It is also the name no other page of the app has. */
  href: string;
  /** The text of the link. */
  label: string;
  /** The pending items of the page. The menu shows the number when it is more than 0. */
  badge?: number;
};

/** An app of the menu: a link, or an accordion with its pages when it has "children". */
export type NavItem = {
  /** The name no other item of the menu has. Two items may share the same address. */
  id: string;
  /** The address of the app. With "children", the closed menu links to the first page instead. */
  href: string;
  /** The text of the item. */
  label: string;
  /** The icon of the item: a component the app gives, for example an icon of "lucide-react". */
  icon: IconComponent;
  /** The pages of the app. With one or more, the item is an accordion in the open menu. */
  children?: readonly NavChild[];
};

/** A section of the menu: a title and its apps. */
export type NavSection = {
  /** The name no other section has. */
  id: string;
  /** The title of the section, shown in capital letters. */
  label: string;
  /** The apps of the section. */
  items: readonly NavItem[];
};

/** true when "href" is the current path, or when the current path is under it ("/orders" is active on "/orders/12"). */
export function isNavPathActive(currentPath: string, href: string): boolean {
  return currentPath === href || currentPath.startsWith(`${href}/`);
}

/** true when one page of the item has pending items. */
export function navItemHasPending(item: NavItem): boolean {
  return item.children?.some((child) => (child.badge ?? 0) > 0) ?? false;
}

/** The address the closed menu links to: the first page of the item, or the item itself. */
export function navItemPrimaryHref(item: NavItem): string {
  return item.children?.[0]?.href ?? item.href;
}

/**
 * The item of the current path: the one whose address, or whose page's
 * address, is the longest start of the current path. "/hours/providers" is
 * the item "Providers", not the item "Hours". undefined when no item matches.
 */
export function findActiveNavItem(
  sections: readonly NavSection[],
  currentPath: string,
): NavItem | undefined {
  let best: NavItem | undefined;
  let bestLength = 0;
  for (const section of sections) {
    for (const item of section.items) {
      const hrefs = [item.href, ...(item.children ?? []).map((child) => child.href)];
      for (const href of hrefs) {
        if (isNavPathActive(currentPath, href) && href.length > bestLength) {
          best = item;
          bestLength = href.length;
        }
      }
    }
  }
  return best;
}

/** The texts of NavLink. An app gives its own in the prop "labels". */
export type NavLinkLabels = {
  /** What the number of the badge means, for a screen reader: for example "3 pending". */
  pendingCount: (count: number) => string;
};

/** The texts of NavTree. */
export type NavTreeLabels = NavLinkLabels & {
  /** Said after the name of a closed accordion that has a page with pending items. */
  withPending: string;
};

/** The texts of Sidebar. */
export type SidebarLabels = NavTreeLabels & {
  /** The text of the link to the first page of the app. */
  home: string;
  /** The name of the navigation region for a screen reader. */
  navigation: string;
  /** The name of the button that opens the menu, shown while it is closed. */
  openMenu: string;
  /** The name of the button that closes the menu, shown while it is open. */
  closeMenu: string;
};

/** The texts in English. */
export const defaultSidebarLabels: SidebarLabels = {
  pendingCount: (count) => `${count} pending`,
  withPending: "with pending items",
  home: "Home",
  navigation: "Main",
  openMenu: "Open menu",
  closeMenu: "Close menu",
};

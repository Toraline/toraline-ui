/** The parts of a link item that say on which routes it is the current one. */
export type RouteItem = {
  /** The address of the route. */
  href: string;
  /** true: the item is current only on its own route. When missing or false, also on every route under it. */
  exact?: boolean;
};

/**
 * true when the item is the one of the current page: its own route, or a
 * route under it ("/orders" is current on "/orders/12") unless it is "exact".
 * TabNav and BottomNav use it.
 */
export function isCurrentRoute(item: RouteItem, currentPath: string): boolean {
  if (currentPath === item.href) {
    return true;
  }
  return item.exact !== true && currentPath.startsWith(`${item.href}/`);
}

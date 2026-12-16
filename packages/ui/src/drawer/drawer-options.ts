/**
 * The list of the sides of Drawer.
 * It is in a file with no "use client", so a Server Component can read it.
 */

/** The side of the window the panel opens from. The default is "right". */
export const drawerSides = ["right", "left"] as const;
export type DrawerSide = (typeof drawerSides)[number];

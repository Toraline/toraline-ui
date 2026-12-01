"use client";

import { Bell, CircleUserRound, LogOut, Palette } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { UserMenu } from "@toraline.tech/ui";
import type { UserMenuItem } from "@toraline.tech/ui";

/** A picture drawn by the page itself, so the page needs no network. */
const picture =
  "data:image/svg+xml," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><rect width="96" height="96" fill="#5b8def"/><circle cx="48" cy="38" r="18" fill="#fde68a"/><ellipse cx="48" cy="86" rx="30" ry="22" fill="#fde68a"/></svg>',
  );

/**
 * The examples of UserMenu. This file is a Client Component: the action of
 * the menu is a function, and an icon component cannot come from a Server Component.
 * The links are rendered with the Link of Next.js, as an app does.
 */
export function UserMenuExamples() {
  const [lastAction, setLastAction] = useState("none");

  const items: UserMenuItem[] = [
    { key: "account", label: "My account", href: "/user-menu#account", icon: CircleUserRound },
    { key: "appearance", label: "Appearance", href: "/user-menu#appearance", icon: Palette },
    { key: "notifications", label: "Notifications", href: "/user-menu#notifications", icon: Bell },
    {
      key: "sign-out",
      label: "Sign out",
      icon: LogOut,
      onSelect: () => setLastAction("Sign out"),
      dividerBefore: true,
    },
  ];
  const itemsWithDisabledAction: UserMenuItem[] = [
    ...items.slice(0, 3),
    {
      key: "sign-out",
      label: "Sign out",
      icon: LogOut,
      onSelect: () => setLastAction("Sign out"),
      disabled: true,
      hint: "You are offline.",
      dividerBefore: true,
    },
  ];

  return (
    <>
      <p className="mt-4" data-testid="last-user-menu-action">
        Last action: {lastAction}
      </p>
      <h3 className="mt-4 text-sm text-secondary">The avatar alone, as in the collapsed side menu</h3>
      <div className="mt-2 flex flex-wrap items-center gap-6">
        <UserMenu name="Ana Souza" description="Level 3 · 120 z" items={items} linkComponent={Link} />
        <UserMenu name="Ana Souza" description="Level 3 · 120 z" badge={3} items={items} linkComponent={Link} />
        <UserMenu name="Ana Souza" description="Level 3 · 120 z" src={picture} items={items} linkComponent={Link} />
        <UserMenu name="Ana Souza" items={items} linkComponent={Link} />
        <UserMenu name="Ana Souza" description="Level 3 · 120 z" items={items} linkComponent={Link} disabled />
      </div>
      <h3 className="mt-6 text-sm text-secondary">With the name, as in the open side menu (240 pixels wide)</h3>
      <div className="mt-2 flex flex-col gap-2" style={{ width: 240 }}>
        <UserMenu name="Ana Souza" description="Level 3 · 120 z" items={items} linkComponent={Link} showName />
        <UserMenu
          name="Ana Maria da Conceição de Souza e Silva"
          description="Level 12 · 1,234,567 z · 3 titles"
          src={picture}
          items={items}
          linkComponent={Link}
          showName
        />
      </div>
      <h3 className="mt-6 text-sm text-secondary">A disabled action, and the texts in Portuguese</h3>
      <div className="mt-2 flex flex-wrap items-center gap-6">
        <UserMenu name="Ana Souza" description="Level 3 · 120 z" items={itemsWithDisabledAction} linkComponent={Link} />
        <UserMenu
          name="Ana Souza"
          description="Nível 3 · 120 z"
          items={items}
          linkComponent={Link}
          labels={{ menu: (name) => `Menu de ${name}` }}
        />
      </div>
    </>
  );
}

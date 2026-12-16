// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { createRef } from "react";
import type { ComponentProps } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, test, vi } from "vitest";
import { NavLink } from "./index";

afterEach(cleanup);

/** A small icon component, with the props an icon of "lucide-react" accepts. */
function ClockIcon(props: { className?: string; "aria-hidden"?: boolean | "true" | "false" }) {
  return (
    <svg {...props} viewBox="0 0 24 24" data-testid="icon">
      <circle cx="12" cy="12" r="10" />
    </svg>
  );
}

/** A link component of an app: it marks the element so a test can find it. */
function AppLink({ href, ...anchorProps }: ComponentProps<"a">) {
  return <a {...anchorProps} href={href} data-app-link="true" />;
}

describe("NavLink", () => {
  test("renders a link with the icon, the text and the address", () => {
    render(<NavLink href="/hours" label="Hours" icon={ClockIcon} />);
    const link = screen.getByRole("link", { name: "Hours" });
    expect(link.tagName).toBe("A");
    expect(link.getAttribute("href")).toBe("/hours");
    expect(link.getAttribute("aria-current")).toBeNull();
    const icon = screen.getByTestId("icon");
    expect(icon.getAttribute("aria-hidden")).toBe("true");
    expect(link.contains(icon)).toBe(true);
  });

  test('"current" gives the link aria-current="page"', () => {
    render(<NavLink href="/hours" label="Hours" icon={ClockIcon} current />);
    expect(screen.getByRole("link", { name: "Hours" }).getAttribute("aria-current")).toBe("page");
  });

  test('"badge" adds the number, read as the text of "labels.pendingCount"', () => {
    render(<NavLink href="/hours" label="Hours" icon={ClockIcon} badge={3} />);
    const link = screen.getByRole("link", { name: /^Hours\s*3 pending$/ });
    expect(link.querySelector('[data-slot="badge"]')?.textContent).toContain("3");
  });

  test("a badge of 0 is not shown", () => {
    render(<NavLink href="/hours" label="Hours" icon={ClockIcon} badge={0} />);
    expect(screen.getByRole("link", { name: "Hours" }).querySelector('[data-slot="badge"]')).toBeNull();
  });

  test('"labels" replaces the text of the badge', () => {
    render(
      <NavLink
        href="/hours"
        label="Horas"
        icon={ClockIcon}
        badge={2}
        labels={{ pendingCount: (count) => `${count} pendentes` }}
      />,
    );
    expect(screen.getByRole("link", { name: /^Horas\s*2 pendentes$/ })).toBeDefined();
  });

  test('"linkComponent" renders the link, with "href", "className" and "aria-current"', () => {
    render(<NavLink href="/hours" label="Hours" icon={ClockIcon} current linkComponent={AppLink} />);
    const link = screen.getByRole("link", { name: "Hours" });
    expect(link.getAttribute("data-app-link")).toBe("true");
    expect(link.getAttribute("href")).toBe("/hours");
    expect(link.getAttribute("aria-current")).toBe("page");
    expect(link.className).toContain("rounded-md");
  });

  test("adds the app's className after the library's classes", () => {
    render(<NavLink href="/hours" label="Hours" icon={ClockIcon} className="mt-4 rounded-full" />);
    const classes = screen.getByRole("link", { name: "Hours" }).className.split(" ");
    expect(classes.slice(-2)).toEqual(["mt-4", "rounded-full"]);
    // The app's "rounded-full" replaces the library's "rounded-md". The other classes of the library stay.
    expect(classes).not.toContain("rounded-md");
    expect(classes).toContain("min-h-10");
  });

  test("passes other attributes to the link, and ref points to it", () => {
    const ref = createRef<HTMLAnchorElement>();
    const onClick = vi.fn((event: { preventDefault: () => void }) => event.preventDefault());
    render(
      <NavLink ref={ref} href="/hours" label="Hours" icon={ClockIcon} id="hours" onClick={onClick} />,
    );
    const link = screen.getByRole("link", { name: "Hours" });
    expect(link.id).toBe("hours");
    expect(ref.current).toBe(link);
    link.click();
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  test("renders on the server", () => {
    const html = renderToString(<NavLink href="/hours" label="Hours" icon={ClockIcon} current />);
    expect(html).toMatch(/^<a href="\/hours" aria-current="page" class="[^"]+">/);
    expect(html).toContain('<span class="min-w-0 flex-1 truncate" data-slot="label">Hours</span>');
  });
});

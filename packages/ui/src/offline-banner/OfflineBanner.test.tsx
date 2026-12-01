// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, test } from "vitest";
import { OfflineBanner } from "./index";

afterEach(cleanup);

describe("OfflineBanner", () => {
  test("appears only without a connection", () => {
    const { rerender } = render(<OfflineBanner offline={false} />);
    expect(screen.queryByRole("status")).toBeNull();

    rerender(<OfflineBanner offline />);
    const banner = screen.getByRole("status");
    expect(banner.textContent).toBe(
      "No connection: read only. The data is from the last time each screen was opened; nothing can be saved until the internet is back.",
    );
    expect(screen.getByText("No connection: read only.").tagName).toBe("STRONG");

    rerender(<OfflineBanner offline={false} />);
    expect(screen.queryByRole("status")).toBeNull();
  });

  test('"labels" changes the texts', () => {
    render(
      <OfflineBanner
        offline
        labels={{ title: "Sem conexão: só consulta.", description: "Nada pode ser salvo até a internet voltar." }}
      />,
    );
    expect(screen.getByRole("status").textContent).toBe(
      "Sem conexão: só consulta. Nada pode ser salvo até a internet voltar.",
    );
  });

  test("adds the app's className after the library's classes", () => {
    render(<OfflineBanner offline className="mt-4 bg-surface" />);
    const classes = screen.getByRole("status").className.split(" ");
    expect(classes.slice(-2)).toEqual(["mt-4", "bg-surface"]);
    // The app's "bg-surface" replaces the library's "bg-warning". The other classes stay.
    expect(classes).not.toContain("bg-warning");
    expect(classes).toContain("text-warning");
  });

  test("passes other attributes to the element, and ref points to it", () => {
    const ref = createRef<HTMLDivElement>();
    render(<OfflineBanner ref={ref} offline id="offline" aria-live="assertive" />);
    const banner = screen.getByRole("status");
    expect(banner.id).toBe("offline");
    expect(banner.getAttribute("aria-live")).toBe("assertive");
    expect(ref.current).toBe(banner);
  });

  test("renders on the server", () => {
    expect(renderToString(<OfflineBanner offline />)).toMatch(
      /^<div role="status" class="[^"]+"><strong class="font-medium" data-slot="title">No connection: read only.<\/strong> <!-- -->The data is from the last time/,
    );
    expect(renderToString(<OfflineBanner offline={false} />)).toBe("");
  });
});

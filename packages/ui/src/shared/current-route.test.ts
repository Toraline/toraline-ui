import { describe, expect, test } from "vitest";
import { isCurrentRoute } from "./current-route";

describe("isCurrentRoute", () => {
  test("an item is current on its own route", () => {
    expect(isCurrentRoute({ href: "/orders" }, "/orders")).toBe(true);
  });

  test("an item is current on a route under it", () => {
    expect(isCurrentRoute({ href: "/orders" }, "/orders/12")).toBe(true);
  });

  test("an exact item is current only on its own route", () => {
    expect(isCurrentRoute({ href: "/orders", exact: true }, "/orders/12")).toBe(false);
    expect(isCurrentRoute({ href: "/orders", exact: true }, "/orders")).toBe(true);
  });

  test("a route that only starts with the same letters is not under it", () => {
    expect(isCurrentRoute({ href: "/orders" }, "/orders-archive")).toBe(false);
  });

  test("the item of the start page is not current on the other pages", () => {
    expect(isCurrentRoute({ href: "/" }, "/library")).toBe(false);
  });
});

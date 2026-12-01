// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef } from "react";
import type { ComponentProps } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, test, vi } from "vitest";
import { MonthCalendar, shiftMonth } from "./index";
import type { CalendarItem } from "./index";
import { firstDayOfWeekOf, formatMonth, itemsOnDay, monthWeeks } from "./month-calendar-options";

afterEach(cleanup);

const items: CalendarItem[] = [
  { key: 1, title: "Halloween party", start: "2026-11-07", end: "2026-11-07", time: "18:00", href: "/events/1" },
  { key: 2, title: "Christmas fair", start: "2026-11-28", end: "2026-12-01" },
];

function renderCalendar(props: Partial<ComponentProps<typeof MonthCalendar>> = {}) {
  return render(
    <MonthCalendar
      label="Events"
      items={items}
      month="2026-11"
      onMonthChange={() => {}}
      today="2026-11-07"
      {...props}
    />,
  );
}

describe("the date helpers", () => {
  test("shiftMonth moves between months across years", () => {
    expect(shiftMonth("2026-12", 1)).toBe("2027-01");
    expect(shiftMonth("2026-01", -1)).toBe("2025-12");
  });

  test("formatMonth names the month in the locale", () => {
    expect(formatMonth("2026-11", "en-US")).toBe("November 2026");
    expect(formatMonth("2026-11", "pt-BR")).toBe("novembro de 2026");
  });

  test("monthWeeks covers the month in weeks that start on Sunday", () => {
    const weeks = monthWeeks("2026-11");
    expect(weeks[0]?.[0]).toBe("2026-11-01");
    expect(weeks.at(-1)?.at(-1)).toBe("2026-12-05");
    expect(weeks).toHaveLength(5);
    expect(monthWeeks("2026-08")[0]?.[0]).toBe("2026-07-26");
  });

  test("monthWeeks starts the weeks on the given day", () => {
    const weeks = monthWeeks("2026-11", 1);
    expect(weeks[0]?.[0]).toBe("2026-10-26");
    expect(weeks.at(-1)?.at(-1)).toBe("2026-12-06");
    expect(weeks).toHaveLength(6);
  });

  test("firstDayOfWeekOf reads the locale, and gives Sunday to a locale it does not know", () => {
    expect(firstDayOfWeekOf("en-US")).toBe(0);
    expect(firstDayOfWeekOf("pt-BR")).toBe(0);
    expect(firstDayOfWeekOf("de-DE")).toBe(1);
    expect(firstDayOfWeekOf("not a locale")).toBe(0);
  });

  test("itemsOnDay puts an item of several days on every day it covers", () => {
    expect(itemsOnDay(items, "2026-11-30").map((item) => item.key)).toEqual([2]);
    expect(itemsOnDay(items, "2026-11-07").map((item) => item.key)).toEqual([1]);
    expect(itemsOnDay(items, "2026-12-02")).toEqual([]);
  });
});

describe("MonthCalendar", () => {
  test("renders the grid with its name, the items, and today", () => {
    renderCalendar();
    expect(screen.getByRole("region", { name: "Events — November 2026" })).toBeTruthy();
    expect(screen.getByRole("heading", { level: 2, name: "November 2026" })).toBeTruthy();
    const grid = screen.getByRole("table", { name: "Events — November 2026" });
    const headers = within(grid).getAllByRole("columnheader").map((header) => header.textContent);
    expect(headers).toEqual(["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]);
    expect(within(grid).getAllByRole("columnheader")[0]?.getAttribute("abbr")).toBe("Sunday");
    const today = within(grid).getByRole("cell", { current: "date" });
    expect(within(today).getByText("7").getAttribute("aria-label")).toBe("Saturday, 11/07");
    expect(within(today).getByText("7").getAttribute("datetime")).toBe("2026-11-07");
    const link = within(today).getByRole("link", { name: "18:00 Halloween party" });
    expect(link.getAttribute("href")).toBe("/events/1");
    expect(within(grid).getAllByText(/Christmas fair/)).toHaveLength(4);
    // The day before the month has the quiet look, and the day of the month after is in the grid.
    expect(within(grid).getAllByRole("cell")).toHaveLength(35);
  });

  test("the buttons change the month, and Today is disabled while its month is shown", async () => {
    const user = userEvent.setup();
    const onMonthChange = vi.fn();
    renderCalendar({ onMonthChange });
    await user.click(screen.getByRole("button", { name: "Next month" }));
    expect(onMonthChange).toHaveBeenLastCalledWith("2026-12");
    await user.click(screen.getByRole("button", { name: "Previous month" }));
    expect(onMonthChange).toHaveBeenLastCalledWith("2026-10");
    expect((screen.getByRole("button", { name: "Today" }) as HTMLButtonElement).disabled).toBe(true);
  });

  test("Today shows the month of today when another month is shown", async () => {
    const user = userEvent.setup();
    const onMonthChange = vi.fn();
    renderCalendar({ month: "2027-02", onMonthChange });
    const todayButton = screen.getByRole("button", { name: "Today" }) as HTMLButtonElement;
    expect(todayButton.disabled).toBe(false);
    await user.click(todayButton);
    expect(onMonthChange).toHaveBeenLastCalledWith("2026-11");
  });

  test("the keyboard: Tab reaches the 3 buttons and the items; Enter and Space press a button", async () => {
    const user = userEvent.setup();
    const onMonthChange = vi.fn();
    renderCalendar({ month: "2026-10", onMonthChange, today: "2026-11-07" });
    await user.tab();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Previous month" }));
    await user.keyboard("{Enter}");
    expect(onMonthChange).toHaveBeenLastCalledWith("2026-09");
    await user.tab();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Today" }));
    await user.keyboard(" ");
    expect(onMonthChange).toHaveBeenLastCalledWith("2026-11");
    await user.tab();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Next month" }));
    await user.keyboard("{Enter}");
    expect(onMonthChange).toHaveBeenLastCalledWith("2026-11");
    expect(onMonthChange).toHaveBeenCalledTimes(3);
    // An item with "href" is a link: the next Tab goes to it. October 2026 has no item, so the grid of November is used.
    cleanup();
    renderCalendar({ onMonthChange });
    screen.getByRole("button", { name: "Next month" }).focus();
    await user.tab();
    const [gridLink] = screen.getAllByRole("link", { name: "18:00 Halloween party" });
    expect(document.activeElement).toBe(gridLink);
  });

  test("an item of several days has square corners where it continues", () => {
    renderCalendar();
    const grid = screen.getByRole("table", { name: "Events — November 2026" });
    const boxes = within(grid).getAllByText(/Christmas fair/).map((text) => text.closest("[data-slot]") as HTMLElement);
    // Saturday 28: it starts here and continues on Sunday, which is the next week: both corners are round.
    expect(boxes[0]?.className).toContain("rounded-l-md");
    expect(boxes[0]?.className).toContain("rounded-r-md");
    // Sunday 29: the first day of the week, so the left corner is round; it continues on Monday.
    expect(boxes[1]?.className).toContain("rounded-l-md");
    expect(boxes[1]?.className).toContain("rounded-r-none");
    // Monday 30: it continues on both sides.
    expect(boxes[2]?.className).toContain("rounded-l-none");
    expect(boxes[2]?.className).toContain("rounded-r-none");
    // Tuesday 1 of December: the last day.
    expect(boxes[3]?.className).toContain("rounded-l-none");
    expect(boxes[3]?.className).toContain("rounded-r-md");
    // A screen reader hears that the item continues.
    expect(boxes[0]?.textContent).toBe("Christmas fair");
    expect(boxes[1]?.textContent).toBe("continues: Christmas fair");
  });

  test("the list of the phone has only the days with items, and marks today", () => {
    renderCalendar({ today: "2026-11-28" });
    const list = screen.getByRole("list", { name: "Events by day" });
    const days = within(list).getAllByRole("heading", { level: 3 }).map((heading) => heading.textContent);
    expect(days).toEqual(["Saturday, 11/07", "Saturday, 11/28 · today", "Sunday, 11/29", "Monday, 11/30"]);
    const todayCard = within(list).getByRole("listitem", { current: "date" });
    expect(within(todayCard).getByRole("heading", { level: 3 }).textContent).toBe("Saturday, 11/28 · today");
    expect(screen.queryByText("Nothing this month.")).toBeNull();
  });

  test("an empty month shows the message of the list", () => {
    renderCalendar({ month: "2027-02" });
    expect(screen.getByText("Nothing this month.")).toBeTruthy();
    expect(screen.queryByRole("list", { name: "Events by day" })).toBeNull();
    expect(screen.getByRole("table", { name: "Events — February 2027" })).toBeTruthy();
  });

  test("the items with no href are text, and the details are shown on the first day", () => {
    renderCalendar({
      items: [{ key: 1, title: "Fair", start: "2026-11-28", end: "2026-11-29", details: <em>Draft</em> }],
    });
    expect(screen.queryAllByRole("link")).toEqual([]);
    const grid = screen.getByRole("table", { name: "Events — November 2026" });
    expect(within(grid).getAllByText("Draft")).toHaveLength(1);
    const list = screen.getByRole("list", { name: "Events by day" });
    expect(within(list).getAllByText("Draft")).toHaveLength(2);
  });

  test("linkComponent renders the links", () => {
    function FakeLink({ href, className, children }: { href: string; className?: string; children?: unknown }) {
      return (
        <a href={`/app${href}`} className={className} data-fake="true">
          {children as never}
        </a>
      );
    }
    renderCalendar({ linkComponent: FakeLink });
    const links = screen.getAllByRole("link", { name: "18:00 Halloween party" });
    expect(links).toHaveLength(2);
    for (const link of links) {
      expect(link.getAttribute("href")).toBe("/app/events/1");
      expect(link.getAttribute("data-fake")).toBe("true");
    }
  });

  test("the labels replace the English texts", () => {
    renderCalendar({
      today: "2026-11-28",
      labels: {
        previousMonth: "Mês anterior",
        today: "Hoje",
        nextMonth: "Próximo mês",
        todayNote: "hoje",
        continues: "continua:",
        byDay: (label) => `${label} por dia`,
      },
    });
    expect(screen.getByRole("button", { name: "Mês anterior" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Hoje" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Próximo mês" })).toBeTruthy();
    const list = screen.getByRole("list", { name: "Events por dia" });
    expect(within(list).getAllByRole("heading", { level: 3 })[1]?.textContent).toBe("Saturday, 11/28 · hoje");
    expect(screen.getAllByText("continua:")).not.toHaveLength(0);
    cleanup();
    renderCalendar({ month: "2027-02", labels: { empty: "Nenhum evento neste mês." } });
    expect(screen.getByText("Nenhum evento neste mês.")).toBeTruthy();
  });

  test("the locale names the month and the days, and chooses the first day of the week", () => {
    renderCalendar({ locale: "pt-BR", today: "2026-11-28" });
    expect(screen.getByRole("heading", { level: 2, name: "novembro de 2026" })).toBeTruthy();
    const grid = screen.getByRole("table", { name: "Events — novembro de 2026" });
    expect(within(grid).getAllByRole("columnheader")[0]?.textContent).toBe("dom.");
    expect(within(grid).getAllByRole("columnheader")[0]?.getAttribute("abbr")).toBe("domingo");
    expect(within(grid).getByText("28").getAttribute("aria-label")).toBe("sábado, 28/11");
    cleanup();
    renderCalendar({ locale: "de-DE" });
    const germanGrid = screen.getByRole("table", { name: "Events — November 2026" });
    const headers = within(germanGrid).getAllByRole("columnheader");
    // The short name has a dot in a browser ("Mo.") and none in Node ("Mo"), so only its start is checked.
    expect(headers.map((header) => header.textContent?.slice(0, 2))).toEqual(["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"]);
    expect(headers[0]?.getAttribute("abbr")).toBe("Montag");
    expect(within(germanGrid).getAllByRole("cell")).toHaveLength(42);
  });

  test("firstDayOfWeek wins over the locale", () => {
    renderCalendar({ firstDayOfWeek: 1 });
    const grid = screen.getByRole("table", { name: "Events — November 2026" });
    const headers = within(grid).getAllByRole("columnheader").map((header) => header.textContent);
    expect(headers).toEqual(["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]);
    // With Monday first, Sunday 29 is the last day of its week: the item ends the week with a round right corner.
    const boxes = within(grid).getAllByText(/Christmas fair/).map((text) => text.closest("[data-slot]") as HTMLElement);
    expect(boxes[1]?.className).toContain("rounded-r-md");
    expect(boxes[2]?.className).toContain("rounded-l-md");
  });

  test("adds the app's className after the library's classes", () => {
    renderCalendar({ className: "mt-4 space-y-6" });
    const classes = screen.getByRole("region", { name: "Events — November 2026" }).className.split(" ");
    expect(classes.slice(-2)).toEqual(["mt-4", "space-y-6"]);
    // The app's "space-y-6" replaces the library's "space-y-3".
    expect(classes).not.toContain("space-y-3");
  });

  test("passes other attributes to the <section>, and ref points to it", () => {
    const ref = createRef<HTMLElement>();
    renderCalendar({ ref, id: "agenda", "data-testid": "calendar" } as Partial<ComponentProps<typeof MonthCalendar>>);
    const section = screen.getByTestId("calendar");
    expect(section.tagName).toBe("SECTION");
    expect(section.id).toBe("agenda");
    expect(ref.current).toBe(section);
  });

  test("renders on the server with the same content", () => {
    const html = renderToString(
      <MonthCalendar label="Events" items={items} month="2026-11" onMonthChange={() => {}} today="2026-11-07" />,
    );
    expect(html).toContain('<caption class="sr-only">Events — November 2026</caption>');
    expect(html).toContain('aria-current="date"');
  });
});

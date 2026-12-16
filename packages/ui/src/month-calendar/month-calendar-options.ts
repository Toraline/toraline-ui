import type { ReactNode } from "react";

/*
 * The types and the date helpers of MonthCalendar. They are in a file with no
 * "use client", so a Server Component can read them (for example "shiftMonth",
 * to write the month of a link). Every date is a text: a day is "YYYY-MM-DD"
 * and a month is "YYYY-MM". The helpers count in UTC, so a time zone never
 * moves a day.
 */

/** One thing shown on the calendar: an event, a deadline, a trip. */
export type CalendarItem = {
  /** The key of the item in the lists of React. */
  key: string | number;
  /** The text of the item. */
  title: string;
  /** The first day, "YYYY-MM-DD". */
  start: string;
  /** The last day, included. Empty: the item lasts one day, "start". */
  end?: string | null;
  /** A time shown before the title on the first day, for example "18:00". */
  time?: string | null;
  /** The address of the item's page. With it, the item is a link. */
  href?: string;
  /** Small elements under the title on the first day and in the list of the phone, for example badges. */
  details?: ReactNode;
};

/** The texts of the calendar. An app gives its own in the prop "labels". */
export type MonthCalendarLabels = {
  /** The name of the button that shows the month before. */
  previousMonth: string;
  /** The text of the button that shows the month of today. */
  today: string;
  /** The name of the button that shows the month after. */
  nextMonth: string;
  /** The word after the date of today in the list of the phone. */
  todayNote: string;
  /** What a screen reader says before the title of an item on a day that is not its first day. */
  continues: string;
  /** The message of the list of the phone when the month has no item. */
  empty: string;
  /** The name of the list of the phone, for a screen reader. It receives "label". */
  byDay: (label: string) => string;
};

/** A day of the week as JavaScript counts it: 0 is Sunday, 1 is Monday, 6 is Saturday. */
export type DayOfWeek = 0 | 1 | 2 | 3 | 4 | 5 | 6;

/** A day as a Date at midnight UTC. */
export function parseIsoDate(isoDate: string): Date {
  const [year, month, day] = isoDate.split("-").map(Number);
  return new Date(Date.UTC(year ?? 0, (month ?? 1) - 1, day ?? 1));
}

/** `addDays("2026-12-30", 3)` is `"2027-01-02"`. */
export function addDays(isoDate: string, days: number): string {
  const [year, month, day] = isoDate.split("-").map(Number);
  return new Date(Date.UTC(year ?? 0, (month ?? 1) - 1, (day ?? 1) + days)).toISOString().slice(0, 10);
}

/** `shiftMonth("2026-12", 1)` is `"2027-01"`; `shiftMonth("2026-01", -1)` is `"2025-12"`. */
export function shiftMonth(month: string, delta: number): string {
  const [year, monthNumber] = month.split("-").map(Number);
  return new Date(Date.UTC(year ?? 0, (monthNumber ?? 1) - 1 + delta, 1)).toISOString().slice(0, 7);
}

/** The name of the month in the locale: `formatMonth("2026-11", "en-US")` is `"November 2026"`. */
export function formatMonth(month: string, locale: string): string {
  return parseIsoDate(`${month}-01`).toLocaleDateString(locale, {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

/** The name of the day of the week in the locale, long ("Saturday") or short ("Sat"). */
export function formatWeekday(dayOfWeek: DayOfWeek, locale: string, length: "long" | "short"): string {
  // 2023-01-01 is a Sunday, so the day "dayOfWeek" of that week has the number 1 + dayOfWeek.
  return new Date(Date.UTC(2023, 0, 1 + dayOfWeek)).toLocaleDateString(locale, {
    weekday: length,
    timeZone: "UTC",
  });
}

/** The name of a day for a screen reader and for the list of the phone: the day of the week, then the day and the month. */
export function formatDay(isoDate: string, locale: string): string {
  const date = parseIsoDate(isoDate);
  const weekday = date.toLocaleDateString(locale, { weekday: "long", timeZone: "UTC" });
  const dayAndMonth = date.toLocaleDateString(locale, { day: "2-digit", month: "2-digit", timeZone: "UTC" });
  return `${weekday}, ${dayAndMonth}`;
}

type LocaleWithWeekInfo = Intl.Locale & {
  getWeekInfo?: () => { firstDay: number };
  weekInfo?: { firstDay: number };
};

/**
 * The first day of the week of the locale: Monday (1) for "de-DE", Sunday (0)
 * for "en-US" and "pt-BR". It reads the week information of Intl.Locale. A
 * browser that does not have it gets Sunday.
 */
export function firstDayOfWeekOf(locale: string): DayOfWeek {
  try {
    const intlLocale = new Intl.Locale(locale) as LocaleWithWeekInfo;
    const weekInfo = intlLocale.getWeekInfo?.() ?? intlLocale.weekInfo;
    if (weekInfo) {
      // Intl counts Monday as 1 and Sunday as 7.
      return (weekInfo.firstDay % 7) as DayOfWeek;
    }
  } catch {
    // A locale that Intl does not know.
  }
  return 0;
}

/**
 * The weeks that cover the month, as lists of 7 days, with the days of the
 * months before and after to complete the first and the last week.
 */
export function monthWeeks(month: string, firstDayOfWeek: DayOfWeek = 0): string[][] {
  const first = `${month}-01`;
  const offset = (parseIsoDate(first).getUTCDay() - firstDayOfWeek + 7) % 7;
  let day = addDays(first, -offset);
  const weeks: string[][] = [];
  while (weeks.length === 0 || day.startsWith(month)) {
    const week = Array.from({ length: 7 }, (_, index) => addDays(day, index));
    weeks.push(week);
    day = addDays(day, 7);
  }
  return weeks;
}

/** The last day of an item: "end" when it is after "start", otherwise "start". */
export function lastDayOf(item: CalendarItem): string {
  return item.end && item.end > item.start ? item.end : item.start;
}

/** The items that cover the day, in the order of the list. */
export function itemsOnDay(items: readonly CalendarItem[], day: string): CalendarItem[] {
  return items.filter((item) => item.start <= day && lastDayOf(item) >= day);
}

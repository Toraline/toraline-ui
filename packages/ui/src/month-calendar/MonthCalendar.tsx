"use client";

import type { ComponentProps, ElementType, ReactNode } from "react";
import { Button } from "../button/index.js";
import { IconButton } from "../icon-button/index.js";
import { classNames } from "../shared/class-names.js";
import { focusRingClass } from "../shared/focus-ring.js";
import {
  firstDayOfWeekOf,
  formatDay,
  formatMonth,
  formatWeekday,
  itemsOnDay,
  lastDayOf,
  monthWeeks,
  shiftMonth,
} from "./month-calendar-options.js";
import type { CalendarItem, DayOfWeek, MonthCalendarLabels } from "./month-calendar-options.js";

/*
 * The classes are the ones of the month calendar of the app Intraweb
 * (components/ui/month-calendar.tsx). The grid is shown from the breakpoint
 * "md" of Tailwind CSS (a screen 768 pixels wide or more), and the list of the
 * days under it.
 */

/** The texts of the calendar in English. An app gives its own in the prop "labels". */
const defaultLabels: MonthCalendarLabels = {
  previousMonth: "Previous month",
  today: "Today",
  nextMonth: "Next month",
  todayNote: "today",
  continues: "continues:",
  empty: "Nothing this month.",
  byDay: (label) => `${label} by day`,
};

const rootClass = "space-y-3";

/** The header: the name of the month on the left, the 3 buttons on the right. On a narrow screen the buttons go to the next line. */
const headerClass = "flex flex-wrap items-center justify-between gap-2";

/** The name of the month: a locale writes it in lowercase ("novembro de 2026"), so the first letter is made uppercase. */
const titleClass = "text-lg font-semibold text-strong first-letter:uppercase";

const controlsClass = "flex items-center gap-1";

/** The card of the grid. "overflow-hidden" cuts the item that goes past the last cell. */
const gridClass = "hidden overflow-hidden rounded-xl bg-surface shadow-card md:block";

const tableClass = "w-full table-fixed border-collapse text-sm";

const weekdayClass =
  "border-b border-default bg-subtle px-2 py-2 text-xs font-medium text-tertiary first-letter:uppercase";

/** A cell of the grid. "group/day" lets the number of the day read the attribute aria-current of the cell. */
const dayClass = "group/day h-28 border-b border-r border-subtle px-2 py-1.5 align-top last:border-r-0";

/** A day of the month before or after: a quiet background. */
const outsideDayClass = "bg-subtle";

/** The number of the day: a circle of 24 pixels. Today is the circle in the main color, from aria-current="date" of the cell. */
const dayNumberClass =
  "inline-flex size-6 items-center justify-center rounded-full text-xs tabular-nums group-aria-[current=date]/day:bg-primary group-aria-[current=date]/day:font-semibold group-aria-[current=date]/day:text-inverse";

const dayNumberInMonthClass = "text-secondary";

const dayNumberOutsideClass = "text-tertiary";

const dayItemsClass = "mt-1 space-y-1";

/** The item in the grid: a small box in the quiet brand color. */
const gridItemClass =
  "block border border-subtle bg-primary-subtle px-1.5 py-1 text-xs font-medium text-strong";

/** The left side of an item in the grid: round when the item starts here or at the start of the week, cut when it continues from the day before. */
const gridItemLeftClass = { rounded: "rounded-l-md", continues: "-ml-2 rounded-l-none border-l-0" };

/** The right side of an item in the grid: round when the item ends here or at the end of the week, cut when it continues on the day after. */
const gridItemRightClass = { rounded: "rounded-r-md", continues: "-mr-2 rounded-r-none border-r-0" };

/** An item that is a link changes its color under the pointer, and shows the focus ring. */
const linkClass = classNames("hover:border-brand hover:text-brand", focusRingClass);

const titleLinesClass = "line-clamp-2";

const detailsClass = "mt-1 flex flex-wrap gap-1";

const timeClass = "tabular-nums text-tertiary";

const listClass = "md:hidden";

const emptyClass = "rounded-xl bg-surface px-4 py-8 text-center text-sm text-secondary shadow-card";

const daysListClass = "space-y-3";

/** A day of the list of the phone: a card. "group/list-day" lets its heading read the attribute aria-current of the card. */
const listDayClass = "group/list-day rounded-xl bg-surface p-3 shadow-card";

/** The heading of a day in the list: 12 pixels in the medium weight of the heading font (Intraweb's text style "label-sm"). Today is in the brand color. */
const listDayTitleClass =
  "font-heading text-xs/4 font-medium text-secondary first-letter:uppercase group-aria-[current=date]/list-day:text-brand";

const listItemsClass = "mt-2 space-y-2";

const listItemClass = "block rounded-md border border-subtle px-3 py-2 text-sm font-medium text-strong";

type IconProps = { className?: string; "aria-hidden"?: boolean | "true" | "false" };

/*
 * The 2 icons of the buttons, "chevron-left" and "chevron-right" of Lucide
 * (https://lucide.dev, ISC license), the icons Intraweb shows in the same
 * places. They are decoration: a screen reader skips them.
 */
function ChevronLeftIcon({ className }: IconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m15 18-6-6 6-6" />
    </svg>
  );
}

function ChevronRightIcon({ className }: IconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m9 18 6-6-6-6" />
    </svg>
  );
}

export type MonthCalendarProps = Omit<ComponentProps<"section">, "children"> & {
  /** The name of what is on the calendar, for a screen reader, for example "Events". */
  label: string;
  /** The items of the calendar. An item of several days is shown on each of its days. */
  items: readonly CalendarItem[];
  /** The month shown, "YYYY-MM". The app holds it, for example in the address of the page. */
  month: string;
  /** Called with the new month, "YYYY-MM", when a person presses a button. */
  onMonthChange: (month: string) => void;
  /** Today, "YYYY-MM-DD": marked in the grid, and the month that the button "Today" shows. The app gives it, so the server and the browser draw the same calendar. */
  today: string;
  /**
   * The locale of the names of the months and of the days, and of the first
   * day of the week, for example "pt-BR". When missing: "en-US".
   */
  locale?: string;
  /**
   * The first day of the week: 0 is Sunday, 1 is Monday. When missing, the
   * locale decides (Sunday for "en-US" and "pt-BR", Monday for "de-DE").
   */
  firstDayOfWeek?: DayOfWeek;
  /** The texts. Each one has an English default. */
  labels?: Partial<MonthCalendarLabels>;
  /**
   * The component that renders an item with "href". It receives "href",
   * "className" and "children". When missing: "a". A Next.js app gives the
   * Link of "next/link".
   */
  linkComponent?: ElementType;
};

function ItemTitle({ item, day, labels }: { item: CalendarItem; day: string; labels: MonthCalendarLabels }) {
  const isStart = item.start === day;
  return (
    <>
      {isStart && item.time ? (
        // The space is outside the <span>, so a screen reader says the time and the title as 2 words.
        <>
          <span className={timeClass} data-slot="time">
            {item.time}
          </span>{" "}
        </>
      ) : null}
      {isStart ? null : (
        <>
          <span className="sr-only">{labels.continues}</span>{" "}
        </>
      )}
      {item.title}
    </>
  );
}

function ItemBox({
  item,
  className,
  linkComponent: LinkComponent,
  children,
}: {
  item: CalendarItem;
  className: string;
  linkComponent: ElementType;
  children: ReactNode;
}) {
  return item.href ? (
    <LinkComponent href={item.href} className={classNames(className, linkClass)} data-slot="item-link">
      {children}
    </LinkComponent>
  ) : (
    <span className={className} data-slot="item-text">
      {children}
    </span>
  );
}

/**
 * A month calendar: the grid of the weeks from the breakpoint "md" (a screen
 * 768 pixels wide or more), and the list of the days that have an item under
 * it. An item of several days is drawn on each of its days; in the grid its
 * corners are square where it continues on the day before or after. The app
 * holds the month ("month" and "onMonthChange"), for example in the address
 * of the page.
 *
 * - The grid is a <table> with a caption. The days of the week are its
 *   headers. Today's cell has aria-current="date", and the number of each
 *   day is a <time> named with the full date.
 * - The 3 buttons are a Button and 2 IconButtons: the month before, today,
 *   the month after. "Today" is disabled while its month is shown.
 * - The list of the phone is an <ol> with one card for each day that has an
 *   item. Today's card has aria-current="date" and the word of "todayNote".
 * - "className" is added after the library's classes. Every other prop goes
 *   to the <section>, and "ref" points to it.
 */
export function MonthCalendar({
  label,
  items,
  month,
  onMonthChange,
  today,
  locale = "en-US",
  firstDayOfWeek,
  labels: givenLabels,
  linkComponent = "a",
  className,
  ...sectionProps
}: MonthCalendarProps) {
  const labels = { ...defaultLabels, ...givenLabels };
  const firstDay = firstDayOfWeek ?? firstDayOfWeekOf(locale);
  const weekdays = Array.from({ length: 7 }, (_, index) => ((firstDay + index) % 7) as DayOfWeek);
  const weeks = monthWeeks(month, firstDay);
  const listDays = weeks
    .flat()
    .filter((day) => day.startsWith(month))
    .map((day) => ({ day, items: itemsOnDay(items, day) }))
    .filter((entry) => entry.items.length > 0);
  const title = formatMonth(month, locale);
  const name = `${label} — ${title}`;

  return (
    <section aria-label={name} {...sectionProps} className={classNames(rootClass, className)}>
      <div className={headerClass} data-slot="header">
        <h2 className={titleClass} aria-live="polite" data-slot="title">
          {title}
        </h2>
        <div className={controlsClass} data-slot="controls">
          <IconButton
            icon={ChevronLeftIcon}
            size="sm"
            variant="secondary"
            aria-label={labels.previousMonth}
            onClick={() => onMonthChange(shiftMonth(month, -1))}
          />
          <Button
            variant="secondary"
            size="sm"
            disabled={today.startsWith(month)}
            onClick={() => onMonthChange(today.slice(0, 7))}
          >
            {labels.today}
          </Button>
          <IconButton
            icon={ChevronRightIcon}
            size="sm"
            variant="secondary"
            aria-label={labels.nextMonth}
            onClick={() => onMonthChange(shiftMonth(month, 1))}
          />
        </div>
      </div>

      <div className={gridClass} data-slot="grid">
        <table className={tableClass}>
          <caption className="sr-only">{name}</caption>
          <thead>
            <tr>
              {weekdays.map((weekday) => (
                <th
                  key={weekday}
                  scope="col"
                  abbr={formatWeekday(weekday, locale, "long")}
                  className={weekdayClass}
                  data-slot="weekday"
                >
                  {formatWeekday(weekday, locale, "short")}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {weeks.map((week) => {
              const weekStart = week[0] ?? "";
              const weekEnd = week[6] ?? "";
              return (
                <tr key={weekStart}>
                  {week.map((day) => {
                    const inMonth = day.startsWith(month);
                    const dayItems = itemsOnDay(items, day);
                    return (
                      <td
                        key={day}
                        aria-current={day === today ? "date" : undefined}
                        className={classNames(dayClass, inMonth ? undefined : outsideDayClass)}
                        data-slot="day"
                      >
                        <time
                          dateTime={day}
                          aria-label={formatDay(day, locale)}
                          className={classNames(
                            dayNumberClass,
                            inMonth ? dayNumberInMonthClass : dayNumberOutsideClass,
                          )}
                          data-slot="day-number"
                        >
                          {Number(day.slice(8))}
                        </time>
                        {dayItems.length > 0 ? (
                          <ul className={dayItemsClass} data-slot="day-items">
                            {dayItems.map((item) => {
                              const continuesBefore = item.start !== day && day !== weekStart;
                              const continuesAfter = lastDayOf(item) > day && day !== weekEnd;
                              return (
                                <li key={item.key} data-slot="item">
                                  <ItemBox
                                    item={item}
                                    linkComponent={linkComponent}
                                    className={classNames(
                                      gridItemClass,
                                      continuesBefore ? gridItemLeftClass.continues : gridItemLeftClass.rounded,
                                      continuesAfter ? gridItemRightClass.continues : gridItemRightClass.rounded,
                                    )}
                                  >
                                    <span className={titleLinesClass}>
                                      <ItemTitle item={item} day={day} labels={labels} />
                                    </span>
                                    {item.start === day && item.details ? (
                                      <span className={detailsClass} data-slot="details">
                                        {item.details}
                                      </span>
                                    ) : null}
                                  </ItemBox>
                                </li>
                              );
                            })}
                          </ul>
                        ) : null}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className={listClass} data-slot="list">
        {listDays.length === 0 ? (
          <p className={emptyClass} data-slot="empty">
            {labels.empty}
          </p>
        ) : (
          <ol aria-label={labels.byDay(label)} className={daysListClass}>
            {listDays.map(({ day, items: dayItems }) => (
              <li
                key={day}
                aria-current={day === today ? "date" : undefined}
                className={listDayClass}
                data-slot="list-day"
              >
                <h3 className={listDayTitleClass} data-slot="list-day-title">
                  <time dateTime={day}>{formatDay(day, locale)}</time>
                  {day === today ? ` · ${labels.todayNote}` : null}
                </h3>
                <ul className={listItemsClass} data-slot="list-day-items">
                  {dayItems.map((item) => (
                    <li key={item.key} data-slot="item">
                      <ItemBox item={item} linkComponent={linkComponent} className={listItemClass}>
                        <ItemTitle item={item} day={day} labels={labels} />
                        {item.details ? (
                          <span className={detailsClass} data-slot="details">
                            {item.details}
                          </span>
                        ) : null}
                      </ItemBox>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        )}
      </div>
    </section>
  );
}

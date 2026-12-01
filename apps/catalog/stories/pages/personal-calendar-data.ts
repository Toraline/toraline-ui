import type { StatusBadgeVariant } from "@toraline.tech/ui";

/*
 * The sample data of the page "Pages/PersonalCalendar": the to-dos and the
 * events of one person in December 2026. Every name is made up. A day is a
 * text "YYYY-MM-DD", as MonthCalendar reads it.
 */

/** Today for the page: Thursday 3 December 2026. */
export const today = "2026-12-03";

/** One thing to do on a day. */
export type Todo = {
  id: string;
  /** The day, "YYYY-MM-DD". */
  day: string;
  title: string;
  /** true when the box is checked. */
  done: boolean;
};

/** The state of an event. */
export type EventStatus = "confirmed" | "tentative" | "cancelled";

/** One event on a day, or on several days. */
export type CalendarEvent = {
  id: string;
  /** The first day, "YYYY-MM-DD". */
  day: string;
  /** The last day, included. Missing: the event lasts one day. */
  endDay?: string;
  /** The time it starts, for example "09:00". Missing: the whole day. */
  time?: string;
  title: string;
  /** Where it happens. */
  place?: string;
  status: EventStatus;
};

/** The text of each state of an event. */
export const eventStatusLabels: Record<EventStatus, string> = {
  confirmed: "Confirmed",
  tentative: "Tentative",
  cancelled: "Cancelled",
};

/** The look of the StatusBadge of each state of an event. */
export const eventStatusVariants: Record<EventStatus, StatusBadgeVariant> = {
  confirmed: "success",
  tentative: "warning",
  cancelled: "error",
};

export const todos: Todo[] = [
  { id: "t1", day: "2026-12-01", title: "Pay the electricity bill", done: true },
  { id: "t2", day: "2026-12-03", title: "Buy groceries for the week", done: false },
  { id: "t3", day: "2026-12-03", title: "Call the plumber about the kitchen tap", done: true },
  { id: "t4", day: "2026-12-03", title: "Write the weekly report", done: false },
  { id: "t5", day: "2026-12-18", title: "Return the library books", done: false },
  { id: "t6", day: "2026-12-31", title: "Plan the goals of next year", done: false },
];

export const events: CalendarEvent[] = [
  { id: "e1", day: "2026-12-01", time: "09:00", title: "Dentist", place: "Clinic on Rua das Flores", status: "confirmed" },
  { id: "e2", day: "2026-12-03", time: "10:00", title: "Team planning", place: "Video call", status: "confirmed" },
  { id: "e3", day: "2026-12-03", time: "18:30", title: "Yoga class", place: "Studio Lumen", status: "tentative" },
  { id: "e4", day: "2026-12-08", time: "19:00", title: "Book club", place: "Café Aurora", status: "confirmed" },
  { id: "e5", day: "2026-12-12", endDay: "2026-12-13", title: "Trip to the coast", status: "confirmed" },
  { id: "e6", day: "2026-12-18", time: "20:00", title: "Concert", place: "Teatro Central", status: "cancelled" },
  { id: "e7", day: "2026-12-24", time: "19:00", title: "Family dinner", place: "Home", status: "confirmed" },
];

/** The title of the details panel: the full date in English, for example "Thursday, December 3, 2026". The date is counted in UTC, so a time zone never moves the day. */
export function formatDayTitle(day: string): string {
  return new Date(`${day}T00:00:00Z`).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

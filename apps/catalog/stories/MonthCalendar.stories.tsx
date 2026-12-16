import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import { MonthCalendar, StatusBadge } from "@toraline.tech/ui";
import type { CalendarItem } from "@toraline.tech/ui";

/** November 2026, with today on Saturday 7. */
const month = "2026-11";
const today = "2026-11-07";

const items: CalendarItem[] = [
  { key: 1, title: "Halloween party", start: "2026-11-07", time: "18:00", href: "#halloween" },
  { key: 2, title: "Team meeting", start: "2026-11-10", time: "10:00", href: "#meeting" },
  { key: 3, title: "Inventory", start: "2026-11-10" },
  { key: 4, title: "Trade fair", start: "2026-11-17", end: "2026-11-19", href: "#fair" },
  { key: 5, title: "Christmas fair", start: "2026-11-28", end: "2026-12-01", href: "#christmas" },
];

/**
 * A month calendar: the grid of the weeks on a screen 768 pixels wide or
 * more, and the list of the days that have an item on a narrower screen. The
 * app holds the month ("month" and "onMonthChange") and gives today
 * ("today"). The names of the months and of the days, and the first day of
 * the week, come from "locale". The component has no selected day.
 */
const meta = {
  title: "Components/MonthCalendar",
  component: MonthCalendar,
  args: {
    label: "Events",
    items,
    month,
    today,
    onMonthChange: fn(),
  },
  argTypes: {
    // Elements and functions cannot be edited in the panel "Controls".
    items: { control: false },
    labels: { control: false },
    linkComponent: { control: false },
    onMonthChange: { control: false },
  },
} satisfies Meta<typeof MonthCalendar>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The month of today: today has a filled circle, and the button "Today" is disabled. Items with "href" are links. */
export const Default: Story = {};

/** A month with no item: the grid is empty, and the list of the phone shows the text of "labels.empty". */
export const EmptyMonth: Story = {
  args: { items: [], month: "2027-02" },
};

/**
 * Items of several days: each one is drawn on each of its days, with square
 * corners where it continues on the day before or after. "Trade fair" covers
 * 3 days of one week. "Christmas fair" goes from Saturday 28 to the Tuesday
 * of the next month, so it starts again, with a round corner, on Sunday 29.
 */
export const ItemAcrossSeveralDays: Story = {
  args: { items: items.filter((item) => item.end !== undefined) },
};

/** Another month than today's: the button "Today" is enabled, and a press on it asks for the month of today. */
export const TodayInAnotherMonth: Story = {
  args: { month: "2026-10" },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("heading", { level: 2, name: "October 2026" })).toBeInTheDocument();
    await userEvent.click(canvas.getByRole("button", { name: "Today" }));
    await expect(args.onMonthChange).toHaveBeenLastCalledWith("2026-11");
  },
};

/** The prop "details" of an item: small elements under the title on the first day of the item. */
export const WithDetails: Story = {
  args: {
    items: [
      { ...items[0], details: <StatusBadge label="Going" variant="success" /> } as CalendarItem,
      { ...items[4], details: <StatusBadge label="Draft" variant="warning" /> } as CalendarItem,
    ],
  },
};

/** Controlled: the app holds the month. The buttons show the month before and the month after. */
export const Navigation: Story = {
  render: (args) => {
    function Agenda() {
      const [shownMonth, setShownMonth] = useState(month);
      return <MonthCalendar {...args} month={shownMonth} onMonthChange={setShownMonth} />;
    }
    return <Agenda />;
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Next month" }));
    await expect(canvas.getByRole("heading", { level: 2, name: "December 2026" })).toBeInTheDocument();
    await userEvent.click(canvas.getByRole("button", { name: "Today" }));
    await expect(canvas.getByRole("heading", { level: 2, name: "November 2026" })).toBeInTheDocument();
  },
};

/** The prop "locale" as "pt-BR", with the texts in Portuguese in "labels". The week still starts on Sunday. */
export const InPortuguese: Story = {
  args: {
    label: "Eventos",
    locale: "pt-BR",
    labels: {
      previousMonth: "Mês anterior",
      today: "Hoje",
      nextMonth: "Próximo mês",
      todayNote: "hoje",
      continues: "continua:",
      empty: "Nada neste mês.",
      byDay: (label) => `${label} por dia`,
    },
  },
};

/** A locale whose week starts on Monday ("de-DE"): the first column is Monday. The prop "firstDayOfWeek" forces a day. */
export const WeekStartsOnMonday: Story = {
  args: { locale: "de-DE", firstDayOfWeek: 1 },
};

/** On a screen narrower than 768 pixels: the list of the days that have an item, with a card for each day. Today's card has the word "today". */
export const PhoneList: Story = {
  globals: { viewport: { value: "mobile1", isRotated: false } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("list", { name: "Events by day" })).toBeVisible();
    await expect(canvas.getByRole("table", { hidden: true })).not.toBeVisible();
  },
};

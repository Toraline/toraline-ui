"use client";

import Link from "next/link";
import { useState } from "react";
import type { ReactNode } from "react";
import { MonthCalendar, StatusBadge } from "@toraline.tech/ui";
import type { CalendarItem } from "@toraline.tech/ui";
import { ThemeToggle } from "@toraline.tech/ui/theme";

/**
 * The route /month-calendar: the month calendar (OPS-9), with every state.
 * The page is a Client Component: it holds the month that each calendar
 * shows, and "onMonthChange" is a function.
 */

/** November 2026, with today on Saturday 7. */
const today = "2026-11-07";

const items: CalendarItem[] = [
  { key: 1, title: "Halloween party", start: "2026-11-07", time: "18:00", href: "/month-calendar#halloween" },
  { key: 2, title: "Team meeting", start: "2026-11-10", time: "10:00", href: "/month-calendar#meeting" },
  { key: 3, title: "Inventory", start: "2026-11-10" },
  { key: 4, title: "Trade fair", start: "2026-11-17", end: "2026-11-19", href: "/month-calendar#fair" },
  {
    key: 5,
    title: "Christmas fair",
    start: "2026-11-28",
    end: "2026-12-01",
    href: "/month-calendar#christmas",
    details: <StatusBadge label="Draft" variant="warning" />,
  },
];

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-8 rounded-xl border border-default bg-surface p-4">
      <h2 className="font-heading text-xl font-semibold">{title}</h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}

export default function MonthCalendarPage() {
  const [month, setMonth] = useState("2026-11");
  const [portugueseMonth, setPortugueseMonth] = useState("2026-11");
  const [germanMonth, setGermanMonth] = useState("2026-11");
  const [emptyMonth, setEmptyMonth] = useState("2027-02");

  return (
    <main className="mx-auto max-w-3xl p-8">
      <h1 className="font-heading text-3xl font-medium text-brand">MonthCalendar</h1>
      <p className="mt-4">
        <Link className="text-brand underline" href="/">
          Back to the first page
        </Link>
      </p>
      <ThemeToggle className="mt-4" />

      <Section title="With items, the links of Next.js, and today marked">
        <p className="text-sm text-secondary">
          The grid is shown on a screen 768 pixels wide or more; the list of the days under it. &quot;Christmas
          fair&quot; goes from Saturday 28 to Tuesday 1 of December: square corners where it continues. The
          items with &quot;href&quot; are rendered with the Link of Next.js.
        </p>
        <MonthCalendar
          className="mt-4"
          label="Events"
          items={items}
          month={month}
          onMonthChange={setMonth}
          today={today}
          linkComponent={Link}
        />
      </Section>

      <Section title="An empty month">
        <MonthCalendar label="Events" items={[]} month={emptyMonth} onMonthChange={setEmptyMonth} today={today} />
      </Section>

      <Section title='The locale "pt-BR", with the texts in Portuguese'>
        <MonthCalendar
          label="Eventos"
          items={items}
          month={portugueseMonth}
          onMonthChange={setPortugueseMonth}
          today={today}
          locale="pt-BR"
          labels={{
            previousMonth: "Mês anterior",
            today: "Hoje",
            nextMonth: "Próximo mês",
            todayNote: "hoje",
            continues: "continua:",
            empty: "Nada neste mês.",
            byDay: (label) => `${label} por dia`,
          }}
        />
      </Section>

      <Section title='The locale "de-DE": the week starts on Monday'>
        <MonthCalendar
          label="Termine"
          items={items}
          month={germanMonth}
          onMonthChange={setGermanMonth}
          today={today}
          locale="de-DE"
        />
      </Section>
    </main>
  );
}

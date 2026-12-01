import { createContext, useContext, useId, useState } from "react";
import type { ComponentProps, FormEvent } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Bell, CalendarDays, CalendarX, Clock, ListChecks, NotebookPen, Plus, Settings } from "lucide-react";
import {
  AppShell,
  Button,
  Checkbox,
  DetailPanel,
  EmptyState,
  Field,
  IconButton,
  ListItem,
  Modal,
  MonthCalendar,
  Select,
  Sidebar,
  Skeleton,
  SkeletonGroup,
  StatusBadge,
  TextInput,
  TopBar,
} from "@toraline.tech/ui";
import type { CalendarItem, NavSection, SelectOption } from "@toraline.tech/ui";
import {
  events as sampleEvents,
  eventStatusLabels,
  eventStatusVariants,
  formatDayTitle,
  todos as sampleTodos,
  today,
} from "./personal-calendar-data";
import type { CalendarEvent, EventStatus, Todo } from "./personal-calendar-data";

/*
 * The frame of the app: the menu of a personal app, with the page "Calendar"
 * as the current one.
 */
const sections: NavSection[] = [
  {
    id: "personal",
    label: "Personal",
    items: [
      { id: "calendar", href: "/calendar", label: "Calendar", icon: CalendarDays },
      { id: "tasks", href: "/tasks", label: "Tasks", icon: ListChecks },
      { id: "notes", href: "/notes", label: "Notes", icon: NotebookPen },
    ],
  },
  {
    id: "account",
    label: "Account",
    items: [{ id: "settings", href: "/settings", label: "Settings", icon: Settings }],
  },
];

const currentPath = "/calendar";

/** The logo of the app: a square with a dot, drawn with the color of the text. */
function Logo({
  className,
  "aria-hidden": ariaHidden,
}: {
  className?: string;
  "aria-hidden"?: boolean | "true" | "false";
}) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden={ariaHidden}>
      <path d="M3 3h18v18H3zm2 2v14h14V5z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

/** The catalog has no routes: a press on a link of the menu does nothing. */
function StaticLink(anchorProps: ComponentProps<"a">) {
  return <a {...anchorProps} onClick={(event) => event.preventDefault()} />;
}

const appActions = <IconButton icon={Bell} size="sm" aria-label="Notifications" />;

/*
 * The selection of a day. MonthCalendar has no selected-day prop: its items
 * are links. The page gives each item the address "#day-YYYY-MM-DD", and the
 * link component reads the day from the address and selects it in the state
 * of the page, instead of following the link.
 */
const dayHrefPrefix = "#day-";

const SelectDayContext = createContext<(day: string) => void>(() => undefined);

function DayLink({ href, ...anchorProps }: ComponentProps<"a">) {
  const selectDay = useContext(SelectDayContext);
  return (
    <a
      {...anchorProps}
      href={href}
      onClick={(event) => {
        event.preventDefault();
        if (href?.startsWith(dayHrefPrefix)) {
          selectDay(href.slice(dayHrefPrefix.length));
        }
      }}
    />
  );
}

/** A small chip inside an item of the grid, by hand: the library has no event chip. */
function ItemChip({ children }: { children: string }) {
  return (
    <span className="rounded-md border border-default bg-surface px-1 font-heading text-xs/4 font-normal text-secondary">
      {children}
    </span>
  );
}

/** The items of the calendar: one for each to-do and one for each event, all pointing to their day. */
function calendarItemsOf(todos: readonly Todo[], events: readonly CalendarEvent[]): CalendarItem[] {
  const todoItems: CalendarItem[] = todos.map((todo) => ({
    key: `todo-${todo.id}`,
    title: todo.title,
    start: todo.day,
    href: `${dayHrefPrefix}${todo.day}`,
    details: <ItemChip>{todo.done ? "Done" : "To-do"}</ItemChip>,
  }));
  const eventItems: CalendarItem[] = events.map((event) => ({
    key: `event-${event.id}`,
    title: event.title,
    start: event.day,
    end: event.endDay,
    time: event.time,
    href: `${dayHrefPrefix}${event.day}`,
    details: event.status === "confirmed" ? undefined : <ItemChip>{eventStatusLabels[event.status]}</ItemChip>,
  }));
  return [...eventItems, ...todoItems];
}

const kindOptions: SelectOption[] = [
  { value: "todo", label: "To-do" },
  { value: "event", label: "Event" },
];

const statusOptions: SelectOption[] = [
  { value: "confirmed", label: eventStatusLabels.confirmed },
  { value: "tentative", label: eventStatusLabels.tentative },
  { value: "cancelled", label: eventStatusLabels.cancelled },
];

/** What the form of the dialog "New item" holds. */
type NewItem = {
  kind: "todo" | "event";
  title: string;
  day: string;
  time: string;
  status: EventStatus;
};

const emptyItem = (day: string): NewItem => ({ kind: "todo", title: "", day, time: "", status: "confirmed" });

type PersonalCalendarPageProps = {
  /** The day selected when the page opens, "YYYY-MM-DD". The calendar shows its month. */
  initialDay: string;
  /** true: the calendar and the panel are gray shapes, while the data loads. When missing: false. */
  loading?: boolean;
  /** true: the dialog "New item" is open when the page opens. When missing: false. */
  addItemOpen?: boolean;
};

/** The page: the frame of the app, the header, the month calendar and the details of the selected day. */
function PersonalCalendarPage({ initialDay, loading = false, addItemOpen = false }: PersonalCalendarPageProps) {
  const [month, setMonth] = useState(initialDay.slice(0, 7));
  const [selectedDay, setSelectedDay] = useState(initialDay);
  const [todos, setTodos] = useState(sampleTodos);
  const [events, setEvents] = useState(sampleEvents);
  const [isAddOpen, setIsAddOpen] = useState(addItemOpen);
  const [newItem, setNewItem] = useState(() => emptyItem(initialDay));
  const [notice, setNotice] = useState<string | null>(null);
  const todosHeadingId = useId();
  const eventsHeadingId = useId();

  const selectDay = (day: string) => {
    setSelectedDay(day);
    setMonth(day.slice(0, 7));
  };

  const openAdd = () => {
    setNewItem(emptyItem(selectedDay));
    setNotice(null);
    setIsAddOpen(true);
  };

  const saveNewItem = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const id = String(Date.now());
    if (newItem.kind === "todo") {
      setTodos((list) => [...list, { id, day: newItem.day, title: newItem.title, done: false }]);
    } else {
      setEvents((list) => [
        ...list,
        { id, day: newItem.day, time: newItem.time || undefined, title: newItem.title, status: newItem.status },
      ]);
    }
    selectDay(newItem.day);
    setIsAddOpen(false);
    setNotice(`"${newItem.title}" was added to ${formatDayTitle(newItem.day)}.`);
  };

  const toggleTodo = (id: string, done: boolean) => {
    setTodos((list) => list.map((todo) => (todo.id === id ? { ...todo, done } : todo)));
  };

  const dayTodos = todos.filter((todo) => todo.day === selectedDay);
  const dayEvents = events
    .filter((event) => event.day <= selectedDay && (event.endDay ?? event.day) >= selectedDay)
    .sort((a, b) => (a.time ?? "").localeCompare(b.time ?? ""));
  const isEmptyDay = dayTodos.length === 0 && dayEvents.length === 0;

  const addButton = (
    <Button icon={Plus} onClick={openAdd}>
      Add item
    </Button>
  );

  return (
    <AppShell
      sidebar={
        <Sidebar
          sections={sections}
          currentPath={currentPath}
          linkComponent={StaticLink}
          logo={Logo}
          footer={(open) => <div className={open ? "flex gap-1" : "flex flex-col gap-1"}>{appActions}</div>}
        />
      }
      topBar={<TopBar moduleLabel="Personal" pageLabel="Calendar" action={appActions} />}
    >
      <div className="flex flex-col gap-6 p-4 md:p-6">
        {/* The page header, by hand: the library has no PageHeader. */}
        <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="space-y-1">
            <h1 className="font-heading text-2xl/8 font-semibold text-primary">Personal calendar</h1>
            <p className="text-sm/5 text-secondary">
              Your to-dos and events, month by month. Press an item to see its day.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
            {/* A date picker, by hand: a native date input inside Field. It selects any day, even one with nothing. */}
            <Field label="Go to a day" className="sm:w-48">
              <TextInput
                type="date"
                value={selectedDay}
                onChange={(event) => {
                  if (event.target.value !== "") {
                    selectDay(event.target.value);
                  }
                }}
              />
            </Field>
            {loading ? null : addButton}
          </div>
        </header>

        {/* A toast, by hand: the library has no Toast. */}
        {notice ? (
          <p role="status" className="rounded-lg bg-success px-4 py-3 text-sm/5 text-success">
            {notice}
          </p>
        ) : null}

        {loading ? (
          <SkeletonGroup
            label="Loading the calendar and the day."
            className="flex flex-col gap-4 xl:flex-row xl:items-start"
          >
            <div className="min-w-0 flex-1 space-y-3">
              <div className="flex items-center justify-between">
                <Skeleton className="h-7 w-44" />
                <Skeleton className="h-8 w-36" />
              </div>
              <Skeleton className="h-[28rem] w-full rounded-xl" />
            </div>
            <div className="w-full space-y-4 rounded-xl bg-surface p-5 shadow-card xl:w-90 xl:shrink-0">
              <Skeleton className="h-7 w-56 max-w-full" />
              <Skeleton className="h-6 w-20 rounded-full" />
              {[1, 2, 3].map((row) => (
                <div key={row} className="flex items-center gap-3">
                  <Skeleton className="size-5" />
                  <div className="flex flex-1 flex-col gap-1.5">
                    <Skeleton className="h-4 w-48 max-w-full" />
                    <Skeleton className="h-3 w-32 max-w-full" />
                  </div>
                </div>
              ))}
            </div>
          </SkeletonGroup>
        ) : (
          <div className="flex flex-col gap-4 xl:flex-row xl:items-start">
            <SelectDayContext.Provider value={selectDay}>
              <MonthCalendar
                className="min-w-0 flex-1"
                label="Calendar"
                items={calendarItemsOf(todos, events)}
                month={month}
                onMonthChange={setMonth}
                today={today}
                linkComponent={DayLink}
              />
            </SelectDayContext.Provider>

            <DetailPanel
              title={formatDayTitle(selectedDay)}
              status={
                <div className="flex flex-wrap items-center gap-2">
                  {selectedDay === today ? <StatusBadge label="Today" variant="info" dot /> : null}
                  <span className="text-sm text-secondary">
                    {dayTodos.length} to-dos, {dayEvents.length} events
                  </span>
                </div>
              }
              footer={isEmptyDay ? undefined : addButton}
            >
              {isEmptyDay ? (
                <EmptyState icon={CalendarX} title="Nothing on this day" action={addButton}>
                  No to-do and no event. Add one, or press an item of the calendar to see another day.
                </EmptyState>
              ) : (
                <>
                  <section aria-labelledby={todosHeadingId} className="space-y-2">
                    <h3 id={todosHeadingId} className="font-heading text-sm/5 font-medium text-primary">
                      To-do list
                    </h3>
                    {dayTodos.length === 0 ? (
                      <p className="text-sm/5 text-secondary">No to-do on this day.</p>
                    ) : (
                      <ul className="divide-y divide-subtle overflow-hidden rounded-lg border border-default">
                        {dayTodos.map((todo) => (
                          <li key={todo.id}>
                            <ListItem
                              title={
                                <Checkbox
                                  label={
                                    <span className={todo.done ? "text-secondary line-through" : undefined}>
                                      {todo.title}
                                    </span>
                                  }
                                  checked={todo.done}
                                  onChange={(event) => toggleTodo(todo.id, event.target.checked)}
                                />
                              }
                              status={
                                todo.done ? (
                                  <StatusBadge label="Done" variant="success" />
                                ) : (
                                  <StatusBadge label="Open" />
                                )
                              }
                            />
                          </li>
                        ))}
                      </ul>
                    )}
                  </section>

                  <section aria-labelledby={eventsHeadingId} className="space-y-2">
                    <h3 id={eventsHeadingId} className="font-heading text-sm/5 font-medium text-primary">
                      Events
                    </h3>
                    {dayEvents.length === 0 ? (
                      <p className="text-sm/5 text-secondary">No event on this day.</p>
                    ) : (
                      <ul className="divide-y divide-subtle overflow-hidden rounded-lg border border-default">
                        {dayEvents.map((event) => (
                          <li key={event.id}>
                            <ListItem
                              icon={Clock}
                              title={event.title}
                              meta={[event.time ?? "All day", event.place].filter(Boolean).join(" · ")}
                              status={
                                <StatusBadge
                                  label={eventStatusLabels[event.status]}
                                  variant={eventStatusVariants[event.status]}
                                  dot
                                />
                              }
                            />
                          </li>
                        ))}
                      </ul>
                    )}
                  </section>
                </>
              )}
            </DetailPanel>
          </div>
        )}
      </div>

      <Modal open={isAddOpen} title="New item" size="md" onClose={() => setIsAddOpen(false)}>
        <form className="flex flex-col gap-4" onSubmit={saveNewItem}>
          <Field label="Kind">
            <Select
              options={kindOptions}
              value={newItem.kind}
              onChange={(event) => setNewItem({ ...newItem, kind: event.target.value as NewItem["kind"] })}
            />
          </Field>
          <Field label="Title">
            <TextInput
              required
              value={newItem.title}
              onChange={(event) => setNewItem({ ...newItem, title: event.target.value })}
            />
          </Field>
          {/* A date picker and a time picker, by hand: native inputs inside Field. */}
          <Field label="Day">
            <TextInput
              type="date"
              required
              value={newItem.day}
              onChange={(event) => setNewItem({ ...newItem, day: event.target.value })}
            />
          </Field>
          {newItem.kind === "event" ? (
            <>
              <Field label="Time" optional hint="Empty: the whole day.">
                <TextInput
                  type="time"
                  value={newItem.time}
                  onChange={(event) => setNewItem({ ...newItem, time: event.target.value })}
                />
              </Field>
              <Field label="Status">
                <Select
                  options={statusOptions}
                  value={newItem.status}
                  onChange={(event) => setNewItem({ ...newItem, status: event.target.value as EventStatus })}
                />
              </Field>
            </>
          ) : null}
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setIsAddOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Save</Button>
          </div>
        </form>
      </Modal>
    </AppShell>
  );
}

/**
 * A personal calendar with, beside it, the details of the selected day: its
 * to-do list with checkboxes and its events with their time and a status. A
 * press on an item of the calendar selects its day; the field "Go to a day"
 * selects any day. The button "Add item" opens a dialog with a small form, and
 * the new item goes into the state of the page (no network, no router).
 *
 * Gaps: parts with no component
 * - PageHeader: a `<header>` with an `<h1>`, a subtitle and the actions, written by hand with token classes.
 * - Heading and Text: the `<h1>`, the `<h3>` of the two lists and the `<p>` texts, written by hand with token classes.
 * - Date picker: a native `<input type="date">` (TextInput with `type="date"`) inside Field, in the header and in the dialog.
 * - Time picker: a native `<input type="time">` (TextInput with `type="time"`) inside Field, in the dialog.
 * - The selected day marked in the grid: MonthCalendar has no selected-day prop, so the grid shows no mark; only the panel says which day is selected.
 * - Event chip inside a day: a `<span>` with a border, written by hand inside the `details` of a CalendarItem ("To-do", "Done", "Tentative", "Cancelled").
 * - Toast: a `<p role="status">` with the success colors, written by hand under the header, after an item is saved.
 */
const meta = {
  title: "Pages/PersonalCalendar",
  component: PersonalCalendarPage,
  args: {
    initialDay: today,
    loading: false,
    addItemOpen: false,
  },
  parameters: {
    // The shell fills the window, as in an app.
    layout: "fullscreen",
  },
  decorators: [
    (Story) => (
      <div className="flex min-h-screen flex-col bg-page">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof PersonalCalendarPage>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Today selected: a day with 3 to-dos (one done) and 2 events, one confirmed and one tentative. */
export const Default: Story = {};

/** A day with nothing: the panel shows an EmptyState with the button "Add item". */
export const EmptyDay: Story = {
  args: { initialDay: "2026-12-05" },
};

/** The data is loading: the calendar and the panel are gray shapes in a SkeletonGroup. */
export const Loading: Story = {
  args: { loading: true },
};

/** The dialog "New item" open over the page, with the form: kind, title, day, and for an event its time and status. */
export const AddItemOpen: Story = {
  args: { addItemOpen: true },
};

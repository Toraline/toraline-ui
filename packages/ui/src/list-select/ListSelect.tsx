"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { ComponentProps, KeyboardEvent, ReactNode } from "react";
import { classNames } from "../shared/class-names.js";
import { controlClassNames } from "../shared/control.js";
import { focusRingClass } from "../shared/focus-ring.js";
import { mergeRefs } from "../shared/merge-refs.js";
import type { ListSelectOption } from "./list-select-options.js";

/*
 * The classes of ListSelect. They are the ones of the ListSelect of the
 * portfolio site (packages/ui/src/components/list-select.tsx), with the box
 * of the control from the form controls of the library and the look of the
 * open list from the menu of the library.
 */

/** The outermost element: the label row, the control and the list, one under the other. */
const rootClass = "relative flex flex-col gap-1.5 font-body";

/** The row with the label and, with "multiple", the button that clears the choices. */
const labelRowClass = "flex items-center justify-between gap-2";

const labelClass = "block text-sm/5 font-medium text-strong";

/** The button that removes every choice: a small underlined text. */
const clearClass = classNames(
  "cursor-pointer border-0 bg-transparent p-0 text-xs/5 font-medium text-primary underline hover:text-brand",
  focusRingClass,
);

/** The control: the box of a form control of the library, with the value on the left and the arrow on the right. */
const controlClass = controlClassNames("md", "flex cursor-pointer items-center justify-between gap-2 select-none");

const valueClass = "min-w-0 truncate";

/** The arrow of the control. It points down, and up while the list is open ("group-aria-expanded/list-select:"). */
const arrowClass =
  "size-4 shrink-0 text-icon motion-safe:transition-transform group-aria-expanded/list-select:rotate-180";

/**
 * The open list: the look of a menu of the library, above the content of the
 * page. It is at least as wide as the control and at most 352 pixels wide, or
 * the width of the window minus 32 pixels, so a long choice stays on one line
 * where it can and the list is not cut at the edge of a phone. A long list
 * scrolls inside itself.
 */
const listClass =
  "absolute left-0 z-20 m-0 max-h-64 w-max max-w-[min(352px,100vw-32px)] min-w-full list-none overflow-y-auto overscroll-contain rounded-lg border border-subtle bg-surface p-1 text-primary shadow-lg";

/** Where the list is: under the control, or above it when the window has no room under it. */
const listSideClass = {
  bottom: "top-full mt-1",
  top: "bottom-full mb-1",
};

/**
 * One row. The row that the keys are on (data-active) has a quiet background.
 * A chosen row (aria-selected) has a heavier weight and shows its check mark.
 */
const rowClass = classNames(
  "flex cursor-pointer items-center gap-2 rounded-md px-2 py-2 text-sm/5 font-medium",
  "data-active:bg-primary-muted",
  "aria-selected:font-semibold",
);

/** The check mark of a row. It keeps its room while it is hidden, so the texts of the rows line up. */
const checkClass = "invisible size-4 shrink-0 text-icon-brand group-aria-selected/row:visible";

export type ListSelectLabels = {
  /** The text of the control when nothing is chosen. */
  placeholder: string;
  /**
   * The text of the control when more than 2 choices are chosen, for example
   * "3 topics". With 1 or 2 choices the control shows their names.
   */
  count: (count: number) => string;
  /** The button that removes every choice. It is shown with "multiple" while at least one choice is chosen. */
  clear: string;
};

/** The texts in English. An app gives its own in the prop "labels". */
const defaultLabels: ListSelectLabels = {
  placeholder: "Choose…",
  count: (count) => `${count} chosen`,
  clear: "Clear",
};

type ListSelectBaseProps = Omit<ComponentProps<"div">, "onChange" | "children" | "role"> & {
  /** The visible name of the control, shown above it and linked to it. */
  label: ReactNode;
  /** The choices, in the order they are shown. */
  options: readonly ListSelectOption[];
  /** The texts of the component. When missing: the texts in English. */
  labels?: Partial<ListSelectLabels>;
};

export type ListSelectSingleProps = ListSelectBaseProps & {
  /** One choice. The list closes when a choice is chosen. */
  multiple?: false;
  /** The value of the chosen choice. */
  value: string;
  /** Called with the value of the choice that the person chose. */
  onChange: (value: string) => void;
};

export type ListSelectMultipleProps = ListSelectBaseProps & {
  /** Several choices can be chosen. The list stays open while the person chooses. */
  multiple: true;
  /** The values of the chosen choices. */
  value: readonly string[];
  /** Called with the values of the chosen choices, in the order of "options". */
  onChange: (values: string[]) => void;
};

export type ListSelectProps = ListSelectSingleProps | ListSelectMultipleProps;

/** How many names the control of a select with several choices shows before it shows a count. */
const NAMES_SHOWN = 2;

/** The height of one row of the list and the largest height of the list, in pixels ("py-2 text-sm/5", "max-h-64"). */
const ROW_HEIGHT = 36;
const LIST_MAX_HEIGHT = 256;

/** After this many milliseconds without a key, the typed letters start again. */
const TYPING_PAUSE = 500;

/** A text without capital letters and without accents, to compare a typed letter with a choice. */
function plain(text: string): string {
  return text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();
}

/** The arrow of the control. The shape is the icon "chevron-down" of Lucide (https://lucide.dev, ISC license). */
function Arrow() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      data-slot="arrow"
      className={arrowClass}
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

/** The check mark of a chosen row. The shape is the icon "check" of Lucide (https://lucide.dev, ISC license). */
function Check() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      data-slot="check"
      className={checkClass}
    >
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}

/**
 * A select whose open list has the look of the library, not the look of the
 * browser: a control that shows the chosen value with an arrow, and under it
 * a list with a surface, a border and a shadow. One value, or several with
 * "multiple".
 *
 * It follows the pattern "select-only combobox" of the WAI-ARIA Authoring
 * Practices (https://www.w3.org/WAI/ARIA/apg/patterns/combobox/). The control
 * has the role "combobox" and keeps the keyboard focus the whole time; the
 * list has the role "listbox" and its rows the role "option";
 * aria-activedescendant names the row that the keys are on, and aria-selected
 * the chosen rows.
 *
 * Keys, with the focus on the control:
 * - Enter, Space, Arrow down, Arrow up: open the list on the first chosen
 *   row. Home and End open it on the first and the last row.
 * - Arrow down, Arrow up, Home, End: move over the rows.
 * - Enter, Space: choose the row. With one value the list closes; with
 *   several it stays open, and the same key removes the choice again.
 * - Escape: closes the list. The focus stays on the control.
 * - Tab: closes the list and moves on. It does not choose.
 * - A letter: goes to the next row that starts with the typed letters.
 *
 * A click outside closes the list. The list opens under the control, or
 * above it when the window has no room below.
 *
 * - "className" goes to the outermost element. Every other prop goes to the
 *   control, the <div> with the role "combobox", and "ref" points to it.
 * - The texts are the prop "labels", with English defaults.
 */
export function ListSelect(props: ListSelectProps) {
  const {
    label,
    options,
    labels: givenLabels,
    className,
    id,
    ref,
    multiple,
    value,
    onChange,
    ...divProps
  } = props;
  const labels = { ...defaultLabels, ...givenLabels };
  const generatedId = useId();
  const controlId = id ?? generatedId;
  const labelId = `${controlId}-label`;
  const listId = `${controlId}-list`;
  const optionId = (index: number) => `${controlId}-option-${index}`;

  const [open, setOpen] = useState(false);
  // The row that the keys are on.
  const [active, setActive] = useState(0);
  // True when the list is above the control: no room under it.
  const [above, setAbove] = useState(false);
  const control = useRef<HTMLDivElement>(null);
  const typed = useRef({ text: "", at: 0 });

  const chosen: readonly string[] = multiple === true ? value : [value];
  const isChosen = (option: ListSelectOption) => chosen.includes(option.value);
  const firstChosen = Math.max(0, options.findIndex(isChosen));

  // The text of the control.
  const chosenOptions = options.filter(isChosen);
  let shownValue: string;
  if (chosenOptions.length === 0) {
    shownValue = labels.placeholder;
  } else if (chosenOptions.length <= NAMES_SHOWN) {
    shownValue = chosenOptions.map((option) => option.label).join(", ");
  } else {
    shownValue = labels.count(chosenOptions.length);
  }

  useEffect(() => {
    if (!open) {
      return;
    }
    document.getElementById(`${controlId}-option-${active}`)?.scrollIntoView?.({ block: "nearest" });
  }, [open, active, controlId]);

  function show(at: number = firstChosen) {
    // The list goes above the control when the window has no room under it
    // and has room above it. Its height is known before it is drawn: a row
    // is 36 pixels high, and the list is at most 256 pixels high.
    const box = control.current?.getBoundingClientRect();
    if (box) {
      const height = Math.min(LIST_MAX_HEIGHT, options.length * ROW_HEIGHT + 10);
      setAbove(box.bottom + height + 8 > window.innerHeight && box.top - height - 8 > 0);
    }
    setActive(at);
    setOpen(true);
  }

  function choose(index: number) {
    const option = options[index];
    if (!option) {
      return;
    }
    if (multiple === true) {
      // Add it or remove it; keep the order of the choices. The list stays open.
      const next = options
        .filter((item) => (item.value === option.value ? !isChosen(item) : isChosen(item)))
        .map((item) => item.value);
      onChange(next);
      setActive(index);
    } else {
      if (option.value !== value) {
        onChange(option.value);
      }
      setOpen(false);
    }
  }

  /** The next row that starts with the typed letters, from the given row on. -1 when there is none. */
  function rowFor(text: string, from: number): number {
    const wanted = plain(text);
    for (let step = 0; step < options.length; step += 1) {
      const index = (from + step) % options.length;
      if (plain(options[index]?.label ?? "").startsWith(wanted)) {
        return index;
      }
    }
    return -1;
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    divProps.onKeyDown?.(event);
    const last = options.length - 1;
    const { key } = event;

    if (key === "Tab") {
      setOpen(false);
      return;
    }
    if (key === "Escape") {
      if (open) {
        event.preventDefault();
        // The key does not reach a Modal or a Drawer around the select.
        event.stopPropagation();
        event.nativeEvent.stopImmediatePropagation();
        setOpen(false);
      }
      return;
    }
    if (key === "Enter" || key === " ") {
      event.preventDefault();
      if (open) {
        choose(active);
      } else {
        show();
      }
      return;
    }
    if (key === "ArrowDown" || key === "ArrowUp") {
      event.preventDefault();
      if (!open) {
        show();
      } else {
        setActive((current) => (key === "ArrowDown" ? Math.min(last, current + 1) : Math.max(0, current - 1)));
      }
      return;
    }
    if (key === "Home" || key === "End") {
      event.preventDefault();
      show(key === "Home" ? 0 : last);
      return;
    }
    // A letter, a digit or another character that can be typed.
    if (key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
      const now = Date.now();
      const text = now - typed.current.at > TYPING_PAUSE ? key : typed.current.text + key;
      typed.current = { text, at: now };
      // One letter typed again goes to the next row with that letter.
      let from = 0;
      if (open) {
        from = text.length === 1 ? active + 1 : active;
      }
      const index = rowFor(text, from);
      if (index >= 0) {
        show(index);
      } else if (!open) {
        show();
      }
    }
  }

  return (
    <div className={classNames(rootClass, className)} data-slot="list-select">
      <div className={labelRowClass} data-slot="label-row">
        <span id={labelId} className={labelClass} data-slot="label">
          {label}
        </span>
        {multiple === true && chosenOptions.length > 0 ? (
          <button type="button" data-slot="clear" onClick={() => onChange([])} className={clearClass}>
            {labels.clear}
          </button>
        ) : null}
      </div>
      <div
        {...divProps}
        ref={mergeRefs(control, ref)}
        id={controlId}
        role="combobox"
        tabIndex={0}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-labelledby={labelId}
        aria-activedescendant={open ? optionId(active) : undefined}
        data-slot="control"
        onClick={(event) => {
          divProps.onClick?.(event);
          if (open) {
            setOpen(false);
          } else {
            show();
          }
        }}
        onKeyDown={handleKeyDown}
        // The focus never leaves the control while the list is open, so a
        // lost focus means a click or a Tab outside.
        onBlur={(event) => {
          divProps.onBlur?.(event);
          setOpen(false);
        }}
        className={classNames("group/list-select", controlClass)}
      >
        <span className={valueClass} data-slot="value">
          {shownValue}
        </span>
        <Arrow />
      </div>
      <ul
        id={listId}
        role="listbox"
        aria-labelledby={labelId}
        aria-multiselectable={multiple === true ? true : undefined}
        tabIndex={-1}
        hidden={!open}
        data-slot="list"
        data-side={above ? "top" : "bottom"}
        // A press on the list must not take the focus from the control.
        onMouseDown={(event) => event.preventDefault()}
        className={classNames(listClass, listSideClass[above ? "top" : "bottom"])}
      >
        {options.map((option, index) => (
          <li
            key={option.value}
            id={optionId(index)}
            role="option"
            aria-selected={isChosen(option)}
            data-active={index === active ? "" : undefined}
            data-slot="option"
            onClick={() => choose(index)}
            onMouseMove={() => setActive(index)}
            className={classNames("group/row", rowClass)}
          >
            <Check />
            <span className="min-w-0">{option.label}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

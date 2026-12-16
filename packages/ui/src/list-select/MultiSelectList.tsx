"use client";

import { useId, useState } from "react";
import type { ComponentProps } from "react";
import { CheckboxControl } from "../checkbox/CheckboxControl.js";
import { classNames } from "../shared/class-names.js";
import { OVERLAY_IGNORE_DIRTY_ATTRIBUTE } from "../shared/overlay/use-unsaved-changes.js";
import { TextInput } from "../text-input/TextInput.js";
import type { ListSelectOption } from "./list-select-options.js";

/*
 * The classes of MultiSelectList. They are the ones of the MultiSelectList of
 * the app Intraweb (components/ui/multi-select-list.tsx).
 */

/** The outermost element: the search row and the list, 8 pixels apart. */
const rootClass = "space-y-2";

/** The row with the search field and the count of the chosen items. */
const searchRowClass = "flex items-center gap-2";

const countClass = "shrink-0 text-xs text-tertiary";

/** The message when there is nothing to choose. */
const emptyClass = "text-sm text-tertiary";

/** The list: a box with a border, at most 224 pixels high, that scrolls inside itself. A line between the rows. */
const listClass = "max-h-56 divide-y divide-subtle overflow-y-auto rounded-md border border-default";

/** One row: a label with the box and the text. The pointer over it: a quiet background. */
const rowClass = "flex cursor-pointer items-center gap-2.5 px-3 py-2 text-sm text-body hover:bg-subtle";

/** The row that says the search found nothing. */
const noResultsClass = "px-3 py-2 text-sm text-tertiary";

/** The icon of the search field. The shape is the icon "search" of Lucide (https://lucide.dev, ISC license), the icon Intraweb shows here. */
function SearchIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      data-slot="search-icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m21 21-4.34-4.34" />
      <circle cx="11" cy="11" r="8" />
    </svg>
  );
}

export type MultiSelectListLabels = {
  /** The name of the search field, for a screen reader. It receives the "label" of the list. */
  search: (label: string) => string;
  /** The text shown in the empty search field. */
  searchPlaceholder: string;
  /** How many items are chosen, next to the search field. */
  selectedCount: (count: number) => string;
  /** The message when "options" is empty. */
  empty: string;
  /** The row shown when the search finds no item. */
  noResults: string;
};

/** The texts in English. An app gives its own in the prop "labels". */
const defaultLabels: MultiSelectListLabels = {
  search: (label) => `Search in ${label}`,
  searchPlaceholder: "Search…",
  selectedCount: (count) => `${count} selected`,
  empty: "Nothing to choose.",
  noResults: "No result for the search.",
};

export type MultiSelectListProps<Value extends string | number = string> = Omit<
  ComponentProps<"fieldset">,
  "onChange" | "children"
> & {
  /** The name of the group, for a screen reader. It is not shown: the app writes the visible title above the list. */
  label: string;
  /** The items, in the order they are shown. */
  options: readonly ListSelectOption<Value>[];
  /** The values of the chosen items. */
  selected: readonly Value[];
  /** Called with the values of the chosen items, in the order they were chosen. */
  onChange: (selected: Value[]) => void;
  /** The texts of the component. When missing: the texts in English. */
  labels?: Partial<MultiSelectListLabels>;
};

/**
 * A choice of several items of a long list, always open: a search field and a
 * list of checkboxes.
 *
 * - The search keeps only the items whose text contains the typed text, with
 *   no difference of capital letters. It does not change the choice: an item
 *   chosen before stays chosen while it is hidden by the search.
 * - The search field does not count as a change for the question "discard
 *   the changes?" of Modal and Drawer (data-overlay-ignore-dirty).
 * - Each row is a Checkbox of the library inside a <label>: Space changes
 *   it, and a screen reader says its text and "checked" or "not checked".
 * - "disabled" is the HTML attribute of the <fieldset>: the search field and
 *   every checkbox are then disabled.
 * - Main native element: the <fieldset>. "className", every other prop and
 *   "ref" go to it. "label" is its <legend>, which only a screen reader reads.
 * - The texts are the prop "labels", with English defaults.
 */
export function MultiSelectList<Value extends string | number = string>({
  label,
  options,
  selected,
  onChange,
  labels: givenLabels,
  className,
  ...fieldsetProps
}: MultiSelectListProps<Value>) {
  const labels = { ...defaultLabels, ...givenLabels };
  const searchId = useId();
  const [search, setSearch] = useState("");
  const chosen = new Set<Value>(selected);
  const term = search.trim().toLocaleLowerCase();
  const visible = options.filter((option) => term === "" || option.label.toLocaleLowerCase().includes(term));

  function toggle(value: Value, checked: boolean) {
    onChange(checked ? [...selected, value] : selected.filter((item) => item !== value));
  }

  return (
    <fieldset {...fieldsetProps} className={classNames(rootClass, className)}>
      <legend className="sr-only">{label}</legend>
      <div className={searchRowClass} data-slot="search-row">
        <label htmlFor={searchId} className="sr-only">
          {labels.search(label)}
        </label>
        <TextInput
          id={searchId}
          type="search"
          size="sm"
          icon={SearchIcon}
          placeholder={labels.searchPlaceholder}
          value={search}
          {...{ [OVERLAY_IGNORE_DIRTY_ATTRIBUTE]: "" }}
          onChange={(event) => setSearch(event.target.value)}
        />
        <span className={countClass} data-slot="count">
          {labels.selectedCount(selected.length)}
        </span>
      </div>
      {options.length === 0 ? (
        <p className={emptyClass} data-slot="empty">
          {labels.empty}
        </p>
      ) : (
        <ul className={listClass} data-slot="list">
          {visible.map((option) => (
            <li key={option.value}>
              <label className={rowClass} data-slot="option">
                <CheckboxControl
                  checked={chosen.has(option.value)}
                  onChange={(event) => toggle(option.value, event.target.checked)}
                />
                {option.label}
              </label>
            </li>
          ))}
          {visible.length === 0 ? (
            <li className={noResultsClass} data-slot="no-results">
              {labels.noResults}
            </li>
          ) : null}
        </ul>
      )}
    </fieldset>
  );
}

import type { ReactNode } from "react";

/*
 * The types and the lists of FilterBuilder, and of the filter model it edits.
 * They are the ones of the app Intraweb (lib/filters/filter-model.ts). This
 * file has no "use client", so a Server Component can read the lists.
 */

/** The kinds of field a filter can have. The kind chooses the operators and the control of the value. */
export const filterFieldTypes = ["text", "number", "enum", "boolean", "list"] as const;
export type FilterFieldType = (typeof filterFieldTypes)[number];

/** One choice of a field of the kind "enum": the value that is stored, and the text that is shown. */
export type FilterOption = { value: string; label: string };

/** What the function "value" of a field can return for a record. */
export type FilterFieldValue = string | number | boolean | string[] | null | undefined;

/**
 * A field a person can filter by, for example the name of a product or its
 * price. T is the type of one record of the list.
 */
export type FilterField<T> = {
  /** A short id that does not change. It is stored in the filter, so it must be safe in an address: letters, digits, "_" and "-". */
  id: string;
  /** The text shown in the list of fields. */
  label: string;
  /** The kind of the field. */
  type: FilterFieldType;
  /** The choices of a field of the kind "enum" (required for it). A field of the kind "list" can give suggestions here. */
  options?: FilterOption[];
  /** Reads the value of the field from one record. */
  value: (row: T) => FilterFieldValue;
};

/** Every operator a condition can have. Which ones a field offers depends on its kind: see filterOperatorsByType. */
export const filterOperators = [
  "contains",
  "eq",
  "starts",
  "gt",
  "gte",
  "lt",
  "lte",
  "is",
  "has",
  "empty",
] as const;
export type FilterOperator = (typeof filterOperators)[number];

/** The operators of each kind of field, in the order the list shows them. The first one is the default of a new condition. */
export const filterOperatorsByType = {
  text: ["contains", "eq", "starts", "empty"],
  number: ["eq", "gt", "gte", "lt", "lte", "empty"],
  enum: ["is"],
  boolean: ["is"],
  list: ["has", "empty"],
} as const satisfies Record<FilterFieldType, readonly FilterOperator[]>;

/** The text of each operator, for each kind of field. "eq" reads "is equal to" for a text and "=" for a number. */
export type FilterOperatorLabels = {
  [K in FilterFieldType]: Record<(typeof filterOperatorsByType)[K][number], string>;
};

/** One condition: a field, an operator and a value. "not" negates it. */
export type FilterCondition = {
  kind: "condition";
  /** The id of the field. */
  field: string;
  op: FilterOperator;
  /** The value as text, also for a number ("12,5") and a boolean ("true"). Empty for the operator "empty". */
  value: string;
  not: boolean;
};

/** A group of conditions and groups, joined with "and" or "or". "not" negates the whole group. The filter is a group. */
export type FilterGroup = {
  kind: "group";
  join: "and" | "or";
  not: boolean;
  children: FilterNode[];
};

export type FilterNode = FilterCondition | FilterGroup;

/** The place of a node: the index of each child from the root. The root is []. */
export type FilterPath = number[];

/** The texts FilterBuilder shows or gives to a screen reader. The library has no translations: an app in another language gives them. */
export type FilterBuilderLabels = {
  /** The text of the button that opens the panel. "count" is the number of conditions. */
  button: (count: number) => ReactNode;
  /** The name of that button for a screen reader. */
  buttonName: (count: number) => string;
  /** The name of the root group, for a screen reader. */
  filter: string;
  /** The name of a group inside the filter. "position" is its place, for example "2.1". */
  group: (position: string) => string;
  /** The visible text next to the checkbox that negates a condition or a group. */
  not: string;
  /** The name of the checkbox that negates the whole filter. */
  negateFilter: string;
  /** The name of the checkbox that negates a group. */
  negateGroup: string;
  /** The name of the checkbox that negates a condition. */
  negateCondition: string;
  /** The name of the select that chooses "and" or "or" for the whole filter. */
  join: string;
  /** The name of that select in a group. */
  joinGroup: string;
  /** The choice "and". */
  joinAll: string;
  /** The choice "or". */
  joinAny: string;
  /** The button that removes a group. */
  removeGroup: string;
  /** The name of the button that removes a condition. */
  removeCondition: string;
  /** The message of a filter with no condition. */
  noConditions: string;
  /** The button that adds a condition. */
  addCondition: string;
  /** The button that adds a group. */
  addGroup: string;
  /** The name of the select of the field of a condition. */
  field: string;
  /** The name of the select of the operator. */
  operator: string;
  /** The name of the control of the value. */
  value: string;
  /** The placeholder of the value of a text and of a list. */
  valuePlaceholder: string;
  /** The placeholder of the value of a number. */
  numberPlaceholder: string;
  /** The two choices of a boolean. */
  yes: string;
  no: string;
  /** The message of a condition whose field is not in "fields". */
  unknownField: (fieldId: string) => ReactNode;
  /** The text of each operator. An app that changes one gives the whole object. */
  operators: FilterOperatorLabels;
  /** The line at the bottom of the panel. null shows no line. */
  hint: ReactNode;
  /** The button that empties the filter. */
  clear: string;
};

/**
 * What ListSelect and MultiSelectList share. It is in a file with no
 * "use client", so a Server Component can read it.
 */

/**
 * One choice of a list. ListSelect has values that are texts. MultiSelectList
 * also accepts numbers, for a list of records with a numeric id.
 */
export type ListSelectOption<Value extends string | number = string> = {
  /** The value that the choice has in the code. */
  value: Value;
  /** The text of the choice. */
  label: string;
};

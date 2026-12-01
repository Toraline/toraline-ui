import { parseDecimalInput } from "../decimal-input/decimal.js";
import { filterOperatorsByType } from "./filter-builder-options.js";
import type {
  FilterCondition,
  FilterField,
  FilterFieldValue,
  FilterGroup,
  FilterNode,
  FilterOperator,
  FilterPath,
} from "./filter-builder-options.js";

/*
 * The functions that read and edit a filter. They are the ones of the app
 * Intraweb (lib/filters/filter-model.ts). The filter is plain data: an app
 * can store it where it wants, for example in the address of the page.
 */

/** A filter with no condition: a group "and" with no children. */
export const emptyFilter = (): FilterGroup => ({ kind: "group", join: "and", not: false, children: [] });

/** The operators a field offers, from its kind. */
export function operatorsOf<T>(field: FilterField<T>): readonly FilterOperator[] {
  return filterOperatorsByType[field.type];
}

/** A new condition on a field: its first operator, and a value that already makes sense. */
export function newCondition<T>(field: FilterField<T>): FilterCondition {
  return {
    kind: "condition",
    field: field.id,
    op: operatorsOf(field)[0] ?? "eq",
    value: field.type === "boolean" ? "true" : field.type === "enum" ? (field.options?.[0]?.value ?? "") : "",
    not: false,
  };
}

/** How many conditions the node holds, at every depth. */
export function countConditions(node: FilterNode): number {
  return node.kind === "condition"
    ? 1
    : node.children.reduce((total, child) => total + countConditions(child), 0);
}

/** Lowercase and without accents, so "pao" finds "Pão". */
function normalize(text: string): string {
  return text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .trim();
}

function isEmpty(value: FilterFieldValue): boolean {
  return value === null || value === undefined || value === "" || (Array.isArray(value) && value.length === 0);
}

function matchCondition<T>(condition: FilterCondition, row: T, field: FilterField<T>): boolean {
  const value = field.value(row);
  if (condition.op === "empty") {
    return isEmpty(value);
  }
  switch (field.type) {
    case "text": {
      // A condition with no value yet does not filter: the person is still typing.
      if (!condition.value.trim()) return true;
      const text = normalize(String(value ?? ""));
      const target = normalize(condition.value);
      if (condition.op === "eq") return text === target;
      if (condition.op === "starts") return text.startsWith(target);
      return text.includes(target);
    }
    case "number": {
      const target = parseDecimalInput(condition.value);
      if (target === null || Number.isNaN(target)) return true;
      if (typeof value !== "number") return false;
      if (condition.op === "gt") return value > target;
      if (condition.op === "gte") return value >= target;
      if (condition.op === "lt") return value < target;
      if (condition.op === "lte") return value <= target;
      return value === target;
    }
    case "enum":
      return String(value ?? "") === condition.value;
    case "boolean":
      return String(value === true) === condition.value;
    case "list": {
      if (!condition.value.trim()) return true;
      const target = normalize(condition.value);
      return Array.isArray(value) && value.some((item) => normalize(item) === target);
    }
  }
}

/** The field of a condition, when the condition is valid: a known field, and an operator of its kind. */
export function conditionField<T>(
  condition: FilterCondition,
  fields: FilterField<T>[],
): FilterField<T> | undefined {
  const field = fields.find((candidate) => candidate.id === condition.field);
  return field && (operatorsOf(field) as readonly FilterOperator[]).includes(condition.op) ? field : undefined;
}

/** A condition that does not fit the fields: its field is unknown, or its operator is not one of the field's kind. */
export type FilterProblem =
  | { kind: "unknown-field"; field: string }
  | { kind: "unknown-operator"; field: string; op: FilterOperator };

/** The conditions that do not fit these fields, for example from an old link. The filter ignores them. */
export function filterProblems<T>(node: FilterNode, fields: FilterField<T>[]): FilterProblem[] {
  if (node.kind === "group") {
    return node.children.flatMap((child) => filterProblems(child, fields));
  }
  if (!fields.some((field) => field.id === node.field)) {
    return [{ kind: "unknown-field", field: node.field }];
  }
  return conditionField(node, fields) ? [] : [{ kind: "unknown-operator", field: node.field, op: node.op }];
}

/** null: the node is ignored (a condition that is not valid, a group with no valid condition). */
function evaluate<T>(node: FilterNode, row: T, fields: FilterField<T>[]): boolean | null {
  let result: boolean;
  if (node.kind === "condition") {
    const field = conditionField(node, fields);
    if (!field) return null;
    result = matchCondition(node, row, field);
  } else {
    const results = node.children
      .map((child) => evaluate(child, row, fields))
      .filter((value): value is boolean => value !== null);
    if (results.length === 0) return null;
    result = node.join === "and" ? results.every(Boolean) : results.some(Boolean);
  }
  return node.not ? !result : result;
}

/** Does the record pass the filter? An empty group and a condition that is not valid let every record pass. */
export function matchesFilter<T>(node: FilterNode, row: T, fields: FilterField<T>[]): boolean {
  return evaluate(node, row, fields) ?? true;
}

/** The records that pass the filter. With no condition, every record. */
export function applyFilter<T>(rows: readonly T[], filter: FilterGroup, fields: FilterField<T>[]): T[] {
  return countConditions(filter) === 0 ? [...rows] : rows.filter((row) => matchesFilter(filter, row, fields));
}

/** The node at the path. */
export function nodeAt(root: FilterGroup, path: FilterPath): FilterNode {
  return path.reduce<FilterNode>((node, index) => {
    const child = node.kind === "group" ? node.children[index] : undefined;
    if (!child) throw new Error(`No node at the path ${JSON.stringify(path)}`);
    return child;
  }, root);
}

/** The filter with the node at "path" replaced by what "update" returns. The filter given is not changed. */
export function updateNode(
  root: FilterGroup,
  path: FilterPath,
  update: (node: FilterNode) => FilterNode,
): FilterGroup {
  if (path.length === 0) {
    return update(root) as FilterGroup;
  }
  const [index, ...rest] = path;
  return {
    ...root,
    children: root.children.map((child, childIndex) =>
      childIndex !== index
        ? child
        : rest.length === 0
          ? update(child)
          : updateNode(child as FilterGroup, rest, update),
    ),
  };
}

/** The filter without the node at "path". */
export function removeNode(root: FilterGroup, path: FilterPath): FilterGroup {
  const parentPath = path.slice(0, -1);
  const index = path[path.length - 1];
  return updateNode(root, parentPath, (parent) => ({
    ...(parent as FilterGroup),
    children: (parent as FilterGroup).children.filter((_, childIndex) => childIndex !== index),
  }));
}

/** The filter with "node" added at the end of the group at "groupPath". */
export function appendNode(root: FilterGroup, groupPath: FilterPath, node: FilterNode): FilterGroup {
  return updateNode(root, groupPath, (group) => ({
    ...(group as FilterGroup),
    children: [...(group as FilterGroup).children, node],
  }));
}

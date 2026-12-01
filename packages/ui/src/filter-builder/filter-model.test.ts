import { describe, expect, test } from "vitest";
import {
  appendNode,
  applyFilter,
  conditionField,
  countConditions,
  emptyFilter,
  filterOperatorsByType,
  filterProblems,
  newCondition,
  nodeAt,
  removeNode,
  updateNode,
} from "./index";
import type { FilterCondition, FilterField, FilterGroup, FilterOperator } from "./index";

/*
 * The tests of the filter model. They are the ones of the app Intraweb
 * (lib/filters/filters.test.ts), with the problems as data in the place of
 * Portuguese text.
 */

type Row = { name: string; price: number | null; category: number; active: boolean; tags: string[] };

const rows: Row[] = [
  { name: "Pão de queijo", price: 16, category: 1, active: true, tags: ["sem glúten"] },
  { name: "Brownie", price: 14, category: 2, active: true, tags: [] },
  { name: "Bolo (fatia), cenoura", price: null, category: 2, active: false, tags: ["vegano"] },
];

const fields: FilterField<Row>[] = [
  { id: "name", label: "Name", type: "text", value: (row) => row.name },
  { id: "price-1", label: "Price", type: "number", value: (row) => row.price },
  {
    id: "category",
    label: "Category",
    type: "enum",
    options: [
      { value: "1", label: "Savory" },
      { value: "2", label: "Sweet" },
    ],
    value: (row) => String(row.category),
  },
  { id: "active", label: "Active", type: "boolean", value: (row) => row.active },
  { id: "tags", label: "Tags", type: "list", value: (row) => row.tags },
];

const names = (filter: FilterGroup) => applyFilter(rows, filter, fields).map((row) => row.name);

const cond = (field: string, op: FilterOperator, value = "", not = false): FilterCondition => ({
  kind: "condition",
  field,
  op,
  value,
  not,
});

describe("filter model", () => {
  test("combines AND and OR, and NOT on conditions and groups", () => {
    const filter: FilterGroup = {
      kind: "group",
      join: "and",
      not: false,
      children: [
        cond("category", "is", "2"),
        {
          kind: "group",
          join: "or",
          not: true,
          children: [cond("price-1", "gte", "15"), cond("price-1", "empty")],
        },
      ],
    };
    expect(names(filter)).toEqual(["Brownie"]);
    expect(names({ ...filter, join: "or" })).toEqual(["Brownie", "Bolo (fatia), cenoura"]);
    expect(names({ ...filter, not: true })).toEqual(["Pão de queijo", "Bolo (fatia), cenoura"]);
  });

  test("matches a text without accents or case, a number with a comma, a list by item, a boolean, and an empty value", () => {
    expect(names({ ...emptyFilter(), children: [cond("name", "contains", "PAO")] })).toEqual(["Pão de queijo"]);
    expect(names({ ...emptyFilter(), children: [cond("name", "starts", "bro")] })).toEqual(["Brownie"]);
    expect(names({ ...emptyFilter(), children: [cond("name", "eq", "brownie")] })).toEqual(["Brownie"]);
    expect(names({ ...emptyFilter(), children: [cond("price-1", "lt", "15,5")] })).toEqual(["Brownie"]);
    expect(names({ ...emptyFilter(), children: [cond("price-1", "gt", "15")] })).toEqual(["Pão de queijo"]);
    expect(names({ ...emptyFilter(), children: [cond("price-1", "lte", "14")] })).toEqual(["Brownie"]);
    expect(names({ ...emptyFilter(), children: [cond("price-1", "eq", "16")] })).toEqual(["Pão de queijo"]);
    expect(names({ ...emptyFilter(), children: [cond("tags", "has", "sem gluten")] })).toEqual(["Pão de queijo"]);
    expect(names({ ...emptyFilter(), children: [cond("active", "is", "false")] })).toEqual([
      "Bolo (fatia), cenoura",
    ]);
    expect(names({ ...emptyFilter(), children: [cond("tags", "empty", "", true)] })).toEqual([
      "Pão de queijo",
      "Bolo (fatia), cenoura",
    ]);
    expect(names({ ...emptyFilter(), children: [cond("price-1", "empty")] })).toEqual(["Bolo (fatia), cenoura"]);
  });

  test("a condition with no value yet, or a number that is not valid, does not filter", () => {
    expect(names({ ...emptyFilter(), children: [cond("name", "contains", " ")] })).toHaveLength(3);
    expect(names({ ...emptyFilter(), children: [cond("tags", "has", "")] })).toHaveLength(3);
    expect(names({ ...emptyFilter(), children: [cond("price-1", "gt", "abc")] })).toHaveLength(3);
  });

  test("a new condition has the first operator of the kind of its field, and a value that makes sense", () => {
    expect(newCondition(fields[0]!)).toEqual(cond("name", "contains"));
    expect(newCondition(fields[1]!)).toEqual(cond("price-1", "eq"));
    expect(newCondition(fields[2]!)).toEqual(cond("category", "is", "1"));
    expect(newCondition(fields[3]!)).toEqual(cond("active", "is", "true"));
    expect(newCondition(fields[4]!)).toEqual(cond("tags", "has"));
    for (const type of Object.keys(filterOperatorsByType) as (keyof typeof filterOperatorsByType)[]) {
      expect(filterOperatorsByType[type].length).toBeGreaterThan(0);
    }
  });

  test("edits the tree without changing the filter given", () => {
    const start = appendNode(emptyFilter(), [], { ...emptyFilter(), join: "or" });
    const withCondition = appendNode(start, [0], cond("name", "contains", "bo"));
    const edited = updateNode(withCondition, [0, 0], (node) => ({ ...node, not: true }));
    expect(countConditions(edited)).toBe(1);
    expect(start.children[0]).toMatchObject({ children: [] });
    expect(edited).toMatchObject({ children: [{ children: [{ not: true }] }] });
    expect(nodeAt(edited, [0, 0])).toEqual(cond("name", "contains", "bo", true));
    expect(nodeAt(edited, [])).toBe(edited);
    expect(removeNode(edited, [0, 0])).toMatchObject({ children: [{ children: [] }] });
    expect(() => nodeAt(edited, [3])).toThrow(/No node/);
  });

  test("lists the conditions that do not fit the fields, and ignores them", () => {
    const filter: FilterGroup = {
      ...emptyFilter(),
      join: "or",
      children: [cond("color", "is", "red"), cond("price-1", "contains", "1"), cond("name", "contains", "brow")],
    };
    expect(filterProblems(filter, fields)).toEqual([
      { kind: "unknown-field", field: "color" },
      { kind: "unknown-operator", field: "price-1", op: "contains" },
    ]);
    expect(conditionField(cond("price-1", "contains", "1"), fields)).toBeUndefined();
    expect(conditionField(cond("price-1", "gt", "1"), fields)).toBe(fields[1]);
    expect(names(filter)).toEqual(["Brownie"]);
    expect(filterProblems(emptyFilter(), fields)).toEqual([]);
  });
});

"use client";

import type { ReactNode } from "react";
import { Button } from "../button/Button.js";
import { CheckboxControl } from "../checkbox/CheckboxControl.js";
import { DecimalInput } from "../decimal-input/DecimalInput.js";
import { IconButton } from "../icon-button/IconButton.js";
import { Popover } from "../popover/Popover.js";
import type { PopoverProps } from "../popover/Popover.js";
import { Select } from "../select/Select.js";
import { classNames } from "../shared/class-names.js";
import type { IconComponent } from "../shared/icon.js";
import { TextInput } from "../text-input/TextInput.js";
import type {
  FilterBuilderLabels,
  FilterCondition,
  FilterField,
  FilterGroup,
  FilterOperator,
  FilterPath,
} from "./filter-builder-options.js";
import {
  appendNode,
  countConditions,
  emptyFilter,
  newCondition,
  nodeAt,
  operatorsOf,
  removeNode,
  updateNode,
} from "./filter-model.js";

/*
 * The classes are the ones of the FilterBuilder of the app Intraweb
 * (components/ui/filter-builder.tsx). The panel, the button, the selects, the
 * fields, the checkboxes and the buttons are the components of this library,
 * which Intraweb already used.
 */

/** The panel: 704 pixels wide (the 44rem of Intraweb), and never wider than the window less 32 pixels. */
const panelWidthClass = "w-176 max-w-[calc(100vw-var(--spacing)*8)]";

/** The content of the panel: the root group and the line at the bottom, 12 pixels apart. */
const contentClass = "space-y-3";

/** The line at the bottom: the hint on the left, the button that clears on the right, above a quiet line. */
const footerClass = "flex items-center justify-between gap-3 border-t border-subtle pt-3";
const hintClass = "text-xs text-tertiary";

/** The root group: its parts 8 pixels apart. */
const rootGroupClass = "space-y-2";
/** A group inside the filter: a box with a quiet background and a border. */
const innerGroupClass = "space-y-2 rounded-md border border-default bg-subtle p-3";

/** The first line of a group: the NOT checkbox, the select "and"/"or", and the button that removes the group. */
const groupHeaderClass = "flex flex-wrap items-center gap-2 text-sm text-body";
const emptyClass = "text-sm text-tertiary";
/** The line with the two buttons that add a condition or a group. */
const addClass = "flex gap-2";

/** One condition: its controls in one line, which wraps in a narrow panel. */
const conditionClass = "flex flex-wrap items-center gap-2";
/** A condition whose field is unknown: a warning and the button that removes it. */
const unknownClass = "flex items-center justify-between gap-2 text-sm text-warning";

/** The label around the NOT checkbox: the box and the text "NOT" in the small label style of Intraweb. */
const notClass = "flex items-center gap-1.5 font-heading text-xs/4 font-medium text-secondary";

/** The widths of the controls, in multiples of 4 pixels: the ones of Intraweb. */
const joinClass = "w-auto";
const fieldClass = "w-48";
const operatorClass = "w-28";
const choiceClass = "w-44";
const inputClass = "w-40";

/** "plus" of Lucide (https://lucide.dev, ISC license): the icon of the buttons that add. It is decoration. */
const PlusIcon: IconComponent = (props) => (
  <svg
    {...props}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M5 12h14" />
    <path d="M12 5v14" />
  </svg>
);

/** "x" of Lucide: the icon of the button that removes a condition. It is decoration. */
const RemoveIcon: IconComponent = (props) => (
  <svg
    {...props}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M18 6 6 18" />
    <path d="m6 6 12 12" />
  </svg>
);

/** The texts in English. An app gives its own in the prop "labels". */
const defaultLabels: FilterBuilderLabels = {
  button: (count) => (count > 0 ? `Filters (${count})` : "Filters"),
  buttonName: (count) => (count > 0 ? `Advanced filters, ${count} conditions` : "Advanced filters"),
  filter: "Filter",
  group: (position) => `Group ${position}`,
  not: "NOT",
  negateFilter: "Negate the whole filter",
  negateGroup: "Negate the group",
  negateCondition: "Negate the condition",
  join: "Combine the conditions",
  joinGroup: "Combine the conditions of the group",
  joinAll: "All the conditions (AND)",
  joinAny: "Any condition (OR)",
  removeGroup: "Remove the group",
  removeCondition: "Remove the condition",
  noConditions: "No condition. Add one to filter the list.",
  addCondition: "Condition",
  addGroup: "Group",
  field: "Field",
  operator: "Operator",
  value: "Value",
  valuePlaceholder: "Value",
  numberPlaceholder: "0",
  yes: "Yes",
  no: "No",
  unknownField: (fieldId) => `Unknown field "${fieldId}" (ignored)`,
  operators: {
    text: { contains: "contains", eq: "is equal to", starts: "starts with", empty: "is empty" },
    number: { eq: "=", gt: ">", gte: "≥", lt: "<", lte: "≤", empty: "is empty" },
    enum: { is: "is" },
    boolean: { is: "is" },
    list: { has: "contains", empty: "is empty" },
  },
  hint: "The filter is in the address of the page: save the link to come back to it.",
  clear: "Clear filters",
};

export type FilterBuilderProps<T> = Omit<PopoverProps, "label" | "children" | "value" | "defaultValue" | "onChange"> & {
  /** The fields a person can filter by. A new condition starts on the first one. With no field, the buttons that add are disabled. */
  fields: FilterField<T>[];
  /** The filter. Start with emptyFilter(). */
  value: FilterGroup;
  /** Receives the new filter after each change. The filter given in "value" is not changed. */
  onChange: (next: FilterGroup) => void;
  /** How many levels of group inside a group a person can add. 0: only conditions. When missing: 2. */
  maxDepth?: number;
  /** The texts. Each one that is missing has its English default. */
  labels?: Partial<FilterBuilderLabels>;
};

type EditorProps<T> = {
  fields: FilterField<T>[];
  root: FilterGroup;
  onChange: (next: FilterGroup) => void;
  path: FilterPath;
  labels: FilterBuilderLabels;
};

/**
 * A button "Filters" with a panel to build a filter from conditions on the
 * fields of a list: each condition has a field, an operator and a value. The
 * conditions are joined with AND or OR, can be negated, and can be put in
 * groups. The app stores the filter (plain data) and filters its records with
 * applyFilter.
 *
 * - It is a Popover with the panel aligned to the right of the button. Enter,
 *   Space and a press open the panel; Escape and a press outside close it.
 * - Every control of the panel is a native control of the library: Select,
 *   TextInput, DecimalInput, CheckboxControl, Button and IconButton. The
 *   keyboard works as in each of them.
 * - "className" goes to the outermost element, which holds the button and the
 *   panel. Every other prop and "ref" go to the <button>.
 */
export function FilterBuilder<T>({
  fields,
  value,
  onChange,
  maxDepth = 2,
  labels: givenLabels,
  align = "right",
  panelClassName,
  ...popoverProps
}: FilterBuilderProps<T>) {
  const labels = { ...defaultLabels, ...givenLabels };
  const count = countConditions(value);
  return (
    <Popover
      {...popoverProps}
      label={labels.button(count)}
      aria-label={labels.buttonName(count)}
      align={align}
      panelClassName={classNames(panelWidthClass, panelClassName)}
    >
      <div className={contentClass} data-slot="content">
        <GroupEditor fields={fields} root={value} onChange={onChange} path={[]} maxDepth={maxDepth} labels={labels} />
        <div className={footerClass} data-slot="footer">
          {labels.hint ? (
            <p className={hintClass} data-slot="hint">
              {labels.hint}
            </p>
          ) : (
            <span />
          )}
          {count > 0 ? (
            <Button variant="ghost" size="sm" data-slot="clear" onClick={() => onChange(emptyFilter())}>
              {labels.clear}
            </Button>
          ) : null}
        </div>
      </div>
    </Popover>
  );
}

function GroupEditor<T>({ fields, root, onChange, path, maxDepth, labels }: EditorProps<T> & { maxDepth: number }) {
  const group = nodeAt(root, path) as FilterGroup;
  const depth = path.length;
  const update = (patch: Partial<FilterGroup>) =>
    onChange(updateNode(root, path, (node) => ({ ...(node as FilterGroup), ...patch })));
  const firstField = fields[0];

  return (
    <div
      role="group"
      aria-label={depth === 0 ? labels.filter : labels.group(path.map((index) => index + 1).join("."))}
      className={depth > 0 ? innerGroupClass : rootGroupClass}
      data-slot="group"
      data-depth={depth}
    >
      <div className={groupHeaderClass} data-slot="group-header">
        <NotToggle
          checked={group.not}
          label={depth === 0 ? labels.negateFilter : labels.negateGroup}
          text={labels.not}
          onChange={(not) => update({ not })}
        />
        <Select
          aria-label={depth === 0 ? labels.join : labels.joinGroup}
          value={group.join}
          onChange={(event) => update({ join: event.target.value as FilterGroup["join"] })}
          size="sm"
          className={joinClass}
          data-slot="join"
        >
          <option value="and">{labels.joinAll}</option>
          <option value="or">{labels.joinAny}</option>
        </Select>
        {depth > 0 ? (
          <Button variant="ghost" size="sm" data-slot="remove-group" onClick={() => onChange(removeNode(root, path))}>
            {labels.removeGroup}
          </Button>
        ) : null}
      </div>

      {group.children.length === 0 && depth === 0 ? (
        <p className={emptyClass} data-slot="empty">
          {labels.noConditions}
        </p>
      ) : null}

      {group.children.map((child, index) =>
        child.kind === "group" ? (
          <GroupEditor
            key={index}
            fields={fields}
            root={root}
            onChange={onChange}
            path={[...path, index]}
            maxDepth={maxDepth}
            labels={labels}
          />
        ) : (
          <ConditionEditor
            key={index}
            fields={fields}
            root={root}
            onChange={onChange}
            path={[...path, index]}
            labels={labels}
          />
        ),
      )}

      <div className={addClass} data-slot="add">
        <Button
          variant="secondary"
          size="sm"
          disabled={!firstField}
          icon={PlusIcon}
          data-slot="add-condition"
          onClick={() => {
            if (firstField) onChange(appendNode(root, path, newCondition(firstField)));
          }}
        >
          {labels.addCondition}
        </Button>
        {depth < maxDepth ? (
          <Button
            variant="secondary"
            size="sm"
            disabled={!firstField}
            icon={PlusIcon}
            data-slot="add-group"
            onClick={() => {
              if (!firstField) return;
              onChange(
                appendNode(root, path, {
                  ...emptyFilter(),
                  join: group.join === "and" ? "or" : "and",
                  children: [newCondition(firstField)],
                }),
              );
            }}
          >
            {labels.addGroup}
          </Button>
        ) : null}
      </div>
    </div>
  );
}

function ConditionEditor<T>({ fields, root, onChange, path, labels }: EditorProps<T>) {
  const condition = nodeAt(root, path) as FilterCondition;
  const field = fields.find((candidate) => candidate.id === condition.field);
  const update = (patch: Partial<FilterCondition>) =>
    onChange(updateNode(root, path, (node) => ({ ...(node as FilterCondition), ...patch })));
  const remove = (
    <IconButton
      icon={RemoveIcon}
      size="sm"
      aria-label={labels.removeCondition}
      data-slot="remove-condition"
      onClick={() => onChange(removeNode(root, path))}
    />
  );

  if (!field) {
    return (
      <div className={unknownClass} data-slot="unknown-field">
        <span>{labels.unknownField(condition.field)}</span>
        {remove}
      </div>
    );
  }

  const operatorLabels = labels.operators[field.type] as Record<string, string>;

  return (
    <div className={conditionClass} data-slot="condition">
      <NotToggle
        checked={condition.not}
        label={labels.negateCondition}
        text={labels.not}
        onChange={(not) => update({ not })}
      />
      <Select
        aria-label={labels.field}
        value={field.id}
        onChange={(event) => {
          const next = fields.find((candidate) => candidate.id === event.target.value);
          if (next) update({ ...newCondition(next), not: condition.not });
        }}
        size="sm"
        className={fieldClass}
        data-slot="field"
      >
        {fields.map((candidate) => (
          <option key={candidate.id} value={candidate.id}>
            {candidate.label}
          </option>
        ))}
      </Select>
      <Select
        aria-label={labels.operator}
        value={condition.op}
        onChange={(event) => update({ op: event.target.value as FilterOperator })}
        size="sm"
        className={operatorClass}
        data-slot="operator"
      >
        {operatorsOf(field).map((op) => (
          <option key={op} value={op}>
            {operatorLabels[op] ?? op}
          </option>
        ))}
      </Select>
      {condition.op === "empty" ? null : (
        <ValueInput field={field} value={condition.value} labels={labels} onChange={(value) => update({ value })} />
      )}
      {remove}
    </div>
  );
}

function ValueInput<T>({
  field,
  value,
  labels,
  onChange,
}: {
  field: FilterField<T>;
  value: string;
  labels: FilterBuilderLabels;
  onChange: (value: string) => void;
}) {
  if (field.type === "boolean" || field.type === "enum") {
    const options =
      field.type === "boolean"
        ? [
            { value: "true", label: labels.yes },
            { value: "false", label: labels.no },
          ]
        : (field.options ?? []);
    return (
      <Select
        aria-label={labels.value}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        size="sm"
        className={choiceClass}
        data-slot="value"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </Select>
    );
  }
  const Input = field.type === "number" ? DecimalInput : TextInput;
  return (
    <Input
      aria-label={labels.value}
      value={value}
      placeholder={field.type === "number" ? labels.numberPlaceholder : labels.valuePlaceholder}
      onChange={(event) => onChange(event.target.value)}
      size="sm"
      className={inputClass}
      data-slot="value"
    />
  );
}

/** The checkbox that negates a condition or a group, with the text "NOT" after it. Its name for a screen reader is "label". */
function NotToggle({
  checked,
  label,
  text,
  onChange,
}: {
  checked: boolean;
  label: string;
  text: ReactNode;
  onChange: (value: boolean) => void;
}) {
  return (
    <label className={notClass} title={label} data-slot="not">
      <CheckboxControl aria-label={label} checked={checked} onChange={(event) => onChange(event.target.checked)} />
      {text}
    </label>
  );
}

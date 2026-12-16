import type { ComponentProps, ReactNode } from "react";
import { classNames } from "../shared/class-names.js";

/*
 * The classes are the ones of the ListWithDetail of the app Intraweb
 * (components/ui/record-detail.tsx).
 */

/** A column; from the breakpoint "xl" of Tailwind CSS (a screen 1280 pixels wide or more) a row, with the parts at the top. */
const rootClass = "flex flex-col gap-4 xl:flex-row xl:items-start";

/** The table takes the width that is left. */
const listClass = "min-w-0 flex-1";

/**
 * The detail comes before the table on a narrow screen. From "xl" it is next
 * to the table: 52% of the width, and at most 768 pixels (the spacing step 192).
 */
const detailClass = "order-first xl:order-none xl:w-[min(--spacing(192),52%)] xl:shrink-0";

export type ListWithDetailProps = ComponentProps<"div"> & {
  /** The open detail, usually a RecordDetail with mode="panel". Without it, the table takes the whole width. */
  detail?: ReactNode;
  /** The table, usually a DataGrid. */
  children?: ReactNode;
};

/**
 * A table with the detail of the open record next to it, without covering
 * it. From a screen 1280 pixels wide the two share the width; below that the
 * detail comes before the table.
 *
 * - "className" is added after the library's classes. Every other prop goes
 *   to the outer <div>, and "ref" points to it.
 */
export function ListWithDetail({ detail, className, children, ...divProps }: ListWithDetailProps) {
  return (
    <div {...divProps} className={classNames(rootClass, className)}>
      <div className={listClass} data-slot="list">
        {children}
      </div>
      {detail ? (
        <div className={detailClass} data-slot="detail">
          {detail}
        </div>
      ) : null}
    </div>
  );
}

import type { ComponentProps, ReactNode } from "react";
import { useId } from "react";
import { classNames } from "../shared/class-names.js";

/*
 * The classes of a gray shape. They are the ones of the Skeleton of the
 * portfolio monorepo (packages/ui/src/components/skeleton.tsx): a quiet
 * background (the token "bg-muted", which follows the theme), the corner of a
 * field, and a slow pulse. The pulse has the Tailwind variant "motion-safe:",
 * so a person who asked the device for less motion sees a still shape.
 */
const shapeClass = "rounded-md bg-muted motion-safe:animate-pulse";

export type SkeletonProps = ComponentProps<"span"> & {
  /**
   * The size and the shape, as classes: for example "h-4 w-40" for one line of
   * text, "h-24 w-full" for a block, or "size-8 rounded-full" for an avatar.
   * The shape has no size of its own.
   */
  className?: string;
};

/**
 * A skeleton: a gray shape in the place of a text, a number or a card while
 * its data loads.
 *
 * - It is a <span> shown as a block. It says nothing to a screen reader
 *   ("aria-hidden"): the SkeletonGroup around it says once that the part is
 *   loading.
 * - "className" is added after the library's classes, and gives the size.
 *   Every other prop goes to the <span>, and "ref" points to it.
 */
export function Skeleton({ className, ...spanProps }: SkeletonProps) {
  return (
    <span
      {...spanProps}
      aria-hidden="true"
      className={classNames("block", shapeClass, className)}
      data-slot="skeleton"
    />
  );
}

export type SkeletonValueProps = Omit<ComponentProps<"span">, "children"> & {
  /**
   * What the gray shape stands for, for a screen reader that reads the line,
   * for example "Loading". It is not shown, and it is not announced by itself:
   * a SkeletonGroup, or the page, says once that the part is loading. When
   * missing: "Loading".
   */
  label?: string;
  /** The size of the gray shape, as classes. When missing: "h-4 w-24", one short value. */
  className?: string;
};

/**
 * One value that is not there yet, inside a line that is: the label of a
 * field stays ("Checks:"), and this gray shape takes the place of its value.
 *
 * - It is one <span> in the line of text ("inline-block", aligned to the
 *   middle of the line), with the label inside it for a screen reader only.
 *   A screen reader that reads the line hears "Checks: Loading".
 * - "className" is added after the library's classes, and gives the size.
 *   Every other prop goes to the <span>, and "ref" points to it.
 */
export function SkeletonValue({ label = "Loading", className, ...spanProps }: SkeletonValueProps) {
  return (
    <span
      {...spanProps}
      className={classNames("inline-block h-4 w-24 align-middle", shapeClass, className)}
      data-slot="skeleton-value"
    >
      <span className="sr-only">{label}</span>
    </span>
  );
}

export type SkeletonGroupProps = Omit<ComponentProps<"div">, "children"> & {
  /**
   * What is loading, for a screen reader, for example "Loading the tasks.".
   * It is not shown. The library holds no text for it: the app gives it,
   * translated.
   */
  label: string;
  /** The gray shapes, laid out like the content that they stand for. */
  children: ReactNode;
  /** Classes for the layout of the shapes, for example "flex flex-col gap-2". */
  className?: string;
};

/**
 * The part of a page that is loading: the gray shapes of its content, and
 * one sentence for a screen reader. Only this part is gray; the rest of the
 * page stays in its place.
 *
 * - It is a <div> with role="status" and aria-busy="true": a screen reader
 *   says the sentence when it has time, and knows that the part is busy. The
 *   sentence is also the accessible name of the group ("aria-labelledby"
 *   points to it): a role "status" takes no name from its content.
 * - It has no classes of its own. "className" lays out the shapes. Every other
 *   prop goes to the <div>, and "ref" points to it.
 */
export function SkeletonGroup({ label, children, className, ...divProps }: SkeletonGroupProps) {
  const labelId = useId();
  return (
    <div
      {...divProps}
      role="status"
      aria-busy="true"
      aria-labelledby={labelId}
      className={className}
      data-slot="skeleton-group"
    >
      <span id={labelId} className="sr-only" data-slot="label">
        {label}
      </span>
      {children}
    </div>
  );
}

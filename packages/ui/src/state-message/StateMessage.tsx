import type { ComponentProps, ReactNode } from "react";
import { classNames } from "../shared/class-names.js";

/** The states a message can say. The app always names one: there is no default. */
export const stateMessageKinds = ["loading", "empty", "error"] as const;
export type StateMessageKind = (typeof stateMessageKinds)[number];

/*
 * The classes of the box. They are the ones of the StateMessage of the
 * portfolio monorepo (packages/ui/src/components/state-message.tsx): a
 * bordered box with a padding of 16 pixels, the text first and the action
 * 12 pixels under it, both at the left.
 */
const rootClass = "flex flex-col items-start gap-3 rounded-md border p-4";

/** The colors of each kind. Every color is a token class, so the box follows both themes. */
const kindClass: Record<StateMessageKind, string> = {
  loading: "border-default bg-surface text-secondary",
  empty: "border-default bg-surface text-secondary",
  error: "border-error bg-error text-error",
};

/**
 * What a screen reader does with each kind: "status" is read when it has
 * time, "alert" is read at once.
 */
const kindRole: Record<StateMessageKind, "status" | "alert"> = {
  loading: "status",
  empty: "status",
  error: "alert",
};

/** The text. "m-0" keeps the box the same in an app whose base CSS gives a <p> a margin. */
const textClass = "m-0";

export type StateMessageProps = ComponentProps<"div"> & {
  /**
   * What the message says. "loading": the answer is not there yet. "empty":
   * the answer has no rows. "error": the request failed.
   */
  kind: StateMessageKind;
  /** The text of the message. The library holds no text: the app gives it, translated. */
  children: ReactNode;
  /** A control under the text, for example a button that sends the request again. */
  action?: ReactNode;
};

/**
 * One line that says the state of a list or a page: loading, empty or failed,
 * in a bordered box. For the large form with an icon and a title, see EmptyState.
 *
 * - "loading" and "empty" have role="status": a screen reader reads the text
 *   when it has time. "error" has role="alert": it reads the text at once.
 * - "className" is added after the library's classes. Every other prop goes
 *   to the <div>, and "ref" points to it.
 */
export function StateMessage({ kind, action, className, children, ...divProps }: StateMessageProps) {
  return (
    <div
      {...divProps}
      role={kindRole[kind]}
      className={classNames(rootClass, kindClass[kind], className)}
      data-variant={kind}
    >
      <p className={textClass} data-slot="text">
        {children}
      </p>
      {action}
    </div>
  );
}

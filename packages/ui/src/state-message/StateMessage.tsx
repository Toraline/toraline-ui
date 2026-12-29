import type { ComponentProps, ReactNode } from "react";
import { CloseButton } from "../close-button/CloseButton.js";
import { classNames } from "../shared/class-names.js";
import { ErrorIcon } from "../shared/ErrorIcon.js";
import { hasContent } from "../shared/field-messages.js";

/** The states a message can say. The app always names one: there is no default. */
export const stateMessageKinds = ["loading", "empty", "warning", "error"] as const;
export type StateMessageKind = (typeof stateMessageKinds)[number];

/*
 * The classes of the box. They are the ones of the StateMessage of the
 * portfolio monorepo (packages/ui/src/components/state-message.tsx): a
 * bordered box with a padding of 16 pixels, the text first and the action
 * 12 pixels under it, both at the left.
 */
const rootClass = "flex items-start gap-3 rounded-md border p-4";
/** The text and the action, one under the other. */
const columnClass = "flex-col";

/** With a title the message has up to three texts, in the size of a form: 14 pixels. */
const titledClass = "font-body text-sm";
const iconClass = "mt-0.5 size-4 shrink-0";
/** A long word goes to the next line, so nothing is wider than the box. */
const contentClass = "flex min-w-0 flex-1 flex-col items-start gap-3 wrap-anywhere";
const textsClass = "flex max-w-full flex-col gap-1";
const titleClass = "m-0 font-medium";

/** The button of 32 pixels goes into the padding of the box, so its cross is on the first line and the box is not taller. */
const closeClass = "-my-1.5 -mr-1.5";

/** The colors of each kind. Every color is a token class, so the box follows both themes. */
const kindClass: Record<StateMessageKind, string> = {
  loading: "border-default bg-surface text-secondary",
  empty: "border-default bg-surface text-secondary",
  warning: "border-warning bg-warning text-warning",
  error: "border-error bg-error text-error",
};

/**
 * What a screen reader does with each kind: "status" is read when it has
 * time, "alert" is read at once.
 */
const kindRole: Record<StateMessageKind, "status" | "alert"> = {
  loading: "status",
  empty: "status",
  warning: "status",
  error: "alert",
};

/** The text. "m-0" keeps the box the same in an app whose base CSS gives a <p> a margin. */
const textClass = "m-0";

export type StateMessageProps = Omit<ComponentProps<"div">, "title"> & {
  /**
   * What the message says. "loading": the answer is not there yet. "empty":
   * the answer has no rows. "warning": something needs care, and the person can
   * go on. "error": the request failed, or something is wrong and must be fixed.
   */
  kind: StateMessageKind;
  /**
   * What is wrong, for example "Your ID has expired". With it, a "warning" and
   * an "error" also show an icon.
   */
  title?: ReactNode;
  /** The text of the message. With a title: the reason, for example "It expired on March 12, 2026." The app gives it, translated. */
  children: ReactNode;
  /** How to fix it, for example "Upload a current passport." It is under the text. */
  fix?: ReactNode;
  /** A control under the text, for example a button that sends the request again. */
  action?: ReactNode;
  /**
   * Called on a press of the button with a cross. The app then stops showing
   * the message. When missing: there is no button.
   */
  onClose?: () => void;
  /** The name of the button with a cross, for a screen reader. When missing: "Close". */
  closeLabel?: string;
  /**
   * false: the message has no role, so a screen reader reads it only when the
   * person gets to it. Use it for messages that are part of the page, for
   * example one for each document in a list. When missing: true.
   */
  announce?: boolean;
};

/**
 * A message in a bordered box. It says the state of a list or a page (loading,
 * empty or failed), or what is wrong with one thing, why, and how to fix it.
 * For the large form with an icon and a title, see EmptyState. For the error of
 * a form control, see Field.
 *
 * - "loading", "empty" and "warning" have role="status": a screen reader reads
 *   the text when it has time. "error" has role="alert": it reads the text at
 *   once. With "announce={false}" there is no role.
 * - With "onClose" it can be closed. The app hides it, and moves the keyboard
 *   focus to a place that makes sense, because the button goes away.
 * - "className" is added after the library's classes. Every other prop goes
 *   to the <div>, and "ref" points to it.
 */
export function StateMessage({
  kind,
  title,
  children,
  fix,
  action,
  onClose,
  closeLabel = "Close",
  announce = true,
  className,
  ...divProps
}: StateMessageProps) {
  const hasTitle = hasContent(title);
  const hasFix = hasContent(fix);
  const role = announce ? kindRole[kind] : undefined;
  const text = (
    <p className={textClass} data-slot="text">
      {children}
    </p>
  );

  // Only a text and an action: the two are directly in the box.
  if (!hasTitle && !hasFix && !onClose) {
    return (
      <div
        {...divProps}
        role={role}
        className={classNames(rootClass, columnClass, kindClass[kind], className)}
        data-variant={kind}
      >
        {text}
        {action}
      </div>
    );
  }

  return (
    <div
      {...divProps}
      role={role}
      className={classNames(rootClass, hasTitle && titledClass, kindClass[kind], className)}
      data-variant={kind}
    >
      {hasTitle && (kind === "error" || kind === "warning") ? <ErrorIcon className={iconClass} /> : null}
      <div className={contentClass} data-slot="content">
        <div className={textsClass} data-slot="texts">
          {hasTitle ? (
            <p className={titleClass} data-slot="title">
              {title}
            </p>
          ) : null}
          {text}
          {hasFix ? (
            <p className={textClass} data-slot="fix">
              {fix}
            </p>
          ) : null}
        </div>
        {action}
      </div>
      {onClose ? (
        <CloseButton size="sm" className={closeClass} aria-label={closeLabel} onClick={() => onClose()} />
      ) : null}
    </div>
  );
}

import type { ComponentProps, ReactNode } from "react";
import { CloseButton } from "../close-button/CloseButton.js";
import { classNames } from "../shared/class-names.js";
import { ErrorIcon } from "../shared/ErrorIcon.js";
import { hasContent } from "../shared/field-messages.js";

/** "error" stops the person until it is fixed. "warning" does not stop them. The first one is the default. */
export const issueMessageVariants = ["error", "warning"] as const;
export type IssueMessageVariant = (typeof issueMessageVariants)[number];

const rootClass = "flex items-start gap-3 rounded-md border p-4 font-body text-sm";

/** The colors of each variant. Every color is a token class, so the box follows the theme. */
const variantClass: Record<IssueMessageVariant, string> = {
  error: "border-error bg-error text-error",
  warning: "border-warning bg-warning text-warning",
};

const iconClass = "mt-0.5 size-4 shrink-0";

/** The texts and the action. A long word goes to the next line, so nothing is wider than the box. */
const contentClass = "min-w-0 flex-1 wrap-anywhere";

/** The texts are <div>, so that the app can give elements, and not only text. */
const titleClass = "font-medium";
const textClass = "mt-1";
const actionClass = "mt-3";

/** The button of 32 pixels goes into the padding of the box, so its cross is on the line of the title and the box is not taller. */
const closeClass = "-my-1.5 -mr-1.5";

export type IssueMessageProps = Omit<ComponentProps<"div">, "title" | "children"> & {
  /** What is wrong, for example "Your ID has expired". */
  title: ReactNode;
  /** Why it is wrong, for example "It expired on March 12, 2026." */
  reason?: ReactNode;
  /** How to fix it, for example "Upload a current passport." Required, so a problem always has a next step. */
  fix: ReactNode;
  /** A control under the text, usually a Button. */
  action?: ReactNode;
  /** "error": the person cannot go on until it is fixed. "warning": they can. When missing: "error". */
  variant?: IssueMessageVariant;
  /**
   * Called on a press of the button with a cross, at the end of the title. The
   * app then stops showing the message. When missing: there is no button, and
   * the message stays until the problem is fixed.
   */
  onClose?: () => void;
  /** The name of the button with a cross, for a screen reader. When missing: "Close". */
  closeLabel?: string;
};

/**
 * What is wrong with one thing, why, and how to fix it, for example a document
 * that was sent back. For a list or a page that failed to load, see
 * StateMessage. For the error of a form control, see Field.
 *
 * - It has no "role": a page that opens with three problems does not interrupt
 *   a screen reader three times. Give role="alert" when the message shows
 *   after something the person just did.
 * - With "onClose" it can be closed. The app hides it, and moves the keyboard
 *   focus to a place that makes sense, because the button goes away.
 * - The app gives every text, translated. Only "closeLabel" has an English one.
 * - "className" is added after the library's classes. Every other prop goes to
 *   the <div>, and "ref" points to it.
 */
export function IssueMessage({
  title,
  reason,
  fix,
  action,
  variant = "error",
  onClose,
  closeLabel = "Close",
  className,
  ...divProps
}: IssueMessageProps) {
  return (
    <div {...divProps} className={classNames(rootClass, variantClass[variant], className)} data-variant={variant}>
      <ErrorIcon className={iconClass} />
      <div className={contentClass} data-slot="content">
        <div className={titleClass} data-slot="title">
          {title}
        </div>
        {hasContent(reason) ? (
          <div className={textClass} data-slot="reason">
            {reason}
          </div>
        ) : null}
        <div className={textClass} data-slot="fix">
          {fix}
        </div>
        {hasContent(action) ? (
          <div className={actionClass} data-slot="action">
            {action}
          </div>
        ) : null}
      </div>
      {onClose ? (
        <CloseButton size="sm" className={closeClass} aria-label={closeLabel} onClick={() => onClose()} />
      ) : null}
    </div>
  );
}

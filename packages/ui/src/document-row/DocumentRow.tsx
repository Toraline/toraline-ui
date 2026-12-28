import type { ComponentProps, ElementType, ReactNode } from "react";
import { classNames } from "../shared/class-names.js";
import { hasContent } from "../shared/field-messages.js";
import { focusRingClass } from "../shared/focus-ring.js";
import type { IconComponent } from "../shared/icon.js";

const rootClass = "font-body";

/** On a phone the status and the action are under the text. From the breakpoint "sm" on, they are at the right. */
const rowClass = "flex flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center";

const mainClass = "flex min-w-0 flex-1 items-start gap-3";

/** The box of the icon: the one of ListItem in the size "md". */
const iconBoxClass = "flex size-10 shrink-0 items-center justify-center rounded-[10px] bg-primary-subtle";
const iconClass = "size-5 text-icon-brand";

const textClass = "min-w-0 flex-1 wrap-anywhere";
const titleClass = "block w-fit max-w-full text-sm font-medium text-primary";

/** A title that opens the document. The rest of the row is not pressed, because it can have buttons. */
const openClass = classNames("rounded-md text-left hover:underline", focusRingClass);

const metaClass = "text-sm text-tertiary";
const nextStepClass = "mt-1 text-sm text-secondary";

const endClass = "flex flex-wrap items-center gap-3 sm:shrink-0 sm:justify-end";

/** On a phone, the status starts where the text starts: 40 pixels of the icon and 12 of the gap. */
const endWithIconClass = "pl-13 sm:pl-0";

const issueClass = "px-4 pb-3";

export type DocumentRowProps = Omit<ComponentProps<"div">, "title" | "children" | "onClick"> & {
  /** The name of the document, for example "Photo ID". A long one goes to the next line. */
  title: ReactNode;
  /** A second line, for example why the document is needed. */
  meta?: ReactNode;
  /** The state of the document, usually a StatusBadge. The app has the statuses and their colors. */
  status: ReactNode;
  /** Who acts next, and by when, for example "Your turn: upload this document". */
  nextStep?: ReactNode;
  /** The main action, usually a Button of the size "sm". */
  action?: ReactNode;
  /** What went wrong, usually an IssueMessage. It shows under the row, in its whole width. */
  issue?: ReactNode;
  /**
   * An icon shown before the text, in a box of 40 pixels: a component that
   * draws an <svg>. It is decoration: a screen reader skips it.
   */
  icon?: IconComponent;
  /** The address of the document. With it, the title is a link. */
  href?: string;
  /** Called on a press of the title. With it and no "href", the title is a button. */
  onOpen?: () => void;
  /**
   * The component that renders the link, when there is "href". It receives
   * "href", "className", "data-slot" and "children". When missing: "a". A
   * Next.js app gives the Link of "next/link".
   */
  linkComponent?: ElementType;
};

/**
 * One document in a list: what it is, where it is, who acts next, and what
 * went wrong. For a record with short texts, see ListItem.
 *
 * - Only the title opens the document. The row can have buttons, and a button
 *   inside a link is not valid HTML.
 * - Put each row inside an <li> of a list, usually in a Card.
 * - "className", every other prop and "ref" go to the outermost <div>.
 */
export function DocumentRow({
  title,
  meta,
  status,
  nextStep,
  action,
  issue,
  icon: Icon,
  href,
  onOpen,
  linkComponent: LinkComponent = "a",
  className,
  ...divProps
}: DocumentRowProps) {
  let titlePart: ReactNode;
  if (href !== undefined) {
    titlePart = (
      <LinkComponent href={href} className={classNames(titleClass, openClass)} data-slot="title">
        {title}
      </LinkComponent>
    );
  } else if (onOpen !== undefined) {
    titlePart = (
      <button type="button" onClick={() => onOpen()} className={classNames(titleClass, openClass)} data-slot="title">
        {title}
      </button>
    );
  } else {
    titlePart = (
      <span className={titleClass} data-slot="title">
        {title}
      </span>
    );
  }

  return (
    <div {...divProps} className={classNames(rootClass, className)}>
      <div className={rowClass} data-slot="row">
        <div className={mainClass} data-slot="main">
          {Icon ? (
            <span className={iconBoxClass} data-slot="icon">
              <Icon aria-hidden="true" className={iconClass} />
            </span>
          ) : null}
          <div className={textClass} data-slot="text">
            {titlePart}
            {hasContent(meta) ? (
              <div className={metaClass} data-slot="meta">
                {meta}
              </div>
            ) : null}
            {hasContent(nextStep) ? (
              <div className={nextStepClass} data-slot="next-step">
                {nextStep}
              </div>
            ) : null}
          </div>
        </div>
        <div className={classNames(endClass, Icon && endWithIconClass)} data-slot="end">
          {status}
          {hasContent(action) ? action : null}
        </div>
      </div>
      {hasContent(issue) ? (
        <div className={issueClass} data-slot="issue">
          {issue}
        </div>
      ) : null}
    </div>
  );
}

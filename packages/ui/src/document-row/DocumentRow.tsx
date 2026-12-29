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
/** The file: 24 pixels high, so its link is large enough to press. */
const fileClass = "flex w-fit max-w-full items-start gap-1.5 py-0.5 text-sm";
const fileTextClass = "text-secondary";
const fileLinkClass = classNames("rounded-md text-brand hover:underline", focusRingClass);
const downloadIconClass = "mt-0.5 size-4 shrink-0";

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
  /** The name of the file the person sent, for example "passport.pdf". When missing: no file yet. */
  fileName?: string;
  /** The address that gives the file. With it and "fileName", the name of the file is a link that downloads it. */
  fileHref?: string;
  /** The word a screen reader says before the name of the file in that link. When missing: "Download". */
  downloadLabel?: string;
  /** The state of the document, usually a StatusBadge. The app has the statuses and their colors. */
  status: ReactNode;
  /** Who acts next, and by when, for example "Your turn: upload this document". */
  nextStep?: ReactNode;
  /** The main action, usually a Button of the size "sm". */
  action?: ReactNode;
  /**
   * What went wrong, usually a StateMessage with a title and a fix. It
   * shows under the row, in its whole width. Give it announce={false} when it is there as the page opens.
   */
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

/** The shape is the icon "download" of Lucide (https://lucide.dev, ISC license). */
function DownloadIcon() {
  return (
    <svg
      className={downloadIconClass}
      data-slot="download-icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 15V3" />
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <path d="m7 10 5 5 5-5" />
    </svg>
  );
}

/**
 * One document in a list: what it is, where it is, who acts next, and what
 * went wrong. For a record with short texts, see ListItem.
 *
 * - Only the title opens the document. The row can have buttons, and a button
 *   inside a link is not valid HTML.
 * - The link of the file is a plain <a download>. For a file of another site the
 *   browser can open it and not save it, unless the server answers with
 *   "Content-Disposition: attachment".
 * - Put each row inside an <li> of a list, usually in a Card.
 * - "className", every other prop and "ref" go to the outermost <div>.
 */
export function DocumentRow({
  title,
  meta,
  fileName,
  fileHref,
  downloadLabel = "Download",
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

  let filePart: ReactNode = null;
  if (hasContent(fileName)) {
    filePart =
      fileHref === undefined ? (
        <div className={classNames(fileClass, fileTextClass)} data-slot="file">
          {fileName}
        </div>
      ) : (
        <a
          href={fileHref}
          download={fileName}
          aria-label={`${downloadLabel} ${fileName}`}
          className={classNames(fileClass, fileLinkClass)}
          data-slot="file"
        >
          <DownloadIcon />
          <span className="min-w-0">{fileName}</span>
        </a>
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
            {filePart}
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

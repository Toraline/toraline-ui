import { useId } from "react";
import type { ComponentProps, ElementType, ReactNode } from "react";
import { classNames } from "../shared/class-names.js";
import { hasContent } from "../shared/field-messages.js";
import { focusRingClass } from "../shared/focus-ring.js";
import type { IconComponent } from "../shared/icon.js";
import { DocumentDropArea } from "./DocumentDropArea.js";
import { DocumentFile } from "./DocumentFile.js";
import type { DocumentRowLabels, DocumentRowOrientation } from "./document-row-options.js";

const rootClass = "font-body";
/** A card has the look of Card, and is as high as the highest card next to it. */
const orientationRootClass: Record<DocumentRowOrientation, string> = {
  horizontal: "",
  vertical: "flex h-full flex-col rounded-xl border border-default bg-surface shadow-card",
};

/** A row: on a phone the file and the action are under the text. From the breakpoint "sm" on, they are at the right. */
const orientationRowClass: Record<DocumentRowOrientation, string> = {
  horizontal: "flex flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:gap-4",
  vertical: "flex flex-1 flex-col gap-4 p-4",
};

/** The icon and the title are on one line, and the other texts start under the icon. */
const mainClass = "grid min-w-0 content-start gap-x-3 gap-y-2 wrap-anywhere";
const withIconClass = "grid-cols-[auto_minmax(0,1fr)]";
const withoutIconClass = "grid-cols-[minmax(0,1fr)]";
const orientationMainClass: Record<DocumentRowOrientation, string> = {
  horizontal: "flex-1 sm:gap-y-0.5",
  vertical: "",
};

const iconBoxClass = "flex size-10 shrink-0 items-center justify-center rounded-[10px] bg-primary-subtle";
const iconClass = "size-5 text-icon-brand";
/** In a row with more than a title, from "sm" on: the box is as high as all the texts, which are at its right. */
const tallIconBoxClass = "sm:row-span-2 sm:h-full sm:w-12";
const besideIconClass = "sm:col-span-1 sm:col-start-2";

/** The status is right beside the title. With no room, it goes to the next line. */
const headingClass = "flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1";
const titleClass = "block w-fit max-w-full text-sm font-medium text-primary";
/** A title that opens the document. The rest of the row is not pressed, because it can have buttons. */
const openClass = classNames("cursor-pointer rounded-md text-left hover:underline", focusRingClass);

const detailsClass = "col-span-full min-w-0 text-sm";
const metaClass = "text-tertiary";
const nextStepClass = "mt-1 text-secondary";

const orientationEndClass: Record<DocumentRowOrientation, string> = {
  horizontal: "flex min-w-0 flex-wrap items-center gap-3 sm:shrink-0 sm:justify-end",
  vertical: "mt-auto flex flex-col gap-3",
};

const issueClass = "px-4 pb-3";

export type DocumentRowProps = Omit<ComponentProps<"div">, "title" | "children" | "onClick"> & {
  /** The name of the document, for example "Photo ID". A long one goes to the next line. */
  title: ReactNode;
  /** A second line, for example why the document is needed. */
  meta?: ReactNode;
  /**
   * "horizontal": a row of a list. "vertical": a card with its own border, so
   * several documents can be side by side. When missing: "horizontal".
   */
  orientation?: DocumentRowOrientation;
  /** The name of the file the person sent, for example "passport.pdf". When missing: no file yet. */
  fileName?: string;
  /** The address that gives the file. With it and "fileName", the name of the file is a link that downloads it. */
  fileHref?: string;
  /** The word a screen reader says before the name of the file in that link. When missing: "Download". */
  downloadLabel?: string;
  /**
   * With it, the row takes a file: it shows a button that opens the file
   * selector, and a file can be dropped anywhere on the row. Called with the
   * file. The app checks it, sends it, and gives its name back in "fileName".
   */
  onFileSelect?: (file: File) => void;
  /**
   * With it, the file has a button with a cross. The app then takes "fileName"
   * away, and the button that chooses a file is back. When missing: the file
   * cannot be removed, and with "onFileSelect" a new one replaces it.
   */
  onFileRemove?: () => void;
  /** The types of file that the file selector shows, for example ".pdf,image/*". It is a help and not a check: a dropped file can have another type. */
  accept?: string;
  /** true while the file is being sent: no file can be chosen, dropped or removed. When missing: false. */
  loading?: boolean;
  /** How much was sent, from 0 to 100. When missing while "loading": a turning circle. */
  progress?: number;
  /** The texts of the part that takes a file. Each missing one has its English text. */
  labels?: Partial<DocumentRowLabels>;
  /** The state of the document, usually a StatusBadge. It is beside the title. The app has the statuses and their colors. */
  status: ReactNode;
  /** Who acts next, and by when, for example "Your turn: upload this document". */
  nextStep?: ReactNode;
  /** Another action, usually a Button of the size "sm". To take a file, use "onFileSelect". */
  action?: ReactNode;
  /**
   * What went wrong, usually a StateMessage with a title and a fix. It
   * shows in the whole width: under the row, or in the card before the file. Give it announce={false} when it is there as the page opens.
   */
  issue?: ReactNode;
  /**
   * An icon shown before the text, in a box: a component that
   * draws an <svg>. It is decoration: a screen reader skips it.
   */
  icon?: IconComponent;
  /** The address of the document. With it, the title is a link. */
  href?: string;
  /** Called on a press of the title. With it and no "href", the title is a button. */
  onOpen?: () => void;
  /**
   * The component that renders the link, when there is "href". It receives
   * "href", "id", "className", "data-slot" and "children". When missing: "a". A
   * Next.js app gives the Link of "next/link".
   */
  linkComponent?: ElementType;
};

/**
 * One document: what it is, where it is, who acts next, and what went wrong.
 * It can take the file of the document. For a record with short texts, see ListItem.
 *
 * - Only the title opens the document. The row can have buttons, and a button
 *   inside a link is not valid HTML.
 * - With "onFileSelect" it takes a file. The app holds the file and gives
 *   "fileName", "loading" and "progress" back; without that nothing shows.
 * - The link of the file is a plain <a download>. For a file of another site the
 *   browser can open it and not save it, unless the server answers with
 *   "Content-Disposition: attachment".
 * - Put each one inside an <li>: rows in a list, usually in a Card, and cards in
 *   a list that is a grid.
 * - "className", every other prop and "ref" go to the outermost <div>.
 */
export function DocumentRow({
  title,
  meta,
  orientation = "horizontal",
  fileName,
  fileHref,
  downloadLabel = "Download",
  onFileSelect,
  onFileRemove,
  accept,
  loading = false,
  progress,
  labels,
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
  const titleId = useId();
  const titleProps = { id: titleId, "data-slot": "title", children: title };
  let titlePart: ReactNode;
  if (href !== undefined) {
    titlePart = <LinkComponent {...titleProps} href={href} className={classNames(titleClass, openClass)} />;
  } else if (onOpen !== undefined) {
    titlePart = (
      <button {...titleProps} type="button" onClick={() => onOpen()} className={classNames(titleClass, openClass)} />
    );
  } else {
    titlePart = <span {...titleProps} className={titleClass} />;
  }

  const hasFile = hasContent(fileName);
  const hasDetails = hasContent(meta) || hasContent(nextStep);
  const hasFilePart = hasFile || loading || onFileSelect !== undefined;
  const hasTallIcon = orientation === "horizontal" && Icon !== undefined && hasDetails;

  const issuePart = hasContent(issue) ? (
    <div className={orientation === "horizontal" ? issueClass : undefined} data-slot="issue">
      {issue}
    </div>
  ) : null;

  return (
    <DocumentDropArea
      {...divProps}
      onFileSelect={onFileSelect}
      canTakeFile={!loading && (!hasFile || onFileRemove === undefined)}
      className={classNames(rootClass, orientationRootClass[orientation], className)}
      data-orientation={orientation}
    >
      <div className={orientationRowClass[orientation]} data-slot="row">
        <div
          className={classNames(mainClass, Icon ? withIconClass : withoutIconClass, orientationMainClass[orientation])}
          data-slot="main"
        >
          {Icon ? (
            <span className={classNames(iconBoxClass, hasTallIcon && tallIconBoxClass)} data-slot="icon">
              <Icon aria-hidden="true" className={iconClass} />
            </span>
          ) : null}
          <div className={headingClass} data-slot="heading">
            {titlePart}
            {status}
          </div>
          {hasDetails ? (
            <div className={classNames(detailsClass, hasTallIcon && besideIconClass)} data-slot="details">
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
          ) : null}
        </div>
        {orientation === "vertical" ? issuePart : null}
        {hasFilePart || hasContent(action) ? (
          <div className={orientationEndClass[orientation]} data-slot="end">
            {hasFilePart ? (
              <DocumentFile
                titleId={titleId}
                orientation={orientation}
                fileName={fileName}
                fileHref={fileHref}
                downloadLabel={downloadLabel}
                onFileSelect={onFileSelect}
                onFileRemove={onFileRemove}
                accept={accept}
                loading={loading}
                progress={progress}
                labels={labels}
              />
            ) : null}
            {hasContent(action) ? action : null}
          </div>
        ) : null}
      </div>
      {orientation === "horizontal" ? issuePart : null}
    </DocumentDropArea>
  );
}

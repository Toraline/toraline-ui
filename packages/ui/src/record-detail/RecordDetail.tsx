"use client";

import { createContext, useContext, useId, useState } from "react";
import type { ComponentProps, ElementType, ReactNode } from "react";
import { createPortal } from "react-dom";
import { ButtonLink } from "../button/ButtonLink.js";
import { CloseButton } from "../close-button/CloseButton.js";
import { classNames } from "../shared/class-names.js";
import type { IconComponent } from "../shared/icon.js";
import type { RecordDetailLabels, RecordDetailMode } from "./record-detail-options.js";

/*
 * The classes are the ones of the RecordDetail of the app Intraweb
 * (components/ui/record-detail.tsx).
 */

/** The card: a column that fills its width, with the background of a card and its shadow. */
const rootClass = "flex min-w-0 flex-col rounded-xl bg-surface shadow-card";

/**
 * The mode "panel" from the breakpoint "xl" of Tailwind CSS (a screen 1280
 * pixels wide or more): the whole detail stays in place while the page
 * scrolls, 20 pixels under the top of the window, and is at most the height
 * of the window minus 40 pixels (20 above and 20 below), so its content scrolls.
 */
const panelRootClass = "xl:sticky xl:top-5 xl:max-h-[calc(100dvh---spacing(10))]";

/**
 * The header stays at the top while the content scrolls. On a narrow screen it
 * stops 56 pixels under the top of the window, under the top bar of Intraweb,
 * which also stays at the top; from the breakpoint "lg" (1024 pixels) it stops
 * at the top. An app with another top bar selects [data-slot="header"] in its CSS.
 */
const headerClass =
  "sticky top-14 z-20 flex flex-wrap items-center gap-2 rounded-t-xl border-b border-default bg-surface py-3 pr-3 pl-5 lg:top-0";

/** The title: one line, cut with "…" when it is too long. */
const titleClass = "min-w-0 truncate font-heading text-primary";

/**
 * The size of the title in each mode: in "panel" the values of Intraweb's text
 * style "heading-section" (18 pixels, a line of 28, weight 500), in "page" the
 * values of "heading-page" (24 pixels, a line of 32, weight 600).
 */
const titleModeClass: Record<RecordDetailMode, string> = {
  panel: "text-lg/7 font-medium",
  page: "text-2xl/8 font-semibold",
};

/** The buttons at the right of the header. */
const headerActionsClass = "ml-auto flex shrink-0 items-center gap-1";

/** The content. In "panel" it scrolls from the breakpoint "xl"; in "page" its padding grows from "md". */
const bodyClass = "flex-1 p-5";
const bodyModeClass: Record<RecordDetailMode, string> = {
  panel: "xl:overflow-y-auto",
  page: "md:p-6",
};

/** The actions of a form outside a RecordDetail: a row at the end of the form, on the right. */
const actionsOutsideClass = "flex items-center justify-end gap-3";

/** The actions of a form in the header of a RecordDetail. */
const actionsInsideClass = "flex items-center gap-2";

/** The texts in English. An app gives its own in the prop "labels". */
const defaultLabels: RecordDetailLabels = {
  fullScreen: "Full screen",
  close: "Close",
};

/** The icon of the link "Full screen". The shape is the icon "maximize-2" of Lucide (https://lucide.dev, ISC license), the icon Intraweb shows. */
const MaximizeIcon: IconComponent = (props) => (
  <svg
    {...props}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M15 3h6v6" />
    <path d="m21 3-7 7" />
    <path d="m3 21 7-7" />
    <path d="M9 21H3v-6" />
  </svg>
);

/**
 * The place in the header for the actions of the form. "undefined": outside a
 * RecordDetail. "null": inside one whose header is not on the page yet (the
 * server, or the first render in the browser).
 */
const HeaderActionsContext = createContext<HTMLElement | null | undefined>(undefined);

export type RecordDetailProps = Omit<ComponentProps<"section">, "title"> & {
  /** "panel": next to the table, without covering it. "page": the record's own page, without the table. When missing: "panel". */
  mode?: RecordDetailMode;
  /** The title, usually the name of the record: an <h2>. It is the name of the detail for a screen reader. */
  title: ReactNode;
  /** Shown next to the title, usually a StatusBadge. */
  status?: ReactNode;
  /** Buttons at the right of the header, for example an ActionMenu with trigger="button". */
  actions?: ReactNode;
  /** The address of the record's own page. In the mode "panel" it is the link "Full screen"; in "page" it is not used. */
  fullPageHref?: string;
  /**
   * The component that renders the link "Full screen". It receives "href",
   * "className" and "children". When missing: "a". A Next.js app gives the Link of "next/link".
   */
  linkComponent?: ElementType;
  /** Called on a press of the close button, in the mode "panel". Without it, or in "page", there is no close button. */
  onClose?: () => void;
  /** The texts of the component. A missing text keeps its English default. */
  labels?: Partial<RecordDetailLabels>;
  /** The content of the detail. A form inside it puts its actions in the header with RecordDetailActions. */
  children?: ReactNode;
};

/**
 * The full detail of a record, the same component in two modes: next to the
 * table ("panel", inside ListWithDetail) or on the record's own page ("page").
 * The header stays at the top while the content scrolls. In "panel", from a
 * screen 1280 pixels wide, the whole detail stays in place and its content scrolls.
 *
 * - It is a <section> named by its title, which is an <h2>.
 * - In "panel": "fullPageHref" shows the link "Full screen" and "onClose" the close button.
 * - "className" is added after the library's classes. Every other prop goes
 *   to the <section>, and "ref" points to it. The HTML attribute "title" (a
 *   tooltip) is replaced by the title of the detail.
 */
export function RecordDetail({
  mode = "panel",
  title,
  status,
  actions,
  fullPageHref,
  linkComponent,
  onClose,
  labels: givenLabels,
  className,
  children,
  ...sectionProps
}: RecordDetailProps) {
  const titleId = useId();
  const labels = { ...defaultLabels, ...givenLabels };
  const isPanel = mode === "panel";
  const [headerActions, setHeaderActions] = useState<HTMLElement | null>(null);

  return (
    <section
      aria-labelledby={titleId}
      {...sectionProps}
      className={classNames(rootClass, isPanel ? panelRootClass : undefined, className)}
      data-mode={mode}
    >
      <header className={headerClass} data-slot="header">
        <h2 id={titleId} className={classNames(titleClass, titleModeClass[mode])} data-slot="title">
          {title}
        </h2>
        {status}
        <div className={headerActionsClass} data-slot="actions">
          {/* The place of the actions of the form. "contents": its children are laid out as if they were here. */}
          <div ref={setHeaderActions} className="contents" data-slot="form-actions" />
          {isPanel && fullPageHref !== undefined ? (
            <ButtonLink
              linkComponent={linkComponent}
              size="sm"
              variant="ghost"
              icon={MaximizeIcon}
              href={fullPageHref}
              data-slot="full-page-link"
            >
              {labels.fullScreen}
            </ButtonLink>
          ) : null}
          {actions}
          {isPanel && onClose ? <CloseButton aria-label={labels.close} onClick={onClose} /> : null}
        </div>
      </header>
      <div className={classNames(bodyClass, bodyModeClass[mode])} data-slot="body">
        <HeaderActionsContext.Provider value={headerActions}>{children}</HeaderActionsContext.Provider>
      </div>
    </section>
  );
}

/**
 * true inside a RecordDetail, where RecordDetailActions puts the actions of
 * the form in the header. A form then shows only "Save", with no "Cancel":
 * the close button and the link "Back to the table" do that.
 */
export function useInRecordDetail(): boolean {
  return useContext(HeaderActionsContext) !== undefined;
}

export type RecordDetailActionsProps = ComponentProps<"div">;

/**
 * The actions of the main form of a record: the save button and the message
 * "saved". Inside a RecordDetail they go to its header, which stays at the
 * top; anywhere else (a dialog that creates a record) they are a row at the
 * end of the form. In the header the button is outside the <form>, so the
 * button needs form={id} with the id of the form.
 *
 * - "className" is used only outside a RecordDetail, for example to place the
 *   row in the grid of the form. Every other prop goes to the <div>, and "ref" points to it.
 */
export function RecordDetailActions({ className, children, ...divProps }: RecordDetailActionsProps) {
  const slot = useContext(HeaderActionsContext);
  if (slot === undefined) {
    return (
      <div {...divProps} className={classNames(actionsOutsideClass, className)} data-slot="record-detail-actions">
        {children}
      </div>
    );
  }
  if (slot === null) {
    // The header is not on the page yet: nothing to render into.
    return null;
  }
  return createPortal(
    <div {...divProps} className={actionsInsideClass} data-slot="record-detail-actions">
      {children}
    </div>,
    slot,
  );
}

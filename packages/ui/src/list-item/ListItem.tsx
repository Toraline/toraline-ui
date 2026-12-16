import type { ElementType, HTMLAttributes, MouseEventHandler, ReactNode, Ref } from "react";
import { classNames } from "../shared/class-names.js";
import { focusRingClass } from "../shared/focus-ring.js";
import type { IconComponent } from "../shared/icon.js";

/*
 * The classes are the ones of the ListItem of the app Intraweb
 * (components/ui/list-item.tsx). The selected item is selected by
 * aria-current="true", the attribute a screen reader reads.
 */

/**
 * The sizes of the row: at least 64 pixels high for "md", the row of a list of
 * records, and 48 pixels for "sm", the row of a menu or a settings page. The
 * first one is the default.
 */
export const listItemSizes = ["md", "sm"] as const;
export type ListItemSize = (typeof listItemSizes)[number];

/**
 * The row. The selected item has the background of a selected part, and a
 * short line in the brand color on its left edge.
 */
const baseClass = classNames(
  "relative flex w-full items-center gap-3 px-4 text-left font-body",
  "aria-[current=true]:bg-selected",
  "aria-[current=true]:before:absolute aria-[current=true]:before:inset-y-2 aria-[current=true]:before:left-0 aria-[current=true]:before:w-[3px] aria-[current=true]:before:rounded-r-full aria-[current=true]:before:bg-primary",
  "motion-safe:transition-colors",
);

/**
 * An item that is a link or a button has a quiet background under the pointer,
 * and the focus ring. The ring is drawn inside the item, because a list is
 * often inside a card that cuts what is outside it.
 */
const interactiveClass = classNames("hover:bg-subtle", focusRingClass, "focus-visible:-outline-offset-2");

/** A disabled item: a button with half of its opacity and no background under the pointer. It keeps the focus ring. */
const disabledClass = classNames("cursor-not-allowed opacity-50", focusRingClass, "focus-visible:-outline-offset-2");

/** The height of the row of each size. */
const sizeClass: Record<ListItemSize, string> = {
  md: "min-h-16 py-3",
  sm: "min-h-12 py-2",
};

/** The trailing part inside the row: at the end, after the value and the chevron. */
const trailingClass = "flex shrink-0 items-center";

/**
 * A link or a button with a trailing part: the outer <div> holds the two side
 * by side. It takes the background of the row when its link or button is
 * under the pointer or selected, so the strip of the trailing part matches.
 */
const splitRowClass = classNames(
  "flex w-full items-center motion-safe:transition-colors",
  "has-[>[data-slot=main]:hover]:bg-subtle",
  "has-[>[data-slot=main][aria-current=true]]:bg-selected",
);

/** The link or the button of such a row: it takes the width that the trailing part leaves, with 8 pixels after the chevron. */
const splitMainClass = "min-w-0 flex-1 pr-2";

/** The trailing part next to the link or the button: 8 pixels from the end of the row. "relative" draws it above the link, so the link does not cover the focus ring of its button. */
const splitTrailingClass = "relative flex shrink-0 items-center pr-2";

const iconBoxClass = "flex shrink-0 items-center justify-center bg-primary-subtle";

/** The box of the icon of each size: 40 pixels for "md", 32 for "sm". */
const iconBoxSizeClass: Record<ListItemSize, string> = {
  md: "size-10 rounded-[10px]",
  sm: "size-8 rounded-md",
};

/** The icon of each size: 20 pixels for "md", 16 for "sm". */
const iconSizeClass: Record<ListItemSize, string> = {
  md: "size-5",
  sm: "size-4",
};

type ListItemElement = HTMLAnchorElement | HTMLButtonElement | HTMLDivElement;

export type ListItemProps = Omit<HTMLAttributes<HTMLElement>, "title" | "onClick" | "children"> & {
  /** The main text, for example the name of the record. One line: a long text ends with "…". */
  title: ReactNode;
  /** The second line, for example a date or the person in charge. One line: a long text ends with "…". */
  meta?: ReactNode;
  /** The value on the right, for example "8 h" or "R$ 120,00". */
  value?: ReactNode;
  /** Shown under the value, usually a badge with the status of the record. */
  status?: ReactNode;
  /**
   * An icon shown before the text, in a box of 40 pixels: a component that
   * draws an <svg>, for example an icon of "lucide-react" (icon={Clock}).
   * It is decoration: a screen reader skips it.
   */
  icon?: IconComponent;
  /** true: the item that is open, for example in a panel next to the list. It gets aria-current="true". When missing: false. */
  selected?: boolean;
  /** The address the item goes to. With it, the item is a link. */
  href?: string;
  /** Called on a press. With it and no "href", the item is a button. */
  onClick?: MouseEventHandler<HTMLElement>;
  /**
   * The component that renders the link, when the item has "href". It
   * receives "href", "className", "onClick", "aria-current" and "children".
   * When missing: "a". A Next.js app gives the Link of "next/link".
   */
  linkComponent?: ElementType;
  /**
   * The arrow on the right of a link or a button, which says that the item
   * opens another page. false hides it, for example on a button that does
   * something in place. An item that cannot be pressed never has it. When
   * missing: true.
   */
  chevron?: boolean;
  /**
   * What the row shows at its right end, after the value and the chevron: an
   * action, for example a "more" button that opens an ActionMenu, or an icon.
   * A row with the chevron, the trailing part, or both. On a link or a button
   * the trailing part sits next to it, not inside it, so it can be a button:
   * a press on it does not follow the link. When missing: nothing.
   */
  trailing?: ReactNode;
  /**
   * true: a button that cannot be pressed, for an action that is not
   * available now. It can get the focus, has aria-disabled="true" and half of
   * its opacity, and shows no chevron; "href" and "onClick" are ignored. Put
   * the reason in "meta", so it is shown and read. When missing: false.
   */
  disabled?: boolean;
  /** The height: "md" (at least 64 pixels) or "sm" (at least 48 pixels). When missing: "md". */
  size?: ListItemSize;
  /** Points to the element of the item: the <a>, the <button> or the <div>. */
  ref?: Ref<ListItemElement>;
};

/** The arrow of an item that is a link or a button. The shape is the icon "chevron-right" of Lucide (https://lucide.dev, ISC license). */
function ChevronIcon() {
  return (
    <svg
      className="size-5 shrink-0 text-icon"
      data-slot="chevron"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m9 18 6-6-6-6" />
    </svg>
  );
}

/**
 * One row of a list of records: an icon, a title and a second line, and a
 * value and a status on the right.
 *
 * - With "href" it is a link, with only "onClick" it is a <button>, and with
 *   neither it is a <div> that cannot be pressed. A link or a button shows an
 *   arrow on the right, unless "chevron" is false.
 * - "disabled" makes it a <button> with aria-disabled="true" that does
 *   nothing: it keeps the focus, so a screen reader says it and its "meta".
 * - "size" is "md" (at least 64 pixels high) or "sm" (at least 48 pixels).
 * - "trailing" is shown at the right end. On a link or a button, the row is a
 *   <div> with two parts side by side: the link or the button, and the
 *   trailing part, so an action in it is not inside the link.
 * - Keyboard: Tab moves the focus to a link or a button; Enter follows the
 *   link; Enter and Space press the button.
 * - Screen reader: the selected item has aria-current="true".
 * - Put each item inside an <li> of a list.
 * - "className", every other prop and "ref" go to the element of the item.
 *   With "trailing" on a link or a button, "className" goes to the outer
 *   <div>, and every other prop and "ref" go to the link or the button.
 */
export function ListItem({
  title,
  meta,
  value,
  status,
  icon: Icon,
  selected = false,
  href,
  onClick,
  linkComponent: LinkComponent = "a",
  chevron = true,
  trailing,
  disabled = false,
  size = "md",
  className,
  ref,
  ...elementProps
}: ListItemProps) {
  const isInteractive = !disabled && (href !== undefined || onClick !== undefined);
  const hasValue = value !== undefined && value !== null && value !== false;
  const hasStatus = status !== undefined && status !== null && status !== false;
  const hasTrailing = trailing !== undefined && trailing !== null && trailing !== false;
  // A link or a button with a trailing part: the two are siblings in an outer <div>.
  const isSplit = isInteractive && hasTrailing;
  const sharedProps = {
    ...elementProps,
    "aria-current": selected ? ("true" as const) : elementProps["aria-current"],
    className: classNames(
      baseClass,
      sizeClass[size],
      isInteractive && interactiveClass,
      disabled && disabledClass,
      isSplit ? splitMainClass : className,
    ),
    "data-size": size,
    ...(isSplit ? { "data-slot": "main" } : {}),
  };
  const trailingPart = hasTrailing ? (
    <span className={isSplit ? splitTrailingClass : trailingClass} data-slot="trailing">
      {trailing}
    </span>
  ) : null;
  const content = (
    <>
      {Icon ? (
        <span className={classNames(iconBoxClass, iconBoxSizeClass[size])} data-slot="icon">
          <Icon aria-hidden="true" className={classNames(iconSizeClass[size], "text-icon-brand")} />
        </span>
      ) : null}
      <span className="min-w-0 flex-1" data-slot="text">
        <span className="block truncate text-sm font-medium text-primary" data-slot="title">
          {title}
        </span>
        {meta ? (
          <span className="block truncate text-sm text-tertiary" data-slot="meta">
            {meta}
          </span>
        ) : null}
      </span>
      {hasValue || hasStatus ? (
        <span className="flex shrink-0 flex-col items-end gap-1" data-slot="end">
          {hasValue ? (
            <span className="text-sm font-medium text-primary tabular-nums" data-slot="value">
              {value}
            </span>
          ) : null}
          {hasStatus ? status : null}
        </span>
      ) : null}
      {isInteractive && chevron ? <ChevronIcon /> : null}
      {isSplit ? null : trailingPart}
    </>
  );

  let item: ReactNode;
  if (disabled) {
    return (
      <button {...sharedProps} ref={ref as Ref<HTMLButtonElement>} type="button" aria-disabled="true">
        {content}
      </button>
    );
  } else if (href !== undefined) {
    item = (
      <LinkComponent {...sharedProps} ref={ref} href={href} onClick={onClick}>
        {content}
      </LinkComponent>
    );
  } else if (onClick !== undefined) {
    item = (
      <button {...sharedProps} ref={ref as Ref<HTMLButtonElement>} type="button" onClick={onClick}>
        {content}
      </button>
    );
  } else {
    return (
      <div {...sharedProps} ref={ref as Ref<HTMLDivElement>}>
        {content}
      </div>
    );
  }
  if (!isSplit) {
    return item;
  }
  return (
    <div className={classNames(splitRowClass, className)} data-slot="row" data-size={size}>
      {item}
      {trailingPart}
    </div>
  );
}

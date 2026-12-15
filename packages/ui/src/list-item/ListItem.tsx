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

/** The height of the row of each size. */
const sizeClass: Record<ListItemSize, string> = {
  md: "min-h-16 py-3",
  sm: "min-h-12 py-2",
};

const iconBoxClass = "flex shrink-0 items-center justify-center bg-primary-subtle";

/** The box of the icon of each size: 40 pixels for "md", 32 for "sm". */
const iconBoxSizeClass: Record<ListItemSize, string> = {
  md: "size-10 rounded-[10px]",
  sm: "size-8 rounded-lg",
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
 * - "size" is "md" (at least 64 pixels high) or "sm" (48 pixels).
 * - Keyboard: Tab moves the focus to a link or a button; Enter follows the
 *   link; Enter and Space press the button.
 * - Screen reader: the selected item has aria-current="true".
 * - Put each item inside an <li> of a list.
 * - "className", every other prop and "ref" go to the element of the item.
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
  size = "md",
  className,
  ref,
  ...elementProps
}: ListItemProps) {
  const isInteractive = href !== undefined || onClick !== undefined;
  const hasValue = value !== undefined && value !== null && value !== false;
  const hasStatus = status !== undefined && status !== null && status !== false;
  const sharedProps = {
    ...elementProps,
    "aria-current": selected ? ("true" as const) : elementProps["aria-current"],
    className: classNames(baseClass, sizeClass[size], isInteractive && interactiveClass, className),
    "data-size": size,
  };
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
    </>
  );

  if (href !== undefined) {
    return (
      <LinkComponent {...sharedProps} ref={ref} href={href} onClick={onClick}>
        {content}
      </LinkComponent>
    );
  }
  if (onClick !== undefined) {
    return (
      <button {...sharedProps} ref={ref as Ref<HTMLButtonElement>} type="button" onClick={onClick}>
        {content}
      </button>
    );
  }
  return (
    <div {...sharedProps} ref={ref as Ref<HTMLDivElement>}>
      {content}
    </div>
  );
}

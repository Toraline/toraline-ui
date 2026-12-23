import type { ComponentProps, ElementType, MouseEventHandler, ReactNode } from "react";
import { classNames } from "../shared/class-names.js";
import { ErrorIcon } from "../shared/ErrorIcon.js";
import { hasContent } from "../shared/field-messages.js";
import { focusRingClass } from "../shared/focus-ring.js";
import type { IconComponent } from "../shared/icon.js";
import { spinnerClass } from "../shared/spinner.js";
import { tileShapeClass } from "./photo-tile-options.js";
import type { PhotoTileSize, PhotoTileStatus } from "./photo-tile-options.js";

/** The tile does not cut what is outside it, so a menu that opens from "actions" is seen. */
const rootClass = "relative shrink-0 bg-subtle font-body";

const sizeClass: Record<PhotoTileSize, string> = {
  md: tileShapeClass,
  sm: "h-18 w-16 rounded-[8px]",
};

/** The photo, or the link or the button that holds it. It fills the tile. */
const mainClass = "block size-full rounded-[inherit]";
const pressableClass = classNames("cursor-pointer", focusRingClass);

const pictureClass = "block size-full rounded-[inherit] object-cover";

/** While the photo is sent, and after it failed, it is quieter. */
const quietPictureClass = "opacity-50";

/** A tile with no photo: the icon in the middle. */
const emptyClass = "flex size-full items-center justify-center rounded-[inherit] text-icon";

/** The tag and the state let a press go through to the photo under them. */
const tagClass = "pointer-events-none absolute inset-x-0 bottom-2 flex";
const actionsClass = "absolute end-1 top-1 flex gap-1";
const statusClass = "pointer-events-none absolute inset-x-1 inset-y-0 flex items-center justify-center";

/** The box of the state. It has its own background, so its text can be read on every photo. */
const statusBoxClass = "flex max-w-full items-center gap-1 rounded-md px-1.5 py-1 text-xs/4 font-medium";
const statusBoxColorClass = {
  sending: "bg-surface text-primary",
  failed: "bg-error text-error",
};
const statusMarkClass = "size-4 shrink-0";

/** What the tile says about the photo: every state other than "ready" needs its text. */
type PhotoTileState =
  | {
      /** What happens to the photo: "ready", "sending" or "failed". When missing: "ready". */
      status?: "ready";
      statusText?: undefined;
    }
  | {
      status: Exclude<PhotoTileStatus, "ready">;
      /** The text of the state, for example "Sending" or "Not sent". In the size "sm" only a screen reader reads it. */
      statusText: string;
    };

export type PhotoTileProps = Omit<ComponentProps<"div">, "children" | "onClick"> & {
  /** The address of the picture. When missing, the tile shows "emptyIcon". */
  src?: string;
  /** What the photo shows, or "No photo" without a picture. It is also the name of the link or the button. */
  alt: string;
  /** The size: "md" fills the width of its column, 5 wide to 6 high. "sm" is 64 by 72 pixels. When missing: "md". */
  size?: PhotoTileSize;
  /** What is at the bottom left corner, for example <ItemTag>Main</ItemTag>. It is not part of the link or the button. */
  tag?: ReactNode;
  /** What is at the top right corner, for example an IconButton that opens an ActionMenu. A press on it does not press the photo. */
  actions?: ReactNode;
  /** The icon of a tile without a photo. It is decoration: a screen reader reads "alt". */
  emptyIcon?: IconComponent;
  /** The address the photo goes to. With it, the photo is a link. */
  href?: string;
  /** Called on a press of the photo. With it and no "href", the photo is a button. */
  onClick?: MouseEventHandler<HTMLElement>;
  /**
   * The component that renders the link, when the tile has "href". When
   * missing: "a". A Next.js app gives the Link of "next/link".
   */
  linkComponent?: ElementType;
} & PhotoTileState;

/**
 * One photo in a grid of photos, with a place for a label and a place for buttons.
 *
 * - The photo is a link with "href", a button with only "onClick", and only a
 *   picture with neither. The buttons of "actions" are next to it, not inside it.
 * - "status" says that the photo is being sent or was not sent, always with a text.
 * - The size "sm" has room for the photo and its state, not for "tag" or "actions".
 * - "className", every other prop and "ref" go to the outermost <div>.
 */
export function PhotoTile({
  src,
  alt,
  size = "md",
  tag,
  actions,
  emptyIcon: EmptyIcon,
  status = "ready",
  statusText,
  href,
  onClick,
  linkComponent: LinkComponent = "a",
  className,
  ...divProps
}: PhotoTileProps) {
  const picture = src ? (
    <img
      src={src}
      alt={alt}
      className={classNames(pictureClass, status !== "ready" && quietPictureClass)}
      data-slot="picture"
    />
  ) : (
    <span role="img" aria-label={alt} className={emptyClass} data-slot="empty">
      {EmptyIcon ? <EmptyIcon aria-hidden="true" className="size-6" /> : null}
    </span>
  );

  let main = picture;
  if (href !== undefined) {
    main = (
      <LinkComponent href={href} onClick={onClick} className={classNames(mainClass, pressableClass)} data-slot="main">
        {picture}
      </LinkComponent>
    );
  } else if (onClick !== undefined) {
    main = (
      <button type="button" onClick={onClick} className={classNames(mainClass, pressableClass)} data-slot="main">
        {picture}
      </button>
    );
  }

  return (
    <div
      {...divProps}
      className={classNames(rootClass, sizeClass[size], className)}
      data-size={size}
      data-status={status}
    >
      {main}
      {status !== "ready" ? (
        <span className={statusClass} data-slot="status">
          <span className={classNames(statusBoxClass, statusBoxColorClass[status])}>
            {status === "sending" ? (
              <span className={classNames(spinnerClass, statusMarkClass)} data-slot="spinner" aria-hidden="true" />
            ) : (
              <ErrorIcon className={statusMarkClass} />
            )}
            <span className={size === "sm" ? "sr-only" : "line-clamp-2"}>{statusText}</span>
          </span>
        </span>
      ) : null}
      {hasContent(tag) ? (
        <span className={tagClass} data-slot="tag">
          {tag}
        </span>
      ) : null}
      {hasContent(actions) ? (
        <div className={actionsClass} data-slot="actions">
          {actions}
        </div>
      ) : null}
    </div>
  );
}

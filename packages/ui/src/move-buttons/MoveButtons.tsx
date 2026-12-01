"use client";

import { useEffect, useRef, useState } from "react";
import type { ComponentProps } from "react";
import { IconButton } from "../icon-button/IconButton.js";
import { classNames } from "../shared/class-names.js";
import type { IconComponent } from "../shared/icon.js";

/*
 * The buttons are the ones of the MoveButtons of the app Intraweb
 * (components/ui/move-buttons.tsx): two IconButtons of the size "sm". The
 * wrapper, the live region and the move of the focus are the library's own.
 */

/** The key of a row: what the app uses to tell one row from another. */
export type MoveButtonsKey = string | number;

/** The texts of the buttons in English. An app gives its own in the prop "labels". */
export type MoveButtonsLabels = {
  /** The name of the up button for a screen reader. "label" is the name of the row. */
  moveUp: (label: string) => string;
  /** The name of the down button for a screen reader. */
  moveDown: (label: string) => string;
  /** The tooltip of the up button. */
  moveUpTitle: string;
  /** The tooltip of the down button. */
  moveDownTitle: string;
  /** What a screen reader says after a press on the up button. */
  movedUp: (label: string) => string;
  /** What a screen reader says after a press on the down button. */
  movedDown: (label: string) => string;
};

const defaultLabels: MoveButtonsLabels = {
  moveUp: (label) => `Move ${label} up`,
  moveDown: (label) => `Move ${label} down`,
  moveUpTitle: "Move up one position",
  moveDownTitle: "Move down one position",
  movedUp: (label) => `${label} moved up`,
  movedDown: (label) => `${label} moved down`,
};

/** The arrows. The shapes are the icons "arrow-up" and "arrow-down" of Lucide (https://lucide.dev, ISC license), the icons Intraweb shows. */
const ArrowUpIcon: IconComponent = (props) => (
  <svg
    {...props}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="m5 12 7-7 7 7" />
    <path d="M12 19V5" />
  </svg>
);

const ArrowDownIcon: IconComponent = (props) => (
  <svg
    {...props}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M12 5v14" />
    <path d="m19 12-7 7-7-7" />
  </svg>
);

/** The classes of the wrapper: the two buttons side by side, 4 pixels apart. */
const baseClass = "inline-flex items-center gap-1";

export type MoveButtonsProps<Key extends MoveButtonsKey> = Omit<ComponentProps<"span">, "children"> & {
  /** The name of the row for a screen reader, for example the name of the product. */
  label: string;
  /** The key of the row above. When missing: the row is the first one, and the up button is disabled. */
  previous?: Key;
  /** The key of the row below. When missing: the row is the last one, and the down button is disabled. */
  next?: Key;
  /** true: both buttons are disabled, for example while the app saves the order. When missing: false. */
  disabled?: boolean;
  /** Called with the key of the row the moved row takes the place of: "previous" for the up button, "next" for the down button. */
  onMove: (target: Key) => void;
  /** The texts of the buttons. Each one that is missing has its English default. */
  labels?: Partial<MoveButtonsLabels>;
};

type Direction = "up" | "down";

/**
 * Two buttons that move a row of a list or a table one position up or down.
 * They are the keyboard way to reorder: a drag (useDragReorder) is the
 * pointer way.
 *
 * - Each button is an IconButton of the size "sm" (32 pixels). Its name for a
 *   screen reader is "labels.moveUp(label)" or "labels.moveDown(label)".
 * - The up button is disabled when "previous" is missing, the down button
 *   when "next" is missing, and both when "disabled" is true.
 * - After a press, a live region says "labels.movedUp(label)" or
 *   "labels.movedDown(label)". A live region is a hidden element whose text
 *   a screen reader reads when it changes.
 * - When the pressed button becomes disabled after the move (the row reached
 *   the top or the bottom, or the app disabled the buttons while it saves),
 *   the focus is lost to the page. The component then gives the focus back:
 *   to the pressed button when it is enabled again, else to the other button.
 * - Every other prop goes to the wrapper <span>, and "ref" points to it.
 */
export function MoveButtons<Key extends MoveButtonsKey>({
  label,
  previous,
  next,
  disabled = false,
  onMove,
  labels: givenLabels,
  className,
  onBlur,
  ...spanProps
}: MoveButtonsProps<Key>) {
  const labels = { ...defaultLabels, ...givenLabels };
  const [announcement, setAnnouncement] = useState("");
  const pressedRef = useRef<Direction | null>(null);
  const upRef = useRef<HTMLButtonElement>(null);
  const downRef = useRef<HTMLButtonElement>(null);

  const isUpDisabled = disabled || previous === undefined;
  const isDownDisabled = disabled || next === undefined;

  // Runs when a button becomes disabled or enabled after a press.
  useEffect(() => {
    const pressed = pressedRef.current;
    if (pressed === null) return;
    const active = document.activeElement;
    const isOnButton = active === upRef.current || active === downRef.current;
    // Some browsers blur a button that becomes disabled (the focus goes to the
    // page); others leave the focus on it, where the keys do nothing.
    const isFocusLost =
      active === null || active === document.body || (isOnButton && (active as HTMLButtonElement).disabled);
    if (!isFocusLost) {
      // The focus is still on an enabled button, or the person moved it on purpose.
      if (!isOnButton) pressedRef.current = null;
      return;
    }
    const pressedButton = pressed === "up" ? upRef.current : downRef.current;
    const otherButton = pressed === "up" ? downRef.current : upRef.current;
    const target = [pressedButton, otherButton].find((button) => button !== null && !button.disabled);
    if (target) {
      target.focus();
      pressedRef.current = null;
    }
  }, [isUpDisabled, isDownDisabled]);

  function move(direction: Direction, target: Key | undefined) {
    if (target === undefined) return;
    pressedRef.current = direction;
    setAnnouncement(direction === "up" ? labels.movedUp(label) : labels.movedDown(label));
    onMove(target);
  }

  return (
    <span
      {...spanProps}
      className={classNames(baseClass, className)}
      onBlur={(event) => {
        // The focus went to another element (not lost to the page): forget the press.
        if (event.relatedTarget !== null && !event.currentTarget.contains(event.relatedTarget)) {
          pressedRef.current = null;
        }
        onBlur?.(event);
      }}
    >
      <IconButton
        ref={upRef}
        icon={ArrowUpIcon}
        size="sm"
        aria-label={labels.moveUp(label)}
        title={labels.moveUpTitle}
        disabled={isUpDisabled}
        onClick={() => move("up", previous)}
        data-slot="move-up"
      />
      <IconButton
        ref={downRef}
        icon={ArrowDownIcon}
        size="sm"
        aria-label={labels.moveDown(label)}
        title={labels.moveDownTitle}
        disabled={isDownDisabled}
        onClick={() => move("down", next)}
        data-slot="move-down"
      />
      <span role="status" className="sr-only" data-slot="status">
        {announcement}
      </span>
    </span>
  );
}

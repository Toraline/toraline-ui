"use client";

import { useId } from "react";
import type { ChangeEvent, ComponentProps, MouseEvent, ReactNode } from "react";
import { classNames } from "../shared/class-names.js";
import type { IconComponent } from "../shared/icon.js";
import { spinnerClass } from "../shared/spinner.js";
import { tileShapeClass } from "./photo-tile-options.js";

/** The tile. The keyboard focus is on the <input>, and the focus ring of the library is around the tile. */
const rootClass = classNames(
  "relative flex shrink-0 flex-col items-center justify-center gap-1 bg-subtle px-2 text-center font-body text-primary",
  tileShapeClass,
  "has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-focus",
  "has-disabled:cursor-not-allowed has-disabled:opacity-50",
  "motion-safe:transition-colors",
);

const readyClass = "cursor-pointer not-has-disabled:hover:bg-muted";
const loadingClass = "cursor-progress";

/** The <input> covers the tile and cannot be seen: a press on the tile is a press on it, and a file can be dropped on it. */
const inputClass = "absolute inset-0 m-0 size-full cursor-[inherit] opacity-0 file:cursor-[inherit]";

const iconClass = "size-6 shrink-0";
const labelClass = "max-w-full text-sm/5 font-semibold wrap-anywhere";

export type AddPhotoTileProps = Omit<
  ComponentProps<"input">,
  "type" | "children" | "size" | "value" | "defaultValue" | "onChange"
> & {
  /** The text of the tile, for example "Add a photo". It is its name for a screen reader. */
  label: ReactNode;
  /** The icon above the text, for example a camera. It is decoration: a screen reader skips it. */
  icon: IconComponent;
  /** Called with the files the person chose. The app checks their size and type, and sends them. */
  onAddPhotos: (files: File[]) => void;
  /**
   * true while the app works on the files. A turning circle takes the place of
   * the icon, and a press does nothing. The tile keeps the keyboard focus.
   */
  loading?: boolean;
};

/**
 * The tile that adds a photo, with the size of PhotoTile. A press opens the
 * camera or the files of the device.
 *
 * - It is a real <input type="file">. "accept" is "image/*" when missing. Give
 *   "multiple" to let the person choose more than one photo at a time.
 * - After each choice the <input> is empty again, so the same file can be
 *   chosen twice. The files are only in "onAddPhotos", not in the form.
 * - "disabled" is the HTML attribute, for example when the item has all its photos.
 * - "className" goes to the outermost element, the <label>. Every other prop
 *   goes to the <input>, and "ref" points to it.
 *
 * It runs in the browser because it gives the files to the app.
 */
export function AddPhotoTile({
  label,
  icon: Icon,
  onAddPhotos,
  loading = false,
  accept = "image/*",
  className,
  onClick,
  ...inputProps
}: AddPhotoTileProps) {
  const labelId = useId();

  function handleClick(event: MouseEvent<HTMLInputElement>) {
    if (loading) {
      event.preventDefault();
      return;
    }
    onClick?.(event);
  }

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    // A copy: emptying the <input> also empties its list of files.
    const files = Array.from(event.currentTarget.files ?? []);
    event.currentTarget.value = "";
    if (!loading && files.length > 0) {
      onAddPhotos(files);
    }
  }

  return (
    <label className={classNames(rootClass, loading ? loadingClass : readyClass, className)}>
      <input
        aria-labelledby={labelId}
        {...inputProps}
        type="file"
        accept={accept}
        aria-disabled={loading ? "true" : inputProps["aria-disabled"]}
        aria-busy={loading ? "true" : inputProps["aria-busy"]}
        onClick={handleClick}
        onChange={handleChange}
        className={inputClass}
        data-slot="input"
      />
      {loading ? (
        <span className={classNames(spinnerClass, iconClass)} data-slot="spinner" aria-hidden="true" />
      ) : (
        <Icon aria-hidden="true" className={iconClass} />
      )}
      <span className={labelClass} data-slot="label" id={labelId}>
        {label}
      </span>
    </label>
  );
}

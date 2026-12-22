"use client";

import { useEffect, useId, useRef } from "react";
import type { ComponentProps } from "react";
import { classNames } from "../shared/class-names.js";
import { mergeRefs } from "../shared/merge-refs.js";
import type { PhotoPickerOrientation } from "./photo-picker-options.js";

/**
 * The list. It cuts what is outside it, so it has a space of 4 pixels around
 * the photos for the focus ring. The negative margin takes that space back.
 */
const listClass = "relative -m-1 flex p-1 [scrollbar-width:thin]";

const orientationListClass: Record<PhotoPickerOrientation, string> = {
  row: "gap-2 overflow-x-auto",
  column: "flex-col gap-3 overflow-y-auto",
  responsive: "gap-2 overflow-x-auto md:flex-col md:gap-3 md:overflow-x-visible md:overflow-y-auto",
};

/**
 * One small photo, with a corner of 8 pixels. The border is drawn over the
 * photo, so the photo has the same size with and without it. The keyboard
 * focus is on the <input>, and the focus ring of the library is around the photo.
 */
const photoClass = classNames(
  "relative block shrink-0 cursor-pointer rounded-[8px] bg-subtle",
  "after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:border-2",
  "has-checked:after:border-brand",
  "has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-focus",
);

/** In a row 60 by 68 pixels, with a border around every photo. In a column 88 by 104 pixels, with a border only around the chosen one. */
const orientationPhotoClass: Record<PhotoPickerOrientation, string> = {
  row: "h-17 w-15 not-has-checked:after:border-(color:--bg-surface)",
  column: "h-26 w-22 not-has-checked:after:border-transparent",
  responsive:
    "h-17 w-15 not-has-checked:after:border-(color:--bg-surface) md:h-26 md:w-22 md:not-has-checked:after:border-transparent",
};

/** The <input> covers the photo and cannot be seen: a press on the photo is a press on it. */
const inputClass = "absolute inset-0 m-0 size-full cursor-[inherit] appearance-none opacity-0";

/** One small photo. */
export type PhotoPickerPhoto = {
  /** The name no other photo of the list has. */
  id: string;
  /** The address of the picture. A small version of the photo is enough. */
  src: string;
  /** What the photo shows, for a screen reader, for example "The whole plant". */
  label: string;
};

export type PhotoPickerProps = Omit<ComponentProps<"div">, "children" | "role" | "onSelect" | "aria-label"> & {
  /** The name of the list for a screen reader, for example "Photos of the plant". */
  "aria-label": string;
  /** The photos, in the order they are shown. */
  photos: readonly PhotoPickerPhoto[];
  /** The id of the chosen photo: the one the app shows large. */
  selectedId: string;
  /** Called with the id of the photo the person chooses. */
  onSelect: (id: string) => void;
  /** How the photos are placed. When missing: "row". */
  orientation?: PhotoPickerOrientation;
};

/** Scrolls the list, and not the page, until the photo is inside it. */
function showInList(list: HTMLElement, photo: HTMLElement) {
  const listBox = list.getBoundingClientRect();
  const photoBox = photo.getBoundingClientRect();
  if (photoBox.left < listBox.left) {
    list.scrollLeft -= listBox.left - photoBox.left;
  } else if (photoBox.right > listBox.right) {
    list.scrollLeft += photoBox.right - listBox.right;
  }
  if (photoBox.top < listBox.top) {
    list.scrollTop -= listBox.top - photoBox.top;
  } else if (photoBox.bottom > listBox.bottom) {
    list.scrollTop += photoBox.bottom - listBox.bottom;
  }
}

/**
 * A list of small photos. The person chooses one, and the app shows it large.
 *
 * - The app keeps the chosen photo: "selectedId" with "onSelect". The main
 *   photo is of the app.
 * - Each small photo is a radio button, because only one can be chosen: Tab
 *   goes to the chosen one, and the arrow keys choose the next or the previous one.
 * - When the photos do not fit, the list scrolls and the page does not. The
 *   chosen photo is always scrolled into the list. A column needs a height from
 *   the app to scroll, for example className="max-h-96".
 * - "className", every other prop and "ref" go to the outermost <div>.
 *
 * It runs in the browser because it tells the app which photo was chosen.
 */
export function PhotoPicker({
  photos,
  selectedId,
  onSelect,
  orientation = "row",
  className,
  ref,
  ...divProps
}: PhotoPickerProps) {
  const groupName = useId();
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const list = listRef.current;
    const chosenPhoto = list?.querySelector<HTMLInputElement>("input:checked")?.parentElement;
    if (list && chosenPhoto) {
      showInList(list, chosenPhoto);
    }
  }, [selectedId]);

  return (
    <div
      {...divProps}
      ref={mergeRefs(listRef, ref)}
      role="radiogroup"
      className={classNames(listClass, orientationListClass[orientation], className)}
    >
      {photos.map((photo) => (
        <label
          key={photo.id}
          className={classNames(photoClass, orientationPhotoClass[orientation])}
          data-slot="photo"
        >
          <img
            src={photo.src}
            alt=""
            loading="lazy"
            className="size-full rounded-[inherit] object-cover"
            data-slot="picture"
          />
          <input
            type="radio"
            name={groupName}
            value={photo.id}
            aria-label={photo.label}
            checked={photo.id === selectedId}
            onChange={() => onSelect(photo.id)}
            className={inputClass}
            data-slot="input"
          />
        </label>
      ))}
    </div>
  );
}

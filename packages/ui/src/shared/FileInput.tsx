"use client";

import type { ChangeEvent, ComponentProps, MouseEvent } from "react";
import { classNames } from "./class-names.js";

/**
 * The <input> covers its parent, which is "relative", and cannot be seen: a
 * press on the parent is a press on it, and a file can be dropped on it. The
 * parent shows the pointer and the focus ring ("has-focus-visible:").
 */
const inputClass = "absolute inset-0 m-0 size-full cursor-[inherit] opacity-0 file:cursor-[inherit]";

export type FileInputProps = Omit<
  ComponentProps<"input">,
  "type" | "children" | "size" | "value" | "defaultValue" | "onChange" | "multiple"
> & {
  /** Called with the file the person chose or dropped. */
  onFileSelect: (file: File) => void;
  /** true while the file is being sent. A press or a dropped file does nothing, and the keyboard focus stays. */
  loading?: boolean;
};

/**
 * The <input type="file"> that FileUpload and DocumentRow share. It takes one
 * file and is empty again after each choice, so the same file can be chosen twice.
 */
export function FileInput({ onFileSelect, loading = false, onClick, className, ...inputProps }: FileInputProps) {
  function handleClick(event: MouseEvent<HTMLInputElement>) {
    if (loading) {
      event.preventDefault();
      return;
    }
    onClick?.(event);
  }

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (!loading && file !== undefined) {
      onFileSelect(file);
    }
  }

  return (
    <input
      {...inputProps}
      type="file"
      aria-disabled={loading ? "true" : inputProps["aria-disabled"]}
      aria-busy={loading ? "true" : inputProps["aria-busy"]}
      onClick={handleClick}
      onChange={handleChange}
      className={classNames(inputClass, className)}
      data-slot="input"
    />
  );
}

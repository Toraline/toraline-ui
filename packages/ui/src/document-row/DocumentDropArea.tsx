"use client";

import { useState } from "react";
import type { ComponentProps, DragEvent } from "react";
import { classNames } from "../shared/class-names.js";

/** While a file is over the row: the quiet brand background and a dashed line inside its edge. */
const droppingClass =
  "data-dropping:bg-primary-subtle data-dropping:outline-2 data-dropping:-outline-offset-4 data-dropping:outline-dashed data-dropping:outline-focus";

export type DocumentDropAreaProps = ComponentProps<"div"> & {
  /** Called with the dropped file. When missing, the element is a plain <div>. */
  onFileSelect?: (file: File) => void;
  /** false while a file cannot be taken: the pointer says so, and the browser does not open the file in place of the page. */
  canTakeFile: boolean;
};

/** The outermost element of DocumentRow: a file can be dropped anywhere on it. */
export function DocumentDropArea({
  onFileSelect,
  canTakeFile,
  onDragOver,
  onDragLeave,
  onDrop,
  className,
  ...divProps
}: DocumentDropAreaProps) {
  const [isOver, setIsOver] = useState(false);

  /** true for a file, and not for a text or a link that the person drags. */
  const isFile = (event: DragEvent) => onFileSelect !== undefined && event.dataTransfer.types.includes("Files");

  function handleDragOver(event: DragEvent<HTMLDivElement>) {
    onDragOver?.(event);
    if (event.defaultPrevented || !isFile(event)) {
      return;
    }
    event.preventDefault();
    event.dataTransfer.dropEffect = canTakeFile ? "copy" : "none";
    setIsOver(canTakeFile);
  }

  function handleDragLeave(event: DragEvent<HTMLDivElement>) {
    onDragLeave?.(event);
    if (!(event.relatedTarget instanceof Node && event.currentTarget.contains(event.relatedTarget))) {
      setIsOver(false);
    }
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    onDrop?.(event);
    setIsOver(false);
    if (event.defaultPrevented || !isFile(event)) {
      return;
    }
    // Without this, the <input> of the button takes the file a second time.
    event.preventDefault();
    const file = event.dataTransfer.files[0];
    if (canTakeFile && file !== undefined) {
      onFileSelect?.(file);
    }
  }

  return (
    <div
      {...divProps}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={classNames(onFileSelect !== undefined && droppingClass, className)}
      data-dropping={isOver && canTakeFile ? "" : undefined}
    />
  );
}

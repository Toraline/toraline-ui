"use client";

import { useId } from "react";
import type { ChangeEvent, ComponentProps, MouseEvent, ReactNode } from "react";
import { ProgressBar } from "../progress/index.js";
import { classNames } from "../shared/class-names.js";
import { hasContent } from "../shared/field-messages.js";
import { spinnerClass } from "../shared/spinner.js";

const rootClass = "font-body";

/**
 * The area. The keyboard focus is on the <input>, and the focus ring of the
 * library is around the area. The border is red when Field marks the <input>
 * as not valid.
 */
const areaClass = classNames(
  "relative flex min-h-32 items-center justify-center rounded-md border border-dashed border-strong bg-subtle p-4 text-center",
  "has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-focus",
  "has-disabled:cursor-not-allowed has-disabled:opacity-50",
  "has-aria-invalid:border-invalid",
  "motion-safe:transition-colors",
);

const readyClass = "cursor-pointer not-has-disabled:hover:bg-muted";
const loadingClass = "cursor-progress";

/** The <input> covers the area and cannot be seen: a press on the area is a press on it, and a file can be dropped on it. */
const inputClass = "absolute inset-0 m-0 size-full cursor-[inherit] opacity-0 file:cursor-[inherit]";

const iconClass = "size-6 shrink-0 text-icon";
const spinnerSizeClass = "size-6 shrink-0 text-icon-brand";
const mainTextClass = "max-w-full text-sm font-medium text-primary wrap-anywhere";
const secondTextClass = "max-w-full text-xs text-secondary wrap-anywhere";
const replaceClass = "text-sm font-medium text-brand";
const progressClass = "w-full max-w-60";
/** What the area shows: the parts of the state, one under the other. */
const contentClass = "flex w-full flex-col items-center gap-2";
const actionsClass = "mt-2 flex flex-wrap gap-2";

/** The texts of FileUpload. */
export type FileUploadLabels = {
  /** The text of the empty area. When missing: "Choose a file or drop it here". */
  choose: string;
  /** The text under the current file. When missing: "Choose another file". */
  replace: string;
  /** What is happening while the file is sent. When missing: "Uploading". */
  uploading: string;
};

const defaultLabels: FileUploadLabels = {
  choose: "Choose a file or drop it here",
  replace: "Choose another file",
  uploading: "Uploading",
};

export type FileUploadProps = Omit<
  ComponentProps<"input">,
  "type" | "children" | "size" | "value" | "defaultValue" | "onChange" | "multiple"
> & {
  /** Called with the file the person chose or dropped. The app checks its size and type, and sends it. */
  onFileSelect: (file: File) => void;
  /** The name of the current file. When missing: the area is empty. */
  fileName?: string;
  /** A second line about the current file, for example "2.4 MB". */
  fileMeta?: ReactNode;
  /**
   * true while the file is being sent. A press or a dropped file does
   * nothing. The area keeps the keyboard focus. When missing: false.
   */
  loading?: boolean;
  /** How much was sent, from 0 to 100. When missing while "loading": a turning circle. */
  progress?: number;
  /** Controls under the area, for example a button "Try again". A press on them does not choose a file. */
  actions?: ReactNode;
  /** The texts. Each missing one has its English text. */
  labels?: Partial<FileUploadLabels>;
};

/** The shape is the icon "upload" of Lucide (https://lucide.dev, ISC license). */
function UploadIcon() {
  return (
    <svg
      className={iconClass}
      data-slot="upload-icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 3v12" />
      <path d="m17 8-5-5-5 5" />
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
    </svg>
  );
}

/**
 * A form control that takes one file: the person chooses it or drops it on the
 * area. Put it inside Field, which gives it the label, the hint and the error
 * message.
 *
 * - It is a real <input type="file">. The app holds the file: it gives
 *   "fileName", "loading" and "progress" back, and the component shows them.
 * - After each choice the <input> is empty again, so the same file can be
 *   chosen twice. The file is only in "onFileSelect", not in the form.
 * - "required" stops a native form only while there is no "fileName". A screen
 *   reader says that the file is required in both cases.
 * - "accept" is a help for the person and not a check: a dropped file can have
 *   another type. The app checks the file.
 * - Screen reader: the label of Field is the name of the <input>, and what the
 *   area shows is its description. With no Field, give "aria-label".
 * - "className" goes to the outermost element. Every other prop goes to the
 *   <input>, and "ref" points to it.
 *
 * It runs in the browser because it gives the file to the app.
 */
export function FileUpload({
  onFileSelect,
  fileName,
  fileMeta,
  loading = false,
  progress,
  actions,
  labels,
  className,
  required = false,
  onClick,
  ...inputProps
}: FileUploadProps) {
  const contentId = useId();
  const texts = { ...defaultLabels, ...labels };
  const hasFile = hasContent(fileName);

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

  // A screen reader says what the area shows, then the hint or the error message of Field.
  const describedBy = [contentId, inputProps["aria-describedby"]].filter(Boolean).join(" ");

  let content: ReactNode;
  if (loading) {
    content = (
      <>
        {progress === undefined ? (
          <span className={classNames(spinnerClass, spinnerSizeClass)} data-slot="spinner" aria-hidden="true" />
        ) : null}
        {hasFile ? (
          <span className={mainTextClass} data-slot="file-name">
            {fileName}
          </span>
        ) : null}
        {progress === undefined ? (
          <span className={secondTextClass} data-slot="uploading">
            {texts.uploading}
          </span>
        ) : (
          <ProgressBar className={progressClass} label={texts.uploading} value={progress} />
        )}
      </>
    );
  } else if (hasFile) {
    content = (
      <>
        <span className={mainTextClass} data-slot="file-name">
          {fileName}
        </span>
        {hasContent(fileMeta) ? (
          <span className={secondTextClass} data-slot="file-meta">
            {fileMeta}
          </span>
        ) : null}
        <span className={replaceClass} data-slot="replace">
          {texts.replace}
        </span>
      </>
    );
  } else {
    content = (
      <>
        <UploadIcon />
        <span className={mainTextClass} data-slot="choose">
          {texts.choose}
        </span>
      </>
    );
  }

  return (
    <div className={classNames(rootClass, className)}>
      <div className={classNames(areaClass, loading ? loadingClass : readyClass)} data-slot="area">
        {/* The text of a disabled control is disabled too: a screen reader says so when it reads the text by itself. */}
        <div
          className={contentClass}
          data-slot="content"
          id={contentId}
          aria-disabled={inputProps.disabled ? "true" : undefined}
        >
          {content}
        </div>
        <input
          {...inputProps}
          type="file"
          // The app holds the file and the <input> is always empty, so "fileName" says if there is a file.
          required={required && !hasFile}
          aria-required={required ? "true" : inputProps["aria-required"]}
          aria-describedby={describedBy}
          aria-disabled={loading ? "true" : inputProps["aria-disabled"]}
          aria-busy={loading ? "true" : inputProps["aria-busy"]}
          onClick={handleClick}
          onChange={handleChange}
          className={inputClass}
          data-slot="input"
        />
      </div>
      {hasContent(actions) ? (
        <div className={actionsClass} data-slot="actions">
          {actions}
        </div>
      ) : null}
    </div>
  );
}

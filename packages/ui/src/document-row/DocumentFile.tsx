"use client";

import { useEffect, useId, useRef } from "react";
import { buttonClassNames, buttonIconClass } from "../button/button-class.js";
import { CloseButton } from "../close-button/CloseButton.js";
import { ProgressBar } from "../progress/index.js";
import { classNames } from "../shared/class-names.js";
import { hasContent } from "../shared/field-messages.js";
import { FileInput } from "../shared/FileInput.js";
import { focusRingClass } from "../shared/focus-ring.js";
import { spinnerClass } from "../shared/spinner.js";
import { defaultDocumentRowLabels } from "./document-row-options.js";
import type { DocumentRowLabels, DocumentRowOrientation } from "./document-row-options.js";

/** The parts one under the other. It gets the focus only when the control that had it goes away. */
const areaClass = "flex min-w-0 max-w-full flex-col gap-2 focus:outline-none";
const orientationAreaClass: Record<DocumentRowOrientation, string> = {
  horizontal: "sm:max-w-60 sm:items-end",
  vertical: "w-full",
};

const fileClass = "flex max-w-full min-w-0 items-start gap-1";
/** 24 pixels high, so the link of the file is large enough to press. */
const nameClass = "flex min-w-0 items-start gap-1.5 py-0.5 text-sm wrap-anywhere";
const textClass = "text-secondary";
const linkClass = classNames("rounded-md text-brand hover:underline", focusRingClass);
const smallIconClass = "mt-0.5 size-4 shrink-0";
/** The button of 32 pixels is lined up with the name, which is 24 pixels high. */
const removeClass = "-my-1 cursor-pointer";

const sendingClass = "flex items-center gap-2 text-sm text-secondary";
const spinnerSizeClass = "size-4 shrink-0 text-icon-brand";
const progressClass = "w-full sm:min-w-48";

/** The button is a box with the <input> over it, so a press opens the file selector and the keyboard works as in any <input>. */
const uploadClass =
  "relative cursor-pointer has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-focus";
const orientationUploadClass: Record<DocumentRowOrientation, string> = {
  horizontal: "w-fit",
  vertical: "w-full",
};
/** Only for a person with a mouse: nothing can be dropped with a finger. */
const dropClass = "hidden text-xs text-tertiary pointer-fine:block";

/** The shapes are the icons "download" and "upload" of Lucide (https://lucide.dev, ISC license). */
const iconPaths = {
  download: ["M12 15V3", "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4", "m7 10 5 5 5-5"],
  upload: ["M12 3v12", "m17 8-5-5-5 5", "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"],
};

function FileIcon({ shape, className }: { shape: keyof typeof iconPaths; className: string }) {
  return (
    <svg
      className={className}
      data-slot={`${shape}-icon`}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {iconPaths[shape].map((path) => (
        <path key={path} d={path} />
      ))}
    </svg>
  );
}

export type DocumentFileProps = {
  /** The id of the title of the document: a part of the name of the button. */
  titleId: string;
  orientation: DocumentRowOrientation;
  fileName?: string;
  fileHref?: string;
  downloadLabel: string;
  onFileSelect?: (file: File) => void;
  onFileRemove?: () => void;
  accept?: string;
  loading: boolean;
  progress?: number;
  labels?: Partial<DocumentRowLabels>;
};

/** The file of a DocumentRow: the button that chooses it, then its name with a button that removes it. */
export function DocumentFile({
  titleId,
  orientation,
  fileName,
  fileHref,
  downloadLabel,
  onFileSelect,
  onFileRemove,
  accept,
  loading,
  progress,
  labels,
}: DocumentFileProps) {
  const uploadId = useId();
  const areaRef = useRef<HTMLDivElement>(null);
  /** true after a press on a control that can go away: the focus then goes to the control that takes its place. */
  const isMovingFocusRef = useRef(false);

  const texts = { ...defaultDocumentRowLabels, ...labels };
  const hasFile = hasContent(fileName);
  const canRemove = hasFile && onFileRemove !== undefined && !loading;
  const canChoose = onFileSelect !== undefined && !loading && (!hasFile || onFileRemove === undefined);

  useEffect(() => {
    const area = areaRef.current;
    if (!isMovingFocusRef.current || area === null) {
      return;
    }
    const active = document.activeElement;
    if (active !== null && active !== document.body && active !== area) {
      // The control is still there, or the person is already somewhere else.
      isMovingFocusRef.current = area.contains(active);
      return;
    }
    const control = area.querySelector<HTMLElement>("input, button");
    (control ?? area).focus();
    // While the file is sent there is no control: the focus moves once more after it.
    isMovingFocusRef.current = control === null;
  }, [hasFile, loading, canRemove, canChoose]);

  return (
    <div ref={areaRef} tabIndex={-1} className={classNames(areaClass, orientationAreaClass[orientation])} data-slot="file-area">
      {hasFile ? (
        <div className={fileClass}>
          {fileHref === undefined || loading ? (
            <div className={classNames(nameClass, textClass)} data-slot="file">
              {fileName}
            </div>
          ) : (
            <a
              href={fileHref}
              download={fileName}
              aria-label={`${downloadLabel} ${fileName}`}
              className={classNames(nameClass, linkClass)}
              data-slot="file"
            >
              <FileIcon shape="download" className={smallIconClass} />
              <span className="min-w-0">{fileName}</span>
            </a>
          )}
          {canRemove ? (
            <CloseButton
              size="sm"
              className={removeClass}
              aria-label={`${texts.remove} ${fileName}`}
              onClick={() => {
                isMovingFocusRef.current = true;
                onFileRemove();
              }}
            />
          ) : null}
        </div>
      ) : null}
      {loading && progress === undefined ? (
        <div className={sendingClass} data-slot="uploading">
          <span className={classNames(spinnerClass, spinnerSizeClass)} data-slot="spinner" aria-hidden="true" />
          {texts.uploading}
        </div>
      ) : null}
      {loading && progress !== undefined ? (
        <ProgressBar className={progressClass} label={texts.uploading} value={progress} />
      ) : null}
      {canChoose ? (
        <>
          <div
            className={buttonClassNames({
              variant: hasFile ? "secondary" : "primary",
              size: "sm",
              className: classNames(uploadClass, orientationUploadClass[orientation]),
            })}
            data-slot="upload"
          >
            <FileIcon shape="upload" className={buttonIconClass.sm} />
            <span id={uploadId}>{hasFile ? texts.replace : texts.upload}</span>
            <FileInput
              accept={accept}
              aria-labelledby={`${uploadId} ${titleId}`}
              onFileSelect={(file) => {
                isMovingFocusRef.current = true;
                onFileSelect(file);
              }}
            />
          </div>
          {hasContent(texts.drop) ? (
            <div className={classNames(dropClass, orientation === "vertical" && "text-center")} data-slot="drop">
              {texts.drop}
            </div>
          ) : null}
        </>
      ) : null}
    </div>
  );
}

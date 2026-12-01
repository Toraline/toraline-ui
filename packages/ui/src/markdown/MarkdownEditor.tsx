"use client";

import { useId, useState } from "react";
import type { ComponentProps, ReactNode } from "react";
import { classNames } from "../shared/class-names.js";
import { Tabs } from "../tabs/Tabs.js";
import type { TabItem } from "../tabs/Tabs.js";
import { Textarea } from "../textarea/Textarea.js";
import { Markdown } from "./Markdown.js";

/*
 * The parts and the classes are the ones of the MarkdownEditor of the app
 * Intraweb (components/ui/markdown-editor.tsx): two tabs, "Write" and
 * "Preview"; the textarea in the fixed-width font; the preview in a quiet box
 * with the same corner and border as a field; and a short help text under them.
 */

/** The outermost element: 8 pixels between the tabs, the field and the help text. */
const rootClass = "space-y-2";

/** The textarea: the fixed-width font, in the place of the body font of a field. */
const textareaClass = "font-mono";

/** The box of the preview. Its smallest height is 96 pixels, so the box does not jump when the text is short. */
const previewClass = "min-h-24 rounded-md border border-default bg-subtle px-3 py-2";

/** The text of the preview when there is nothing to show. */
const emptyClass = "text-sm text-tertiary";

/** The help text under the editor. */
const helpClass = "text-xs text-tertiary";

/** The two modes of the editor. */
type MarkdownEditorMode = "write" | "preview";

/** The texts of the editor. An app gives its own in the prop "labels". */
export type MarkdownEditorLabels = {
  /** The name of the row of tabs, for a screen reader. */
  modes: string;
  /** The tab that shows the textarea. */
  write: ReactNode;
  /** The tab that shows the rendered text. */
  preview: ReactNode;
  /** What the preview shows when the text is empty. */
  nothingToPreview: ReactNode;
  /** The short help text under the editor. A screen reader reads it with the textarea. */
  help: ReactNode;
};

/** The texts of the editor in English. */
const defaultLabels: MarkdownEditorLabels = {
  modes: "Editor mode",
  write: "Write",
  preview: "Preview",
  nothingToPreview: "Nothing to preview.",
  help: (
    <>
      Accepts Markdown: <code>## title</code>, <code>- item</code>, <code>1. step</code>,{" "}
      <code>**bold**</code>.
    </>
  ),
};

export type MarkdownEditorProps = Omit<
  ComponentProps<"textarea">,
  "value" | "defaultValue" | "onChange" | "children"
> & {
  /** The text in Markdown. The app holds it: the editor is always controlled. */
  value: string;
  /** Called with the whole new text each time a person changes it. */
  onChange: (value: string) => void;
  /** The texts of the editor. Each one that is missing has its English default. */
  labels?: Partial<MarkdownEditorLabels>;
};

/**
 * A text field for Markdown with a preview: the tab "Write" shows a textarea,
 * the tab "Preview" shows the text rendered by Markdown.
 *
 * - The app holds the text: "value" and "onChange" are required, and
 *   "onChange" receives the new text, not an event.
 * - It has no label of its own. Put it inside Field, which gives it "id",
 *   "aria-describedby" and "aria-invalid": the editor gives them to its
 *   textarea. Alone, it needs "aria-label".
 * - "rows" is the height of the textarea in lines of text. When missing: 8.
 *   "disabled" is the HTML attribute of the textarea. The tabs stay enabled,
 *   so a person can still read the preview.
 * - Screen reader: the help text is read with the textarea ("aria-describedby").
 *   The selected tab has aria-selected="true".
 * - Keyboard: the one of Tabs. The Left and Right arrow keys change the mode.
 * - Main native element: the <textarea>. Every other prop and "ref" go to it.
 *   While the tab "Preview" is selected the textarea is not on the page, so
 *   "ref" points to nothing. "className" goes to the outermost <div>.
 */
export function MarkdownEditor({
  value,
  onChange,
  labels,
  rows = 8,
  className,
  "aria-describedby": ariaDescribedBy,
  ...textareaProps
}: MarkdownEditorProps) {
  const [mode, setMode] = useState<MarkdownEditorMode>("write");
  const helpId = useId();
  const texts: MarkdownEditorLabels = { ...defaultLabels, ...labels };
  const modes: TabItem<MarkdownEditorMode>[] = [
    { id: "write", label: texts.write },
    { id: "preview", label: texts.preview },
  ];
  // The ids of the elements that describe the textarea: the ones of Field (the hint or the error message), then the help text.
  const describedBy = [ariaDescribedBy, helpId]
    .filter((describedById) => describedById !== undefined && describedById !== "")
    .join(" ");

  return (
    <div className={classNames(rootClass, className)}>
      <Tabs aria-label={texts.modes} tabs={modes} value={mode} onChange={setMode} data-slot="tabs" />
      {mode === "preview" ? (
        <div className={previewClass} data-slot="preview">
          {value.trim() !== "" ? (
            <Markdown content={value} />
          ) : (
            <p className={emptyClass} data-slot="empty">
              {texts.nothingToPreview}
            </p>
          )}
        </div>
      ) : (
        <Textarea
          {...textareaProps}
          rows={rows}
          value={value}
          className={textareaClass}
          aria-describedby={describedBy}
          data-slot="textarea"
          onChange={(event) => onChange(event.target.value)}
        />
      )}
      <p className={helpClass} data-slot="help" id={helpId}>
        {texts.help}
      </p>
    </div>
  );
}

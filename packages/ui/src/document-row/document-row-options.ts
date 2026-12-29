/**
 * How a document is shown. The first one is the default. "horizontal": a row
 * of a list. "vertical": a card, so several documents can be side by side.
 */
export const documentRowOrientations = ["horizontal", "vertical"] as const;
export type DocumentRowOrientation = (typeof documentRowOrientations)[number];

/** The texts of the part of DocumentRow that takes a file. */
export type DocumentRowLabels = {
  /** The button that chooses a file. When missing: "Upload". */
  upload: string;
  /** The same button while there is a file that cannot be removed. When missing: "Replace". */
  replace: string;
  /** The text under the button, for a person with a mouse. When missing: "or drop a file here". */
  drop: string;
  /** What is happening while the file is sent. When missing: "Uploading". */
  uploading: string;
  /** The word a screen reader says before the name of the file, on the button with a cross. When missing: "Remove". */
  remove: string;
};

export const defaultDocumentRowLabels: DocumentRowLabels = {
  upload: "Upload",
  replace: "Replace",
  drop: "or drop a file here",
  uploading: "Uploading",
  remove: "Remove",
};

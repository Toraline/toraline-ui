"use client";

import { useState } from "react";
import { Field, MarkdownEditor } from "@toraline.tech/ui";

const notes = ["## What the client asked for", "", "- A cake for **12 people**", "- Delivery on Friday"].join(
  "\n",
);

/**
 * The editor in every state. The app holds the text ("value" and "onChange"),
 * so this is a Client Component. One text is shared by the editors that can
 * be changed, so a change in one shows in the others.
 */
export function MarkdownEditorExamples() {
  const [value, setValue] = useState(notes);
  const [reason, setReason] = useState("");

  return (
    <div className="mt-4 grid max-w-xl gap-6">
      <div>
        <h3 className="text-sm text-secondary">Alone, with aria-label</h3>
        <MarkdownEditor className="mt-2" aria-label="Notes" value={value} onChange={setValue} />
      </div>
      <div>
        <h3 className="text-sm text-secondary">Disabled</h3>
        <MarkdownEditor className="mt-2" aria-label="Notes, disabled" value={value} onChange={setValue} disabled />
      </div>
      <div>
        <h3 className="text-sm text-secondary">3 rows</h3>
        <MarkdownEditor className="mt-2" aria-label="Notes, 3 rows" value={value} onChange={setValue} rows={3} />
      </div>
      <Field id="notes" label="Notes" optional hint="Shown to the client on the order.">
        <MarkdownEditor value={value} onChange={setValue} rows={4} />
      </Field>
      <Field id="reason" label="Reason" error="The reason is required.">
        <MarkdownEditor value={reason} onChange={setReason} rows={4} />
      </Field>
      <div>
        <h3 className="text-sm text-secondary">The prop labels, in Portuguese</h3>
        <MarkdownEditor
          className="mt-2"
          aria-label="Observações"
          value={value}
          onChange={setValue}
          rows={4}
          labels={{
            modes: "Modo do editor",
            write: "Escrever",
            preview: "Visualizar",
            nothingToPreview: "Nada para visualizar.",
            help: (
              <>
                Aceita Markdown: <code>## título</code>, <code>- item</code>, <code>1. etapa</code>,{" "}
                <code>**negrito**</code>.
              </>
            ),
          }}
        />
      </div>
    </div>
  );
}

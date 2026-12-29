"use client";

import { useState } from "react";
import { DocumentRow, StatusBadge } from "@toraline.tech/ui";
import { FileIcon } from "./FileIcon";

const titles = ["Photo ID", "Transfer form", "Bank statement"];

/** Three documents side by side. The file stays in the browser: choose one, drop one on a card, or remove it. */
export function WorkingDocuments() {
  const [names, setNames] = useState<Record<string, string | undefined>>({});
  const setName = (title: string, name?: string) => setNames((current) => ({ ...current, [title]: name }));
  return (
    <ul aria-label="Documents to send" className="mt-4 grid gap-4 sm:grid-cols-3">
      {titles.map((title) => (
        <li key={title}>
          <DocumentRow
            orientation="vertical"
            icon={FileIcon}
            title={title}
            status={names[title] ? <StatusBadge label="Uploaded" variant="info" dot /> : <StatusBadge label="Needed" dot />}
            fileName={names[title]}
            onFileSelect={(file) => setName(title, file.name)}
            onFileRemove={() => setName(title)}
          />
        </li>
      ))}
    </ul>
  );
}

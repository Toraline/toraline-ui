"use client";

import { Button, Field, FileUpload } from "@toraline.tech/ui";

const ignore = () => {};

/** Each state of FileUpload, side by side. Choosing a file here does nothing. */
export function FileUploadStates() {
  return (
    <div className="grid gap-6 sm:grid-cols-2">
      <Field label="Empty" hint="PDF, up to 4 MB.">
        <FileUpload onFileSelect={ignore} />
      </Field>
      <Field label="Sending, with progress">
        <FileUpload onFileSelect={ignore} fileName="passport.pdf" loading progress={40} />
      </Field>
      <Field label="Sending">
        <FileUpload onFileSelect={ignore} fileName="passport.pdf" loading />
      </Field>
      <Field label="Done">
        <FileUpload onFileSelect={ignore} fileName="passport.pdf" fileMeta="2.4 MB" />
      </Field>
      <Field label="Failed" error="The file was not sent. Try again.">
        <FileUpload
          onFileSelect={ignore}
          fileName="passport.pdf"
          fileMeta="2.4 MB"
          actions={
            <Button variant="secondary" size="sm">
              Try again
            </Button>
          }
        />
      </Field>
      <Field label="Disabled">
        <FileUpload onFileSelect={ignore} disabled />
      </Field>
    </div>
  );
}

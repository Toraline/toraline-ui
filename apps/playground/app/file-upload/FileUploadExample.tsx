"use client";

import { useEffect, useState } from "react";
import { Button, Field, FileUpload } from "@toraline.tech/ui";

const MAX_BYTES = 4 * 1024 * 1024;

type Upload = { file: File; progress: number; failed: boolean };

const sizeText = (bytes: number) => `${(bytes / 1024 / 1024).toFixed(1)} MB`;

/** Sends nothing: a timer moves the progress. A file with "fail" in its name stops at 60%. */
export function FileUploadExample() {
  const [upload, setUpload] = useState<Upload>();
  const [checkError, setCheckError] = useState<string>();
  const isSending = upload !== undefined && !upload.failed && upload.progress < 100;

  useEffect(() => {
    if (!isSending) {
      return;
    }
    const timer = setInterval(() => {
      setUpload((current) => {
        if (current === undefined) {
          return current;
        }
        const progress = current.progress + 10;
        return { ...current, progress, failed: progress >= 60 && current.file.name.includes("fail") };
      });
    }, 200);
    return () => clearInterval(timer);
  }, [isSending]);

  function start(file: File) {
    if (file.size > MAX_BYTES) {
      setCheckError(`${file.name} is larger than 4 MB. Choose a smaller file.`);
      setUpload(undefined);
      return;
    }
    setCheckError(undefined);
    setUpload({ file, progress: 0, failed: false });
  }

  const sendError = upload?.failed ? "The file was not sent. Try again." : undefined;

  return (
    <Field
      className="max-w-md"
      label="Photo ID"
      hint='PDF, JPG or PNG, up to 4 MB. A file with "fail" in its name is not sent.'
      error={checkError ?? sendError}
    >
      <FileUpload
        accept=".pdf,image/jpeg,image/png"
        onFileSelect={start}
        fileName={upload?.file.name}
        fileMeta={upload ? sizeText(upload.file.size) : undefined}
        loading={isSending}
        progress={upload?.progress}
        actions={
          upload?.failed ? (
            <Button variant="secondary" size="sm" onClick={() => start(upload.file)}>
              Try again
            </Button>
          ) : null
        }
      />
    </Field>
  );
}

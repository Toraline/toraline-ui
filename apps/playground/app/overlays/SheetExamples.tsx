"use client";

import { useState } from "react";
import { Button, Sheet } from "@toraline.tech/ui";

const rowClass =
  "flex min-h-11 w-full items-center px-4 py-2 text-start font-body text-sm text-body hover:bg-subtle focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus";

/**
 * The examples of Sheet. This file is a Client Component: it keeps which
 * sheet is open in state, and "onClose" is a function.
 */
export function SheetExamples() {
  const [isOptionsOpen, setIsOptionsOpen] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const close = () => setIsOptionsOpen(false);

  return (
    <>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <Button variant="secondary" onClick={() => setIsOptionsOpen(true)}>
          Open the Sheet
        </Button>
        <Button variant="secondary" onClick={() => setIsFormOpen(true)}>
          Open the Sheet with a footer
        </Button>
      </div>
      {isOptionsOpen ? (
        <Sheet title="Item options" onClose={close}>
          <ul>
            {["Add to a collection", "Add to a list", "Add a photo", "Remove from my library"].map((label) => (
              <li key={label}>
                <button type="button" className={rowClass} onClick={close}>
                  {label}
                </button>
              </li>
            ))}
          </ul>
        </Sheet>
      ) : null}
      <Sheet
        open={isFormOpen}
        title="Rename the shelf"
        onClose={() => setIsFormOpen(false)}
        footer={
          <>
            <Button variant="ghost" onClick={() => setIsFormOpen(false)}>
              Cancel
            </Button>
            <Button onClick={() => setIsFormOpen(false)}>Save</Button>
          </>
        }
      >
        <p className="px-4 text-sm/5 text-body">On a phone, a swipe down on the handle closes the sheet.</p>
      </Sheet>
    </>
  );
}

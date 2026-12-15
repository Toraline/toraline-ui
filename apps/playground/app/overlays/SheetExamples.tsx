"use client";

import { useState } from "react";
import { Button, Sheet, sheetSizes } from "@toraline.tech/ui";
import type { SheetSize } from "@toraline.tech/ui";

const rowClass =
  "flex min-h-11 w-full items-center px-4 py-2 text-start font-body text-sm text-body hover:bg-subtle focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus";

/**
 * The examples of Sheet. This file is a Client Component: it keeps which
 * sheet is open in state, and "onClose" is a function.
 */
export function SheetExamples() {
  const [openSize, setOpenSize] = useState<SheetSize | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const close = () => setOpenSize(null);

  return (
    <>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        {sheetSizes.map((size) => (
          <Button key={size} variant="secondary" onClick={() => setOpenSize(size)}>
            Open the Sheet, size {size}
          </Button>
        ))}
        <Button variant="secondary" onClick={() => setIsFormOpen(true)}>
          Open the Sheet with a footer
        </Button>
      </div>
      {openSize === null ? null : (
        <Sheet title={`Item options (size ${openSize})`} size={openSize} onClose={close}>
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
      )}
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

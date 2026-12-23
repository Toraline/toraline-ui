"use client";

import { useEffect, useRef } from "react";
import type { ComponentProps } from "react";
import { scrollIntoList } from "../shared/scroll-into-list.js";

/**
 * The options of FieldGroup with layout="scroll": one row that scrolls
 * sideways. When it opens, it scrolls to the first chosen option, so the
 * person sees what is chosen.
 *
 * It runs in the browser because it measures the row. FieldGroup uses it. It
 * is not exported from the package.
 */
export function OptionsRow(divProps: Omit<ComponentProps<"div">, "ref">) {
  const rowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const row = rowRef.current;
    const chosenOption = row?.querySelector("input:checked")?.closest("label");
    if (row && chosenOption) {
      scrollIntoList(row, chosenOption);
    }
  }, []);

  return <div {...divProps} ref={rowRef} />;
}

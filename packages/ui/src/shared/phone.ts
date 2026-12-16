import { useSyncExternalStore } from "react";

/** The media query of a phone: narrower than the breakpoint "md" of Tailwind CSS (768 pixels). */
export const PHONE_QUERY = "(max-width: 47.999rem)";

/**
 * true when the window is narrower than the breakpoint "md" now. Read it at
 * the moment of a press, not while rendering, so the server and the browser
 * render the same. Without matchMedia (an old browser, a test): false.
 */
export function isPhoneWidth(): boolean {
  return (
    typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia(PHONE_QUERY).matches
  );
}

/** Calls "onChange" when the window crosses the breakpoint "md". */
function subscribeToPhoneWidth(onChange: () => void): () => void {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return () => undefined;
  }
  const query = window.matchMedia(PHONE_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

/**
 * true while the window is narrower than the breakpoint "md". It follows a
 * resize. On the server, and in the first render in the browser of a page
 * that the server rendered, it is false; the browser corrects it right
 * after, so the server and the browser render the same. A component that
 * mounts later reads the width at once. Without matchMedia: false.
 */
export function useIsPhone(): boolean {
  return useSyncExternalStore(subscribeToPhoneWidth, isPhoneWidth, () => false);
}

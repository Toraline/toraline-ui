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

/** The icon of an error: a triangle with an exclamation mark. It is decoration, so a screen reader skips it. */
export function ErrorIcon({ className }: { className: string }) {
  // The shape is the icon "triangle-alert" of Lucide (https://lucide.dev, ISC license), the icon Intraweb shows here.
  return (
    <svg
      className={className}
      data-slot="error-icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3" />
      <path d="M12 9v4" />
      <path d="M12 17h.01" />
    </svg>
  );
}

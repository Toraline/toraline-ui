/*
 * The 3 icons the menu draws itself, so an app gives no icon for them. The
 * shapes are the icons "panel-left-close", "panel-left-open" and
 * "chevron-down" of Lucide (https://lucide.dev, ISC license), the ones the
 * app Intraweb shows. SplitButton draws its arrow the same way.
 * Each one has the shape of an IconComponent: it takes "className" and
 * aria-hidden, and draws with the color of the text.
 */

type IconProps = {
  className?: string;
  "aria-hidden"?: boolean | "true" | "false";
};

const svgProps = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: "2",
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

/** A panel with an arrow that points left: the button that closes the menu. */
export function PanelLeftCloseIcon({ className, "aria-hidden": ariaHidden = "true" }: IconProps) {
  return (
    <svg {...svgProps} className={className} aria-hidden={ariaHidden}>
      <rect width="18" height="18" x="3" y="3" rx="2" />
      <path d="M9 3v18" />
      <path d="m16 15-3-3 3-3" />
    </svg>
  );
}

/** A panel with an arrow that points right: the button that opens the menu. */
export function PanelLeftOpenIcon({ className, "aria-hidden": ariaHidden = "true" }: IconProps) {
  return (
    <svg {...svgProps} className={className} aria-hidden={ariaHidden}>
      <rect width="18" height="18" x="3" y="3" rx="2" />
      <path d="M9 3v18" />
      <path d="m14 9 3 3-3 3" />
    </svg>
  );
}

/** The arrow of an accordion. It is turned upside down while the accordion is open. */
export function ChevronDownIcon({ className, "aria-hidden": ariaHidden = "true" }: IconProps) {
  return (
    <svg {...svgProps} className={className} aria-hidden={ariaHidden}>
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

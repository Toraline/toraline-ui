import type { ComponentProps } from "react";
import { classNames } from "../shared/class-names.js";
import { clampValue, percentOf } from "./progress-value.js";
import type { ProgressTone } from "./progress-value.js";

/*
 * The classes of the progress bar. They are the ones of the ProgressBar of
 * the app Intraweb (components/ui/progress.tsx): a row with the label and the
 * value, and under it a track 8 pixels high with the filled part.
 */
const rootClass = "space-y-1.5";

const headerClass = "flex items-center justify-between gap-3 text-sm";

const labelClass = "text-secondary";

/** The value: the medium weight of the heading font (Intraweb's text style "label"), with digits of the same width. */
const valueTextClass = "font-heading text-sm/5 font-medium text-primary tabular-nums";

/** The track: the empty part of the bar. It cuts the filled part at its round ends. */
const trackClass = "h-2 overflow-hidden rounded-full bg-data-track";

const fillClass = "h-full rounded-full";

/** The color of the filled part in each tone: the colors of charts. */
const fillToneClass: Record<ProgressTone, string> = {
  brand: "bg-data-1",
  success: "bg-data-success",
  warning: "bg-data-warning",
  danger: "bg-data-danger",
};

/*
 * The bar in parts ("segmented"): one part for each unit of "max", 10 pixels
 * high, with the text in one weight and 8 pixels above the bar.
 */
const segmentedRootClass = "space-y-2";
const segmentedHeaderClass = "flex items-center justify-between gap-3 font-body text-sm/5 font-semibold text-primary";
const segmentedTrackClass = "flex h-2.5";
/** The color of the default border: there is no class "bg-*" for it. */
const emptyPartClass = "bg-(--border-default)";
/** Too many parts to tell apart: one line in the same colors. */
const lineTrackClass = classNames("h-2.5 overflow-hidden rounded-full", emptyPartClass);

/** The color of a filled part: the main color, or the color of charts of the tone. */
const partToneClass: Record<ProgressTone, string> = { ...fillToneClass, brand: "bg-primary" };

/** Up to this number of parts, they are 4 pixels apart. */
const maxWideGapParts = 12;
/** Up to this number of parts, they are 2 pixels apart. With more, the bar is one line. */
const maxParts = 30;

export type ProgressBarProps = Omit<ComponentProps<"div">, "children"> & {
  /** How much is done, from 0 to "max". A value outside is shown as 0 or as "max". */
  value: number;
  /** The value that means "all done". When missing: 100. */
  max?: number;
  /** What the bar measures: "Hours of the month". It is shown above the bar, and it is the name a screen reader says. */
  label: string;
  /**
   * The color of the filled part. "brand": a plain measure. "success": good.
   * "warning": needs attention. "danger": bad. When missing: "brand".
   */
  tone?: ProgressTone;
  /**
   * The text of the value, shown on the right and read by a screen reader: "30 of 40 h".
   * When missing: the percentage, "75%", or with "segmented" the two numbers, "4/5".
   */
  valueText?: string;
  /** true hides the label and the value, and shows only the bar. A screen reader still says both. When missing: false. */
  hideLabel?: boolean;
  /**
   * true: the bar has one part for each unit of "max", for example 5 places
   * with 4 taken. With more than 30 units, or when "max" is not a whole
   * number, it is one line. When missing: false.
   */
  segmented?: boolean;
};

/**
 * A progress bar: how much of a whole is done, as a filled part of a line.
 *
 * - Screen reader: the track has role="progressbar", the label as its name,
 *   and the value as number ("aria-valuenow", between 0 and "max") and as
 *   text ("aria-valuetext"). It says, for example, "Hours of the month, 75%".
 * - "segmented": a part is filled when its unit is complete. A value over "max"
 *   fills every part, and the text still shows the real number ("6/5").
 * - It has no behaviour: it cannot get the focus, and it does not move by itself.
 * - "className" is added after the library's classes, on the outermost
 *   element. Every other prop goes to that element, and "ref" points to it.
 */
export function ProgressBar({
  value,
  max = 100,
  label,
  tone = "brand",
  valueText,
  hideLabel = false,
  segmented = false,
  className,
  ...divProps
}: ProgressBarProps) {
  const percent = percentOf(value, max);
  const text = valueText ?? (segmented ? `${value}/${max}` : `${percent}%`);
  const hasParts = segmented && Number.isInteger(max) && max >= 1 && max <= maxParts;
  const trackClassName = hasParts
    ? classNames(segmentedTrackClass, max <= maxWideGapParts ? "gap-1" : "gap-0.5")
    : segmented
      ? lineTrackClass
      : trackClass;

  return (
    <div {...divProps} className={classNames(segmented ? segmentedRootClass : rootClass, className)} data-tone={tone}>
      {hideLabel ? null : (
        <div className={segmented ? segmentedHeaderClass : headerClass} data-slot="header">
          <span className={segmented ? undefined : labelClass} data-slot="label">
            {label}
          </span>
          <span className={segmented ? "tabular-nums" : valueTextClass} data-slot="value">
            {text}
          </span>
        </div>
      )}
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={clampValue(value, max)}
        aria-valuetext={text}
        className={trackClassName}
        data-slot="track"
      >
        {hasParts ? (
          Array.from({ length: max }, (_, index) => {
            const isFilled = index + 1 <= value;
            return (
              <div
                key={index}
                className={classNames("min-w-0 flex-1 rounded-full", isFilled ? partToneClass[tone] : emptyPartClass)}
                data-slot="part"
                data-filled={isFilled}
              />
            );
          })
        ) : (
          <div
            className={classNames(fillClass, segmented ? partToneClass[tone] : fillToneClass[tone])}
            data-slot="fill"
            style={{ width: `${percent}%` }}
          />
        )}
      </div>
    </div>
  );
}

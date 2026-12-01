import type { ComponentProps } from "react";
import { classNames } from "../shared/class-names.js";

/*
 * The classes are the ones of the OfflineBanner of the app Intraweb
 * (components/layout/offline-banner.tsx): a band in the warning colors under
 * the top bar, with the padding of the content (16 pixels, 24 from the
 * breakpoint "md").
 */
const rootClass = "border-b border-warning bg-warning px-4 py-2 text-sm text-warning md:px-6";

const titleClass = "font-medium";

/** The texts of OfflineBanner. An app gives its own in the prop "labels". */
export type OfflineBannerLabels = {
  /** The first sentence, in the medium weight. */
  title: string;
  /** The explanation after the title. */
  description: string;
};

/** The texts in English. */
export const defaultOfflineBannerLabels: OfflineBannerLabels = {
  title: "No connection: read only.",
  description:
    "The data is from the last time each screen was opened; nothing can be saved until the internet is back.",
};

export type OfflineBannerProps = Omit<ComponentProps<"div">, "children"> & {
  /** true when the device has no connection: the band is shown. false: nothing is rendered. */
  offline: boolean;
  /** The texts. When missing, or for each missing text: the English default. */
  labels?: Partial<OfflineBannerLabels>;
};

/**
 * The band that says the device has no connection, under the top bar of a
 * page. The app gives "offline": Intraweb reads it from the online manager of
 * React Query, which listens to the events "online" and "offline" of the
 * browser, so the band and the queries agree.
 *
 * - With "offline" false, nothing is rendered.
 * - It is a <div role="status">: a screen reader reads it when it appears,
 *   without taking the focus.
 * - "className" is added after the library's classes. Every other prop goes
 *   to the <div>, and "ref" points to it.
 */
export function OfflineBanner({ offline, labels: givenLabels, className, ...divProps }: OfflineBannerProps) {
  const labels = { ...defaultOfflineBannerLabels, ...givenLabels };

  if (!offline) {
    return null;
  }

  return (
    <div role="status" {...divProps} className={classNames(rootClass, className)}>
      <strong className={titleClass} data-slot="title">
        {labels.title}
      </strong>{" "}
      {labels.description}
    </div>
  );
}

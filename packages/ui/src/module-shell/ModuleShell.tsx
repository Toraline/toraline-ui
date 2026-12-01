import type { ComponentProps, ReactNode } from "react";
import { classNames } from "../shared/class-names.js";
import { isNavPathActive } from "../sidebar/sidebar-options.js";

/*
 * The classes are the ones of the ModuleShell of the app Intraweb
 * (components/layout/module-shell.tsx): the header of a module with the name
 * of the module above the title of the current app, and the actions at the
 * right from the breakpoint "md" (under it, below the title and as wide as
 * the page).
 */
const rootClass = "flex flex-col gap-6";

/** The box shown in the place of the module when the person may see none of its apps. */
const noAccessClass = "rounded-xl bg-surface p-6 text-sm text-body shadow-card";

const headerClass = "flex flex-col gap-4 md:flex-row md:items-end md:justify-between";

const titlesClass = "space-y-1";

/**
 * The name of the module: the values of Intraweb's text style "caption-overline".
 * Intraweb writes it in "text-tertiary", which has a contrast of 4.47 on the
 * background of the page in the light theme; "text-secondary" has 4.5 or more.
 */
const moduleClass = "font-heading text-xs/4 font-medium tracking-[0.05em] text-secondary uppercase";

/** The title: the values of Intraweb's text style "heading-page". */
const titleClass = "font-heading text-2xl/8 font-semibold text-primary";

const descriptionClass = "text-secondary";

/** The actions: one under the other and as wide as the page on a small screen, side by side from "md". */
const actionsClass = "flex flex-col gap-2 md:flex-row md:items-center [&>*]:w-full md:[&>*]:w-auto";

/** An app of a module: one page of the app, with the text shown under the title while it is the current one. */
export type ModuleApp = {
  /** The address of the app. The app is the current one when the current path is it or is under it. */
  href: string;
  /** The name of the app: the title of the page while it is the current one. */
  label: string;
  /** One sentence shown under the title while the app is the current one. */
  description?: string;
};

/** The texts of ModuleShell. An app gives its own in the prop "labels". */
export type ModuleShellLabels = {
  /** The message shown when "apps" is empty: the person may see no app of the module. */
  noAccess: (moduleLabel: string) => string;
};

/** The texts in English. */
export const defaultModuleShellLabels: ModuleShellLabels = {
  noAccess: (moduleLabel) =>
    `You do not have access to ${moduleLabel}. Talk to the management if you think it is a mistake.`,
};

export type ModuleShellProps = ComponentProps<"div"> & {
  /** The name of the module, in small capital letters above the title. */
  moduleLabel: string;
  /**
   * The apps of the module that the person may see. The app decides which
   * ones: Intraweb filters its apps by the permissions of the user. Empty:
   * the message "labels.noAccess" is shown in the place of the module.
   */
  apps: readonly ModuleApp[];
  /** The path of the page the person is on. The first app whose address is it, or is above it, is the current one. */
  currentPath: string;
  /** The main action of the page, at the right of the title (on a small screen, below it and as wide as the page). */
  actions?: ReactNode;
  /** The texts. When missing, or for each missing text: the English default. */
  labels?: Partial<ModuleShellLabels>;
  /** The content of the page, under the header. */
  children?: ReactNode;
};

/**
 * The header of a module of an app: the name of the module, the title of
 * the current app (the name of the module when no app is current), its
 * description, and the main action of the page. The apps themselves are in
 * the side menu, not here.
 *
 * - The title is an <h1>.
 * - With no app in "apps", a box with "labels.noAccess" is rendered in the
 *   place of the header and the content.
 * - "className" is added after the library's classes. Every other prop goes
 *   to the outermost <div>, and "ref" points to it.
 */
export function ModuleShell({
  moduleLabel,
  apps,
  currentPath,
  actions,
  labels: givenLabels,
  className,
  children,
  ...divProps
}: ModuleShellProps) {
  const labels = { ...defaultModuleShellLabels, ...givenLabels };
  const activeApp = apps.find((app) => isNavPathActive(currentPath, app.href));

  if (apps.length === 0) {
    return (
      <div {...divProps} className={classNames(noAccessClass, className)} data-slot="no-access">
        {labels.noAccess(moduleLabel)}
      </div>
    );
  }

  return (
    <div {...divProps} className={classNames(rootClass, className)}>
      <header className={headerClass} data-slot="header">
        <div className={titlesClass} data-slot="titles">
          <p className={moduleClass} data-slot="module">
            {moduleLabel}
          </p>
          <h1 className={titleClass} data-slot="title">
            {activeApp?.label ?? moduleLabel}
          </h1>
          {activeApp?.description ? (
            <p className={descriptionClass} data-slot="description">
              {activeApp.description}
            </p>
          ) : null}
        </div>
        {actions ? (
          <div className={actionsClass} data-slot="actions">
            {actions}
          </div>
        ) : null}
      </header>
      {children}
    </div>
  );
}

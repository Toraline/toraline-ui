import type { ComponentProps } from "react";
import ReactMarkdown from "react-markdown";
import type { Components, ExtraProps } from "react-markdown";
import remarkGfm from "remark-gfm";
import { classNames } from "../shared/class-names.js";

/*
 * The classes are the ones of the Markdown of the app Intraweb
 * (components/ui/markdown.tsx): small text with a relaxed line height, 12
 * pixels between the blocks, and each heading of the content two levels
 * lower than its mark says ("# Title" is an <h3>), so that a heading written
 * by a person never competes with the title of the page.
 */

/** The box around the rendered text. */
const rootClass = "space-y-3 text-sm leading-relaxed text-body";

/** "# Title" is an <h3>: 16 pixels in the medium weight of the heading font, the values of Intraweb's text style "heading-card". */
const heading1Class = "font-heading text-base/6 font-medium text-primary";

/** "## Title" is an <h4>: 14 pixels in the medium weight of the heading font, the values of Intraweb's text style "label". */
const heading2Class = "font-heading text-sm/5 font-medium text-primary";

/** "### Title" is an <h5>: the text, in the medium weight. */
const heading3Class = "font-medium text-primary";

const bulletListClass = "list-disc space-y-1 pl-5";

const numberedListClass = "list-decimal space-y-1 pl-5";

/** A link: in the brand color, underlined. It opens in a new tab. */
const linkClass = "text-brand underline underline-offset-2";

/** The element around a table. A table wider than the box scrolls sideways inside it. */
const tableScrollClass = "overflow-x-auto";

const tableClass = "w-full border-collapse text-left";

const headerCellClass = "border-b border-default px-2 py-1";

const cellClass = "border-b border-subtle px-2 py-1";

/** The GitHub flavour of Markdown: tables, task lists, strikethrough and bare links. */
const remarkPlugins = [remarkGfm];

/**
 * The props react-markdown gives to a component, without "node". "node" is
 * the parsed element, not an HTML attribute, so it must not reach the element.
 */
function elementProps<Props extends ExtraProps>({ node, ...props }: Props): Omit<Props, "node"> {
  void node;
  return props;
}

/** The elements that have classes of their own. Every other element is the plain element of react-markdown. */
const components: Components = {
  h1: (props) => <h3 {...elementProps(props)} className={heading1Class} data-slot="heading" />,
  h2: (props) => <h4 {...elementProps(props)} className={heading2Class} data-slot="heading" />,
  h3: (props) => <h5 {...elementProps(props)} className={heading3Class} data-slot="heading" />,
  ul: (props) => <ul {...elementProps(props)} className={bulletListClass} data-slot="list" />,
  ol: (props) => <ol {...elementProps(props)} className={numberedListClass} data-slot="list" />,
  a: (props) => (
    <a
      {...elementProps(props)}
      target="_blank"
      rel="noopener noreferrer"
      className={linkClass}
      data-slot="link"
    />
  ),
  table: (props) => (
    <div className={tableScrollClass} data-slot="table-scroll">
      <table {...elementProps(props)} className={tableClass} data-slot="table" />
    </div>
  ),
  th: (props) => <th {...elementProps(props)} className={headerCellClass} data-slot="header-cell" />,
  td: (props) => <td {...elementProps(props)} className={cellClass} data-slot="cell" />,
};

export type MarkdownProps = Omit<ComponentProps<"div">, "children"> & {
  /** The text in Markdown. HTML inside it is shown as text, not interpreted. */
  content: string;
};

/**
 * Text written in Markdown, rendered: headings, paragraphs, lists, links,
 * bold and italic text, and tables.
 *
 * - It renders nothing when the text is empty or has only spaces and line breaks.
 * - Safe by default: HTML inside the text is escaped and shown as text, and a
 *   link with an unsafe address (javascript:) has no address.
 * - A heading of the text is two levels lower than its mark: "# Title" is an
 *   <h3>, "## Title" an <h4>, "### Title" an <h5>. A link opens in a new tab.
 * - "className" is added after the library's classes, and every other prop
 *   and "ref" go to the outermost <div>.
 */
export function Markdown({ content, className, ...divProps }: MarkdownProps) {
  const trimmed = content.trim();
  if (trimmed === "") {
    return null;
  }

  return (
    <div {...divProps} className={classNames(rootClass, className)}>
      <ReactMarkdown remarkPlugins={remarkPlugins} components={components}>
        {trimmed}
      </ReactMarkdown>
    </div>
  );
}

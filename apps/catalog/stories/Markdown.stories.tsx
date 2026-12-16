import type { Meta, StoryObj } from "@storybook/react-vite";
import { Markdown } from "@toraline.tech/ui";

const recipe = [
  "# Cheese bread",
  "",
  "A recipe of the house, written by the cook in Markdown.",
  "",
  "## Ingredients",
  "",
  "- 500 g of **cassava starch**",
  "- 250 ml of milk",
  "- 2 eggs",
  "",
  "## Steps",
  "",
  "1. Boil the milk with the oil.",
  "2. Mix it into the starch, *slowly*.",
  "3. Bake for 25 minutes.",
  "",
  "### Notes",
  "",
  "The full recipe is on [the site of the bakery](https://example.com/cheese-bread).",
].join("\n");

/**
 * Text written in Markdown, rendered: headings, paragraphs, lists, links,
 * bold and italic text, and tables. The text is small with a relaxed line
 * height, and each heading is two levels lower than its mark, so that a
 * heading written by a person never competes with the title of the page.
 */
const meta = {
  title: "Components/Markdown",
  component: Markdown,
  args: {
    content: recipe,
  },
  decorators: [
    (Story) => (
      <div className="max-w-xl">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Markdown>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A recipe with headings, lists, bold and italic text, and a link. */
export const Default: Story = {};

/** The three heading marks: "#" is an <h3>, "##" an <h4>, "###" an <h5>. */
export const Headings: Story = {
  args: {
    content: ["# A heading of level 1", "", "## A heading of level 2", "", "### A heading of level 3"].join(
      "\n",
    ),
  },
};

/** A bullet list and a numbered list. */
export const Lists: Story = {
  args: {
    content: ["- Flour", "- Water", "- Salt", "", "1. Mix", "2. Rest", "3. Bake"].join("\n"),
  },
};

/** A link opens in a new tab, in the brand color, underlined. A bare address is a link too (GitHub flavour). */
export const Links: Story = {
  args: {
    content: "Read [the guide](https://example.com/guide), or go to https://example.com directly.",
  },
};

/** A table (GitHub flavour). A table wider than the box scrolls sideways. */
export const Table: Story = {
  args: {
    content: [
      "| Item | Quantity | Price |",
      "|---|---|---|",
      "| Cheese bread | 12 | 36.00 |",
      "| Coffee | 2 | 14.00 |",
    ].join("\n"),
  },
};

/** HTML inside the text is shown as text, not interpreted: the text is safe to render as a person wrote it. */
export const HtmlIsShownAsText: Story = {
  args: {
    content: 'Hello <b>world</b>. <script>alert("x")</script>',
  },
};

/** Empty: a text with nothing but spaces renders nothing. The dashed frame is the story's, to show that the box is empty. */
export const Empty: Story = {
  args: { content: "  \n\n" },
  render: (args) => (
    <div className="rounded-md border border-dashed border-default p-4">
      <Markdown {...args} />
    </div>
  ),
};

/** The prop "className": the app's "text-base" replaces the library's "text-sm". */
export const WithClassName: Story = {
  args: { className: "text-base" },
};

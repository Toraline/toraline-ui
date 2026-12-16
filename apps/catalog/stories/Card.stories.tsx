import type { Meta, StoryObj } from "@storybook/react-vite";
import { Card, cardElements, cardVariants } from "@toraline.tech/ui";

/** The content of one card in the stories: a title and one line of text. */
function Content({ title, text }: { title: string; text: string }) {
  return (
    <>
      <h3 className="font-heading text-base/6 font-medium text-primary">{title}</h3>
      <p className="mt-1 text-sm/5 text-body">{text}</p>
    </>
  );
}

const talks = [
  { title: "Design tokens in practice", text: "How one set of tokens gives two themes to every app." },
  { title: "Accessible forms", text: "Labels, hints and error messages that a screen reader reads." },
  { title: "A component library in a monorepo", text: "One package for the tokens and one for the components." },
];

const tasks = [
  { title: "Buy the flowers", text: "Before Friday." },
  { title: "Call the client", text: "About the contract of March." },
  { title: "Write the report", text: "The numbers of the month." },
];

/**
 * A card: the plain box around one item, with no header and no parts of its
 * own. "subtle" (the default) has the color of the page, a pale border and no
 * shadow, for one item of a list. "strong" has its own surface, a border and a
 * shadow, for a grid of many cards. "as" chooses the element: a div, an
 * article, a section or an li. For a card with a title and actions, see Panel.
 */
const meta = {
  title: "Components/Card",
  component: Card,
  args: {
    children: (
      <Content
        title="Design tokens in practice"
        text="How one set of tokens gives two themes to every app."
      />
    ),
  },
  argTypes: {
    as: { control: "inline-radio", options: cardElements },
    variant: { control: "inline-radio", options: cardVariants },
    // Elements cannot be edited in the panel "Controls".
    children: { control: false },
    ref: { control: false },
  },
  decorators: [
    (Story) => (
      <div className="max-w-md">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Card>;

export default meta;

type Story = StoryObj<typeof meta>;

/** No element and no variant named: a <div> with the subtle look. */
export const Default: Story = {};

/** The variant "subtle": the color of the page, a pale border and no shadow. */
export const Subtle: Story = {
  args: { variant: "subtle" },
};

/** The variant "strong": its own surface, a border and the shadow of a card. */
export const Strong: Story = {
  args: { variant: "strong" },
};

/** Both variants side by side, on the background of the page. */
export const Variants: Story = {
  render: (args) => (
    <div className="grid gap-4 sm:grid-cols-2">
      {cardVariants.map((variant) => (
        <Card key={variant} {...args} variant={variant}>
          <Content title={variant} text={`The variant "${variant}".`} />
        </Card>
      ))}
    </div>
  ),
};

/** as="div": the default element, for a box with no meaning of its own. */
export const AsDiv: Story = {
  args: { as: "div" },
};

/** as="article": an item that stands alone, for example a talk or a project. */
export const AsArticle: Story = {
  args: { as: "article", variant: "strong" },
};

/** as="section": a part of a page. "aria-label" gives the part a name a screen reader reads. */
export const AsSection: Story = {
  args: { as: "section", "aria-label": "Design tokens in practice" },
};

/** as="li": one item of a list. The card is inside a <ul>. */
export const AsListItem: Story = {
  args: { as: "li" },
  render: (args) => (
    <ul className="m-0 list-none p-0">
      <Card {...args} />
    </ul>
  ),
};

/** A grid of strong cards, as on a page of talks: each card is an <article>. */
export const Grid: Story = {
  args: { as: "article", variant: "strong" },
  render: (args) => (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {talks.map((talk) => (
        <Card key={talk.title} {...args}>
          <Content title={talk.title} text={talk.text} />
        </Card>
      ))}
    </div>
  ),
  decorators: [
    (Story) => (
      <div className="max-w-3xl">
        <Story />
      </div>
    ),
  ],
};

/** A list of subtle cards, as in a list of tasks: a <ul> with one <li> card for each task. */
export const List: Story = {
  args: { as: "li" },
  render: (args) => (
    <ul aria-label="Tasks" className="m-0 flex list-none flex-col gap-3 p-0">
      {tasks.map((task) => (
        <Card key={task.title} {...args}>
          <Content title={task.title} text={task.text} />
        </Card>
      ))}
    </ul>
  ),
};

/** A class of the app for the layout of the content: "flex flex-col gap-3", the usage of the app life-planner. */
export const WithLayoutClasses: Story = {
  args: { as: "li", className: "flex flex-col gap-3" },
  render: (args) => (
    <ul className="m-0 list-none p-0">
      <Card {...args}>
        <h3 className="font-heading text-base/6 font-medium text-primary">Buy the flowers</h3>
        <p className="text-sm/5 text-body">Before Friday.</p>
        {/* "text-secondary", not "text-tertiary": on the background of the page the contrast of "text-tertiary" is 4.47 in the light theme. */}
        <p className="text-xs/4 text-secondary">Added on 01/12/2026</p>
      </Card>
    </ul>
  ),
};

/** A class of the app that replaces a class of the library: "p-6" replaces the padding of 16 pixels. */
export const WithLargerPadding: Story = {
  args: { variant: "strong", className: "p-6" },
};

/** A subtle card inside a strong card: the inner card shows the color of the page. */
export const Nested: Story = {
  args: { variant: "strong" },
  render: (args) => (
    <Card {...args}>
      <Content title="Contract" text="Monthly contract, signed in March." />
      <Card className="mt-4">
        <Content title="Payments" text="March, April and May are paid." />
      </Card>
    </Card>
  ),
};

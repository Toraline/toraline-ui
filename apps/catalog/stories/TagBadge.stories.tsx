import type { Meta, StoryObj } from "@storybook/react-vite";
import { TagBadge } from "@toraline.tech/ui";
import { Row } from "./shared/Row";

/**
 * One tag: a dot in the color of the tag, and its name. The app chooses the
 * color, in the form "#RRGGBB"; the library draws it only on the dot. The text
 * and the background are token classes, so the name can be read in both
 * themes whatever the color is. The name is always shown: the color alone
 * never tells tags apart.
 */
const meta = {
  title: "Components/TagBadge",
  component: TagBadge,
  args: {
    name: "Home",
    color: "#2563EB",
  },
  argTypes: {
    color: { control: "color" },
  },
} satisfies Meta<typeof TagBadge>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A tag with a blue dot. */
export const Default: Story = {};

/** Several tags next to each other, as in a row of a list, each with its own color. */
export const SeveralColors: Story = {
  render: (args) => (
    <Row>
      <TagBadge {...args} name="Home" color="#2563EB" />
      <TagBadge {...args} name="Work" color="#16A34A" />
      <TagBadge {...args} name="Urgent" color="#DC2626" />
      <TagBadge {...args} name="Family" color="#9333EA" />
      <TagBadge {...args} name="Money" color="#CA8A04" />
    </Row>
  ),
};

/**
 * A very light and a very dark color. The border of the dot keeps the dot
 * visible on both backgrounds; the text never takes the color of the tag.
 */
export const LightAndDarkColors: Story = {
  render: (args) => (
    <Row>
      <TagBadge {...args} name="White" color="#FFFFFF" />
      <TagBadge {...args} name="Light grey" color="#F1F5F9" />
      <TagBadge {...args} name="Dark grey" color="#1E293B" />
      <TagBadge {...args} name="Black" color="#000000" />
    </Row>
  ),
};

/** A long name is cut with "..." when the place is too narrow. The dot keeps its size. */
export const LongName: Story = {
  args: { name: "A tag with a very long name that does not fit" },
  decorators: [(Story) => <div className="w-48">{Story()}</div>],
};

/**
 * A color that is not in the form "#RRGGBB" (here "red", "#FFF" and an empty
 * text) is not used: the dot is grey, the color of the neutral dot of StatusBadge.
 */
export const InvalidColor: Story = {
  render: (args) => (
    <Row>
      <TagBadge {...args} name="Name of a color" color="red" />
      <TagBadge {...args} name="Short form" color="#FFF" />
      <TagBadge {...args} name="No color" color="" />
    </Row>
  ),
};

/** On a card (the background "surface"), where a tag is in a table or a list. */
export const OnACard: Story = {
  render: (args) => (
    <div className="rounded-xl border border-default bg-surface p-4">
      <Row>
        <TagBadge {...args} name="Home" color="#2563EB" />
        <TagBadge {...args} name="Work" color="#16A34A" />
        <TagBadge {...args} name="No color" color="" />
      </Row>
    </div>
  ),
};

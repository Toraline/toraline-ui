import type { Meta, StoryObj } from "@storybook/react-vite";
import { Avatar, avatarSizes } from "@toraline.tech/ui";
import { Row } from "./shared/Row";
import { optionList } from "./shared/option-list";

/** A picture drawn by the catalog itself, so the story needs no network. */
const picture =
  "data:image/svg+xml," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><rect width="96" height="96" fill="#5b8def"/><circle cx="48" cy="38" r="18" fill="#fde68a"/><ellipse cx="48" cy="86" rx="30" ry="22" fill="#fde68a"/></svg>',
  );

/**
 * The picture of a person, or the initials of their name, in a circle. It is
 * decoration (aria-hidden), so the element around it gives the name: the
 * button of UserMenu, or a heading next to it. The sizes are 32, 40 and 96
 * pixels, as in the app Intraweb.
 */
const meta = {
  title: "Components/Avatar",
  component: Avatar,
  args: {
    name: "Ana Souza",
  },
  argTypes: {
    size: optionList(avatarSizes, "inline-radio"),
  },
} satisfies Meta<typeof Avatar>;

export default meta;

type Story = StoryObj<typeof meta>;

/** No picture: the initials of the first and the last word of the name. */
export const Initials: Story = {};

/** The prop "src": the picture fills the circle. */
export const Picture: Story = {
  args: { src: picture },
};

/** The 3 sizes with the initials: 32, 40 and 96 pixels. */
export const Sizes: Story = {
  render: (args) => (
    <Row>
      {avatarSizes.map((size) => (
        <Avatar key={size} {...args} size={size} />
      ))}
    </Row>
  ),
};

/** The 3 sizes with a picture. */
export const SizesWithPicture: Story = {
  args: { src: picture },
  render: Sizes.render,
};

/** A name with one word: its first 2 letters. */
export const OneWordName: Story = {
  args: { name: "Ana" },
};

/** An empty "src" shows the initials, as a missing one. */
export const EmptySrc: Story = {
  args: { src: "" },
};

/** An app that shows the avatar alone makes it visible to a screen reader: aria-hidden={false}, role="img" and aria-label. */
export const VisibleToScreenReader: Story = {
  args: { "aria-hidden": false, role: "img", "aria-label": "Ana Souza" },
};

/** The prop "className": a class of the app replaces the class of the library for the same CSS property. Here the circle is a square with a small corner. */
export const WithClassName: Story = {
  args: { className: "rounded-md" },
};

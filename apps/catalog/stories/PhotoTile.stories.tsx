import type { ComponentProps } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import { AddPhotoTile, IconButton, ItemTag, PhotoTile } from "@toraline.tech/ui";

/** A picture made here, so the story needs no file: a background and a circle, with another color for each number. */
function pictureOf(number: number) {
  const hue = (number * 47) % 360;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 105 126"><rect width="105" height="126" fill="hsl(${hue} 35% 72%)"/><circle cx="52" cy="66" r="30" fill="hsl(${hue} 45% 35%)"/></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

/** The icon "ellipsis-vertical" of Lucide (https://lucide.dev, ISC license). */
function MoreIcon(props: ComponentProps<"svg">) {
  return (
    <svg {...props} viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="5" r="1" />
      <circle cx="12" cy="12" r="1" />
      <circle cx="12" cy="19" r="1" />
    </svg>
  );
}

/** The icon "camera" of Lucide (https://lucide.dev, ISC license). */
function CameraIcon(props: ComponentProps<"svg">) {
  return (
    <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
      <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" />
      <circle cx="12" cy="13" r="3" />
    </svg>
  );
}

/** A round button on the photo, 36 pixels. */
function MoreButton({ photo }: { photo: number }) {
  return (
    <IconButton
      icon={MoreIcon}
      variant="secondary"
      aria-label={`Actions of photo ${photo}`}
      className="size-9 rounded-full border-transparent"
    />
  );
}

/**
 * One photo in a grid, with a place for a label and a place for buttons. The
 * photo can be a link, a button, or only a picture.
 */
const meta = {
  title: "Components/PhotoTile",
  component: PhotoTile,
  args: { src: pictureOf(1), alt: "Photo 1" },
  render: (args) => (
    <div className="w-26">
      <PhotoTile {...args} />
    </div>
  ),
} satisfies Meta<typeof PhotoTile>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** The photos of an item: the main one has a label, each one has its button, and the last tile adds a photo. */
export const PhotosOfAnItem: Story = {
  render: () => (
    <ul className="m-0 grid max-w-86 list-none grid-cols-3 gap-3 p-0">
      <li>
        <PhotoTile src={pictureOf(1)} alt="Photo 1" tag={<ItemTag>Main</ItemTag>} actions={<MoreButton photo={1} />} />
      </li>
      <li>
        <PhotoTile src={pictureOf(2)} alt="Photo 2" actions={<MoreButton photo={2} />} />
      </li>
      <li>
        <AddPhotoTile label="Add a photo" icon={CameraIcon} onAddPhotos={() => {}} />
      </li>
    </ul>
  ),
};

/** Each state, in the two sizes. In the small size only a screen reader reads the text of the state. */
export const States: Story = {
  render: () => (
    <div className="grid max-w-86 gap-4">
      {(["md", "sm"] as const).map((size) => (
        <div key={size} className="grid grid-cols-3 gap-3">
          <PhotoTile size={size} src={pictureOf(3)} alt="Photo 3" status="sending" statusText="Sending" />
          <PhotoTile size={size} src={pictureOf(4)} alt="Photo 4" status="failed" statusText="Not sent" />
          <PhotoTile size={size} alt="No photo" emptyIcon={CameraIcon} />
        </div>
      ))}
    </div>
  ),
};

/** A photo that failed, with everything a tile can have at the same time. */
export const FailedWithLabelAndAction: Story = {
  args: {
    tag: <ItemTag>Main</ItemTag>,
    actions: <MoreButton photo={1} />,
    status: "failed",
    statusText: "Not sent",
  },
};

/** 64 by 72 pixels, for example next to the name of the photo in a sheet. */
export const Small: Story = { args: { size: "sm" } };

/** The photo is a link, for example to a page with the photo large. */
export const AsALink: Story = { args: { href: "#photo-1", actions: <MoreButton photo={1} /> } };

/** The photo is a button. Tab goes to the photo and then to its action. */
export const AsAButton: Story = {
  args: { onClick: fn(), actions: <MoreButton photo={1} /> },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.tab();
    await expect(canvas.getByRole("button", { name: "Photo 1" })).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(args.onClick).toHaveBeenCalledOnce();
    await userEvent.tab();
    await expect(canvas.getByRole("button", { name: "Actions of photo 1" })).toHaveFocus();
  },
};

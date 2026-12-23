import { useState } from "react";
import type { ComponentProps } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import { AddPhotoTile } from "@toraline.tech/ui";

/** The icon "camera" of Lucide (https://lucide.dev, ISC license). */
function CameraIcon(props: ComponentProps<"svg">) {
  return (
    <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
      <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" />
      <circle cx="12" cy="13" r="3" />
    </svg>
  );
}

/**
 * The tile that adds a photo, with the size of PhotoTile. A press opens the
 * camera or the files of the device, and the app gets the files.
 */
const meta = {
  title: "Components/AddPhotoTile",
  component: AddPhotoTile,
  args: { label: "Add a photo", icon: CameraIcon, onAddPhotos: fn() },
  render: (args) => (
    <div className="w-26">
      <AddPhotoTile {...args} />
    </div>
  ),
} satisfies Meta<typeof AddPhotoTile>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** The app works on the files: a turning circle, and a press does nothing. */
export const Loading: Story = { args: { loading: true, label: "Sending" } };

/** For example when the item has all its photos. */
export const Disabled: Story = { args: { disabled: true } };

/** A long text goes to the next line. */
export const LongText: Story = { args: { label: "Add photos of the product" } };

/** With "multiple" the person chooses more than one photo at a time. The story chooses 2 files. */
export const MoreThanOnePhoto: Story = {
  args: { multiple: true, label: "Add photos" },
  render: function MoreThanOnePhoto(args) {
    const [names, setNames] = useState<string[]>([]);
    return (
      <div className="grid w-26 gap-2">
        <AddPhotoTile {...args} onAddPhotos={(files) => setNames(files.map((file) => file.name))} />
        <p className="m-0 text-sm text-secondary">{names.join(", ") || "No files yet"}</p>
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const files = ["leaf.png", "plant.png"].map((name) => new File([name], name, { type: "image/png" }));
    await userEvent.upload(canvas.getByLabelText("Add photos"), files);
    await expect(canvas.getByText("leaf.png, plant.png")).toBeVisible();
  },
};

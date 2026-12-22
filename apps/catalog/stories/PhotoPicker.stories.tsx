import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { PhotoPicker } from "@toraline.tech/ui";
import type { PhotoPickerProps } from "@toraline.tech/ui";

/** A picture made here, so the story needs no file: a background and a circle, with another color for each number. */
function pictureOf(number: number) {
  const hue = (number * 47) % 360;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 68"><rect width="60" height="68" fill="hsl(${hue} 35% 72%)"/><circle cx="30" cy="36" r="16" fill="hsl(${hue} 45% 35%)"/></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

function photosOf(count: number) {
  return Array.from({ length: count }, (_, index) => ({
    id: `photo-${index + 1}`,
    src: pictureOf(index + 1),
    label: `Photo ${index + 1}`,
  }));
}

/** The app keeps the chosen photo. */
function PickerWithState({ selectedId: firstId, ...props }: PhotoPickerProps) {
  const [selectedId, setSelectedId] = useState(firstId);
  return <PhotoPicker {...props} selectedId={selectedId} onSelect={setSelectedId} />;
}

/**
 * A list of small photos. The person chooses one, and the app shows it large.
 * Each photo is a radio button: Tab goes to the chosen one, and the arrow keys
 * choose the next or the previous one.
 */
const meta = {
  title: "Components/PhotoPicker",
  component: PhotoPicker,
  args: {
    "aria-label": "Photos of the plant",
    photos: photosOf(4),
    selectedId: "photo-1",
    onSelect: () => {},
  },
  render: (args) => <PickerWithState {...args} />,
} satisfies Meta<typeof PhotoPicker>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A row: 60 by 68 pixels for each photo. */
export const Row: Story = {};

/** A column: 88 by 104 pixels for each photo, with a border only around the chosen one. */
export const Column: Story = {
  args: { orientation: "column", photos: photosOf(3) },
};

/** A row on a narrow screen, and a column from 768 pixels. */
export const Responsive: Story = {
  args: { orientation: "responsive", photos: photosOf(3) },
};

/** 20 photos, with the photo 15 chosen: the list scrolls to it, and the page does not scroll sideways. */
export const ManyPhotos: Story = {
  args: { photos: photosOf(20), selectedId: "photo-15" },
  render: (args) => (
    <div className="max-w-72">
      <PickerWithState {...args} />
    </div>
  ),
};

/** 20 photos in a column. The app gives the height of the list, here with the class "max-h-96". */
export const ManyPhotosInAColumn: Story = {
  args: { orientation: "column", photos: photosOf(20), selectedId: "photo-15", className: "max-h-96 w-fit" },
};

/** The app shows the chosen photo large, next to the list. */
export const WithTheMainPhoto: Story = {
  render: function WithTheMainPhoto(args) {
    const [selectedId, setSelectedId] = useState("photo-2");
    const chosenPhoto = args.photos.find((photo) => photo.id === selectedId);
    return (
      <div className="grid w-64 gap-3">
        <img src={chosenPhoto?.src} alt={chosenPhoto?.label} className="h-72 w-full rounded-xl object-cover" />
        <PhotoPicker {...args} selectedId={selectedId} onSelect={setSelectedId} />
      </div>
    );
  },
};

/** The keyboard: the story goes to the chosen photo with Tab and chooses the next one with the arrow key. */
export const ChangedWithTheKeyboard: Story = {
  play: async ({ canvasElement }) => {
    await userEvent.tab();
    await userEvent.keyboard("{ArrowRight}");
    await expect(within(canvasElement).getByRole("radio", { name: "Photo 2" })).toBeChecked();
  },
};

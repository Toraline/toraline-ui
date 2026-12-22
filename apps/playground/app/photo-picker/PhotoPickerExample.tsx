"use client";

import { useState } from "react";
import { PhotoPicker } from "@toraline.tech/ui";

/** Pictures made here, so the page needs no file: a circle on a background, with another color for each number. */
const photos = Array.from({ length: 20 }, (_, index) => {
  const hue = ((index + 1) * 47) % 360;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 68"><rect width="60" height="68" fill="hsl(${hue} 35% 72%)"/><circle cx="30" cy="36" r="16" fill="hsl(${hue} 45% 35%)"/></svg>`;
  return {
    id: String(index + 1),
    src: `data:image/svg+xml,${encodeURIComponent(svg)}`,
    label: `Photo ${index + 1}`,
  };
});

export function PhotoPickerExample() {
  const [selectedId, setSelectedId] = useState("15");
  const chosenPhoto = photos.find((photo) => photo.id === selectedId);
  return (
    <div className="mt-8 flex flex-col-reverse gap-4 md:flex-row">
      <PhotoPicker
        aria-label="Photos of the item"
        photos={photos}
        selectedId={selectedId}
        onSelect={setSelectedId}
        orientation="responsive"
        className="md:max-h-120 md:shrink-0"
      />
      <img src={chosenPhoto?.src} alt={chosenPhoto?.label} className="h-120 w-full min-w-0 rounded-2xl object-cover" />
    </div>
  );
}

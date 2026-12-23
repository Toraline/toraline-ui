"use client";

import { useState } from "react";
import type { ComponentProps } from "react";
import { AddPhotoTile, IconButton, ItemTag, PhotoTile } from "@toraline.tech/ui";

const MAX_PHOTOS = 6;

type Photo = { id: string; src: string };

/** The icon "x" of Lucide (https://lucide.dev, ISC license). */
function RemoveIcon(props: ComponentProps<"svg">) {
  return (
    <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <path d="M18 6 6 18M6 6l12 12" />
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

export function PhotoTileExample() {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [mainId, setMainId] = useState<string>();

  function addPhotos(files: File[]) {
    const added = files.map((file) => ({ id: crypto.randomUUID(), src: URL.createObjectURL(file) }));
    setPhotos((current) => [...current, ...added].slice(0, MAX_PHOTOS));
  }

  return (
    <ul className="mt-8 grid max-w-86 list-none grid-cols-3 gap-3 p-0">
      {photos.map((photo, index) => (
        <li key={photo.id}>
          <PhotoTile
            src={photo.src}
            alt={`Use photo ${index + 1} as the main photo`}
            onClick={() => setMainId(photo.id)}
            tag={photo.id === (mainId ?? photos[0]?.id) ? <ItemTag>Main</ItemTag> : null}
            actions={
              <IconButton
                icon={RemoveIcon}
                variant="secondary"
                aria-label={`Remove photo ${index + 1}`}
                className="size-9 rounded-full border-transparent"
                onClick={() => setPhotos((current) => current.filter(({ id }) => id !== photo.id))}
              />
            }
          />
        </li>
      ))}
      <li>
        <AddPhotoTile
          label="Add photos"
          icon={CameraIcon}
          multiple
          disabled={photos.length >= MAX_PHOTOS}
          onAddPhotos={addPhotos}
        />
      </li>
    </ul>
  );
}

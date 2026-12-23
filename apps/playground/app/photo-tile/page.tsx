import Link from "next/link";
import { ThemeToggle } from "@toraline.tech/ui/theme";
import { PhotoTileExample } from "./PhotoTileExample";

/**
 * The route /photo-tile: the components PhotoTile and AddPhotoTile (OPS-73).
 * Add photos of this device, choose the main one and remove one. Nothing is
 * sent: the photos stay in the page.
 */
export default function PhotoTilePage() {
  return (
    <main className="mx-auto max-w-3xl p-8">
      <p>
        <Link className="text-brand underline" href="/">
          Back to the first page
        </Link>
      </p>
      <div className="mt-4 flex items-center justify-between">
        <h1 className="font-heading text-2xl font-semibold">PhotoTile</h1>
        <ThemeToggle />
      </div>
      <PhotoTileExample />
    </main>
  );
}

import Link from "next/link";
import { ThemeToggle } from "@toraline.tech/ui/theme";
import { PhotoPickerExample } from "./PhotoPickerExample";

/**
 * The route /photo-picker: the component PhotoPicker (OPS-79) next to a main
 * photo, with 20 photos. Make the window narrower than 768 pixels: the column
 * becomes a row.
 */
export default function PhotoPickerPage() {
  return (
    <main className="mx-auto max-w-3xl p-8">
      <p>
        <Link className="text-brand underline" href="/">
          Back to the first page
        </Link>
      </p>
      <div className="mt-4 flex items-center justify-between">
        <h1 className="font-heading text-2xl font-semibold">PhotoPicker</h1>
        <ThemeToggle />
      </div>
      <PhotoPickerExample />
    </main>
  );
}

import Link from "next/link";
import { ThemeToggle } from "@toraline.tech/ui/theme";
import { FileUploadExample } from "./FileUploadExample";
import { FileUploadStates } from "./FileUploadStates";

/** The route /file-upload: the component FileUpload (OPS-88), one that works and one for each state. */
export default function FileUploadPage() {
  return (
    <main className="mx-auto max-w-3xl p-6">
      <p>
        <Link className="text-brand underline" href="/">
          Back to the first page
        </Link>
      </p>
      <div className="mt-4 flex items-center justify-between">
        <h1 className="font-heading text-2xl font-semibold">FileUpload</h1>
        <ThemeToggle />
      </div>
      <h2 className="mt-8 mb-4 font-heading text-lg font-semibold">Choose a file</h2>
      <FileUploadExample />
      <h2 className="mt-8 mb-4 font-heading text-lg font-semibold">Every state (choosing a file here changes nothing)</h2>
      <FileUploadStates />
    </main>
  );
}

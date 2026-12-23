import Link from "next/link";
import { Steps } from "@toraline.tech/ui";
import { ThemeToggle } from "@toraline.tech/ui/theme";

const labels = ["Cart", "Address", "Payment", "Review"];

/** The route /steps: the component Steps (OPS-83), rendered on the server, with each step as the open one. */
export default function StepsPage() {
  return (
    <main className="mx-auto max-w-3xl p-6">
      <p>
        <Link className="text-brand underline" href="/">
          Back to the first page
        </Link>
      </p>
      <div className="mt-4 flex items-center justify-between">
        <h1 className="font-heading text-2xl font-semibold">Steps</h1>
        <ThemeToggle />
      </div>
      {labels.map((label, index) => (
        <Steps
          key={label}
          className="mt-8"
          labels={labels}
          currentStep={index + 1}
          aria-label={`Steps of the order, with "${label}" open`}
        />
      ))}
    </main>
  );
}

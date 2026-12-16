import Link from "next/link";
import type { ReactNode } from "react";
import { Card, cardElements, cardVariants } from "@toraline.tech/ui";
import { ThemeToggle } from "@toraline.tech/ui/theme";

/**
 * The route /card: the component Card (OPS-17), with every element, every
 * variant, a grid of cards and a list of cards. Press the theme button to see
 * them in the other theme. The page is a Server Component.
 */

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-8">
      <h2 className="font-heading text-xl font-semibold">{title}</h2>
      {children}
    </section>
  );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="mt-4">
      <h3 className="text-sm text-secondary">{label}</h3>
      <div className="mt-2 grid gap-3">{children}</div>
    </div>
  );
}

function Content({ title, text }: { title: string; text: string }) {
  return (
    <>
      <h4 className="font-heading text-base/6 font-medium text-primary">{title}</h4>
      <p className="mt-1 text-sm/5 text-body">{text}</p>
    </>
  );
}

const talks = [
  { title: "Design tokens in practice", text: "How one set of tokens gives two themes to every app." },
  { title: "Accessible forms", text: "Labels, hints and error messages that a screen reader reads." },
  { title: "A component library in a monorepo", text: "One package for the tokens and one for the components." },
];

const tasks = [
  { title: "Buy the flowers", text: "Before Friday." },
  { title: "Call the client", text: "About the contract of March." },
  { title: "Write the report", text: "The numbers of the month." },
];

export default function CardPage() {
  return (
    <main className="mx-auto max-w-3xl p-8">
      <h1 className="font-heading text-3xl font-semibold text-brand">Card</h1>
      <p className="mt-4">
        The plain box around one item: &quot;subtle&quot; (the default) for an item of a list,
        &quot;strong&quot; for a grid of many cards.
      </p>
      <p className="mt-2">
        <Link className="text-brand underline" href="/components">
          Back to the components
        </Link>
      </p>
      <ThemeToggle className="mt-4" />

      <Section title="Variants">
        <Row label="On the background of the page">
          {cardVariants.map((variant) => (
            <Card key={variant} variant={variant}>
              <Content title={variant} text={`The variant "${variant}".`} />
            </Card>
          ))}
        </Row>
      </Section>

      <Section title="Elements">
        <Row label="The 4 values of &quot;as&quot;">
          {cardElements.map((element) =>
            element === "li" ? (
              <ul key={element} className="m-0 list-none p-0">
                <Card as="li">
                  <Content title={`<${element}>`} text={`as="${element}", one item of a list.`} />
                </Card>
              </ul>
            ) : (
              <Card
                key={element}
                as={element}
                aria-label={element === "section" ? "A part of the page" : undefined}
              >
                <Content title={`<${element}>`} text={`as="${element}".`} />
              </Card>
            ),
          )}
        </Row>
      </Section>

      <Section title="A grid of strong cards">
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {talks.map((talk) => (
            <Card key={talk.title} as="article" variant="strong">
              <Content title={talk.title} text={talk.text} />
            </Card>
          ))}
        </div>
      </Section>

      <Section title="A list of subtle cards">
        <ul aria-label="Tasks" className="m-0 mt-4 flex list-none flex-col gap-3 p-0">
          {tasks.map((task) => (
            <Card key={task.title} as="li" className="flex flex-col gap-3">
              <Content title={task.title} text={task.text} />
              <p className="text-xs/4 text-secondary">Added on 01/12/2026</p>
            </Card>
          ))}
        </ul>
      </Section>

      <Section title="Classes of the app">
        <Row label="&quot;p-6&quot; replaces the padding of 16 pixels; &quot;rounded-lg&quot; replaces the corner">
          <Card variant="strong" className="rounded-lg p-6">
            <Content title="Larger padding, smaller corner" text="The other classes of the library stay." />
          </Card>
        </Row>
        <Row label="A subtle card inside a strong card">
          <Card variant="strong">
            <Content title="Contract" text="Monthly contract, signed in March." />
            <Card className="mt-4">
              <Content title="Payments" text="March, April and May are paid." />
            </Card>
          </Card>
        </Row>
      </Section>
    </main>
  );
}

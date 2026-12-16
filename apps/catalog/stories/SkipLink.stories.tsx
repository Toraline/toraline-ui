import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { SkipLink, mainContentId } from "@toraline.tech/ui";

/**
 * The first link of a page, for a person who uses the keyboard: it is hidden
 * until it has the focus (press Tab with the story focused), and a press on
 * it moves the focus to the main element, past the menu. The main element
 * must have the id of "href" and tabIndex={-1}; AppShell does both.
 */
const meta = {
  title: "Components/SkipLink",
  component: SkipLink,
  argTypes: {
    labels: { control: false },
  },
  decorators: [
    (Story) => (
      <div className="grid gap-4">
        <Story />
        <nav aria-label="Main" className="flex gap-3 text-sm/5">
          <a href="#orders" className="text-brand underline">
            Orders
          </a>
          <a href="#clients" className="text-brand underline">
            Clients
          </a>
        </nav>
        <main id={mainContentId} tabIndex={-1} className="rounded-lg border border-default bg-surface p-4 text-sm/5">
          The main element, with the id &quot;{mainContentId}&quot; and tabIndex -1. A press on the skip link
          moves the focus here.
        </main>
      </div>
    ),
  ],
} satisfies Meta<typeof SkipLink>;

export default meta;

type Story = StoryObj<typeof meta>;

/** At rest: the link is hidden, and only a screen reader reads it. */
export const Default: Story = {};

/** With the focus: the link is shown in the top left corner of the window, above everything else. The story presses Tab by itself. */
export const Focused: Story = {
  play: async ({ canvasElement }) => {
    const link = within(canvasElement).getByRole("link", { name: "Skip to content" });
    await userEvent.tab();
    await expect(link).toHaveFocus();
    await expect(link).toBeVisible();
  },
};

/** A press on the link moves the focus to the main element. The story presses Tab and Enter by itself. */
export const AfterAPress: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.tab();
    await userEvent.keyboard("{Enter}");
    await expect(canvas.getByRole("main")).toHaveFocus();
  },
};

/** The prop "href": a page whose main element has another id. */
export const WithAnotherTarget: Story = {
  args: { href: "#page" },
};

/** The texts in Portuguese, through the prop "labels". The story presses Tab by itself, so the text is shown. */
export const InPortuguese: Story = {
  args: { labels: { skipToContent: "Pular para o conteúdo" } },
  play: async ({ canvasElement }) => {
    await userEvent.tab();
    await expect(within(canvasElement).getByRole("link", { name: "Pular para o conteúdo" })).toHaveFocus();
  },
};

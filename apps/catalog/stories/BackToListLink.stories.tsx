import type { ComponentProps } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { BackToListLink, RecordDetail } from "@toraline.tech/ui";

/**
 * Stands for the link component of an app, for example the Link of next/link.
 * It marks its links with the attribute data-app-link.
 */
function AppLink(props: ComponentProps<"a">) {
  return <a {...props} data-app-link="true" />;
}

/**
 * The link "Back to the table" above a RecordDetail with mode="page": it goes
 * back to the table, usually with the record open next to it. The address
 * starts with "#", so a press does not leave the story.
 */
const meta = {
  title: "Components/BackToListLink",
  component: BackToListLink,
  args: {
    href: "#products",
  },
  argTypes: {
    // A component cannot be edited in the panel "Controls".
    linkComponent: { control: false },
  },
} satisfies Meta<typeof BackToListLink>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The link with its English text. Tab reaches it and shows the focus ring. */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const link = within(canvasElement).getByRole("link", { name: "Back to the table" });
    await expect(link).toHaveAttribute("href", "#products");
    await userEvent.tab();
    await expect(link).toHaveFocus();
  },
};

/** The prop "labels": the text in another language, here Brazilian Portuguese. */
export const InAnotherLanguage: Story = {
  args: { labels: { backToList: "Voltar para a tabela" } },
};

/**
 * The prop "linkComponent" names the component that renders the link. A
 * Next.js app gives the Link of next/link. This story gives a small component of its own.
 */
export const WithLinkComponent: Story = {
  args: { linkComponent: AppLink },
  play: async ({ canvasElement }) => {
    const link = within(canvasElement).getByRole("link", { name: "Back to the table" });
    await expect(link).toHaveAttribute("data-app-link", "true");
  },
};

/** Above the detail of a record on its own page, as a screen of Intraweb. */
export const AboveAPageDetail: Story = {
  render: (args) => (
    <div className="max-w-3xl space-y-3">
      <BackToListLink {...args} />
      <RecordDetail mode="page" title="Whole milk">
        <p className="text-sm/5 text-body">Whole milk, 1 liter, from the dairy of the region.</p>
      </RecordDetail>
    </div>
  ),
};

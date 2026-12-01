import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import { Pagination } from "@toraline.tech/ui";

/**
 * The page controls of a list that is not a table: the button for the page
 * before, the page that is shown ("Page 2 of 3"), and the button for the page
 * after. It is a <nav> named "Pagination". It shows nothing when the list has
 * one page. The texts are in English; an app gives its own in "labels".
 */
const meta = {
  title: "Components/Pagination",
  component: Pagination,
  args: {
    page: 2,
    pageCount: 3,
    onPageChange: fn(),
  },
  argTypes: {
    // A function cannot be edited in the panel "Controls".
    labels: { control: false },
    onPageChange: { control: false },
  },
} satisfies Meta<typeof Pagination>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A page in the middle: both buttons work. */
export const MiddlePage: Story = {};

/** The first page: the button "Previous" is disabled. */
export const FirstPage: Story = {
  args: { page: 1 },
};

/** The last page: the button "Next" is disabled. */
export const LastPage: Story = {
  args: { page: 3 },
};

/** One page only: the component shows nothing. The text here is part of the story, not of the component. */
export const OnePage: Story = {
  args: { page: 1, pageCount: 1 },
  render: (args) => (
    <div className="grid gap-2 text-sm text-secondary">
      <p>Nothing is shown under this line: the list has one page.</p>
      <Pagination {...args} />
    </div>
  ),
};

/** The prop "labels": the texts of an app, in its own language. "status" receives the page and the number of pages. */
export const OwnLabels: Story = {
  args: {
    labels: {
      navigation: "Páginas da lista",
      previous: "Anterior",
      next: "Próxima",
      status: (page, pageCount) => `Página ${page} de ${pageCount}`,
    },
  },
};

/** Many pages: the number does not change the width of the component. */
export const ManyPages: Story = {
  args: { page: 48, pageCount: 120 },
};

/** The buttons really change the page, as in an app. */
export const Working: Story = {
  render: function WorkingPagination(args) {
    const [page, setPage] = useState(args.page);
    return <Pagination {...args} page={page} onPageChange={setPage} />;
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Next" }));
    await expect(canvas.getByText("Page 3 of 3")).toBeInTheDocument();
    await expect(canvas.getByRole("button", { name: "Next" })).toBeDisabled();
    await userEvent.click(canvas.getByRole("button", { name: "Previous" }));
    await userEvent.click(canvas.getByRole("button", { name: "Previous" }));
    await expect(canvas.getByText("Page 1 of 3")).toBeInTheDocument();
    await expect(canvas.getByRole("button", { name: "Previous" })).toBeDisabled();
  },
};

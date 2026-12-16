import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import { MoveButtons, moveKey } from "@toraline.tech/ui";
import type { MoveButtonsProps } from "@toraline.tech/ui";

const products = ["Pão de queijo", "Espresso coffee", "Carrot cake", "Orange juice"];

/** A list with the buttons in each row. The order is the state of the list, as in an app. */
function ReorderableList(args: Partial<MoveButtonsProps<string>>) {
  const [names, setNames] = useState(products);
  return (
    <ol aria-label="Products" className="max-w-md divide-y divide-subtle rounded-md border border-default bg-surface">
      {names.map((name, index) => (
        <li key={name} className="flex items-center gap-2 px-3 py-1.5 text-sm text-primary">
          <span className="flex-1">{name}</span>
          <MoveButtons
            {...args}
            label={name}
            previous={names[index - 1]}
            next={names[index + 1]}
            onMove={(target) => {
              setNames(moveKey(names, name, target));
              args.onMove?.(target);
            }}
          />
        </li>
      ))}
    </ol>
  );
}

/**
 * Two buttons that move a row of a list or a table one position up or down.
 * They are the keyboard way to reorder; a drag (DragHandle and
 * useDragReorder) is the pointer way. Each button is an IconButton of the
 * size "sm". The up button is disabled for the first row, the down button for
 * the last row. After a press, a live region tells a screen reader that the
 * row moved, and the focus stays on the buttons of that row.
 */
const meta = {
  title: "Components/MoveButtons",
  component: MoveButtons,
  args: {
    label: "Espresso coffee",
    previous: "Pão de queijo",
    next: "Carrot cake",
    onMove: fn(),
  },
  argTypes: {
    labels: { control: false },
  },
} satisfies Meta<typeof MoveButtons<string>>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A row in the middle of a list: both buttons are enabled. */
export const Default: Story = {};

/** The first row: no "previous", so the up button is disabled. */
export const FirstRow: Story = {
  args: { previous: undefined },
};

/** The last row: no "next", so the down button is disabled. */
export const LastRow: Story = {
  args: { next: undefined },
};

/** "disabled": both buttons are disabled, for example while the app saves the new order. */
export const Disabled: Story = {
  args: { disabled: true },
};

/**
 * The buttons in each row of a list. The story presses Enter on the down
 * button of the first product: the product goes to the second row, the live
 * region says it moved, and the focus stays on the same button.
 */
export const InAList: Story = {
  render: (args) => <ReorderableList onMove={args.onMove} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole("button", { name: "Move Pão de queijo down" });
    button.focus();
    await userEvent.keyboard("{Enter}");
    const rows = canvas.getAllByRole("listitem");
    await expect(rows[1]).toHaveTextContent("Pão de queijo");
    await expect(canvas.getByText("Pão de queijo moved down")).toBeInTheDocument();
    await expect(button).toHaveFocus();
  },
};

/**
 * The row reaches the top: the pressed up button becomes disabled, so the
 * focus goes to the down button of the same row.
 */
export const FocusAfterTheLastMove: Story = {
  render: (args) => <ReorderableList onMove={args.onMove} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Move Espresso coffee up" }));
    await expect(canvas.getByRole("button", { name: "Move Espresso coffee up" })).toBeDisabled();
    await expect(canvas.getByRole("button", { name: "Move Espresso coffee down" })).toHaveFocus();
  },
};

/** The texts in another language, given in "labels". */
export const TextsInPortuguese: Story = {
  args: {
    label: "Café espresso",
    labels: {
      moveUp: (label) => `Subir ${label}`,
      moveDown: (label) => `Descer ${label}`,
      moveUpTitle: "Subir uma posição",
      moveDownTitle: "Descer uma posição",
      movedUp: (label) => `${label} subiu uma posição`,
      movedDown: (label) => `${label} desceu uma posição`,
    },
  },
};

import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { Button, Sheet, sheetSizes } from "@toraline.tech/ui";
import type { SheetProps } from "@toraline.tech/ui";
import { optionList } from "./shared/option-list";

/** The rows of a menu inside the sheet: buttons as wide as the sheet, at least 44 pixels high. */
const rowClass =
  "flex min-h-11 w-full items-center px-4 py-2 text-start font-body text-sm text-body hover:bg-subtle focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus";

/** A button that opens the Sheet, as an app does it: the app renders the Sheet while it is open. */
function SheetExample({ children, onClose, ...sheetProps }: Partial<SheetProps>) {
  const [isOpen, setIsOpen] = useState(false);
  const close = () => {
    setIsOpen(false);
    onClose?.();
  };
  return (
    <>
      <Button variant="secondary" onClick={() => setIsOpen(true)}>
        Item options
      </Button>
      {isOpen ? (
        <Sheet title="Item options" {...sheetProps} onClose={close}>
          {children ?? (
            <ul>
              {["Add to a collection", "Add to a list", "Add a photo", "History", "Remove from my library"].map(
                (label) => (
                  <li key={label}>
                    <button type="button" className={rowClass} onClick={close}>
                      {label}
                    </button>
                  </li>
                ),
              )}
            </ul>
          )}
        </Sheet>
      ) : null}
    </>
  );
}

/** The sheet is rendered in <body>, outside the element of the story. */
const getPage = (canvasElement: HTMLElement) => within(canvasElement.ownerDocument.body);

/**
 * A panel that rises from the bottom of a phone, for menus, options and short
 * forms. From 768 pixels it is a dialog in the middle of the screen. The
 * focus goes into the sheet, the Tab key stays inside, Escape, a press on the
 * dark layer and a swipe down on the handle close it, and the focus goes back
 * to the button that opened it. Look at it in the phone viewport of the
 * toolbar to see the sheet at the bottom.
 */
const meta = {
  title: "Overlays/Sheet",
  component: Sheet,
  args: {
    title: "Item options",
    onClose: fn(),
  },
  argTypes: {
    size: optionList(sheetSizes, "inline-radio"),
    actions: { control: false },
    footer: { control: false },
    fallbackFocus: { control: false },
  },
  render: (args) => <SheetExample {...args} />,
} satisfies Meta<typeof Sheet>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The state "closed": only the button that opens the sheet is on the page. */
export const Closed: Story = {};

/** The state "open". The story presses the button by itself. The focus is on the sheet. */
export const Open: Story = {
  play: async ({ canvasElement }) => {
    const page = getPage(canvasElement);
    await userEvent.click(page.getByRole("button", { name: "Item options" }));
    const dialog = page.getByRole("dialog", { name: "Item options" });
    await expect(dialog).toBeVisible();
    await expect(dialog).toHaveFocus();
  },
};

/** The keyboard: Tab stays inside the sheet, and Escape closes it and gives the focus back. */
export const Keyboard: Story = {
  play: async ({ canvasElement }) => {
    const page = getPage(canvasElement);
    const opener = page.getByRole("button", { name: "Item options" });
    await userEvent.click(opener);
    await userEvent.tab();
    await expect(page.getByRole("button", { name: "Close" })).toHaveFocus();
    await userEvent.tab({ shift: true });
    await expect(page.getByRole("button", { name: "Remove from my library" })).toHaveFocus();
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(page.queryByRole("dialog")).toBeNull());
    await expect(opener).toHaveFocus();
  },
};

/** The title is hidden from the eye and stays the name of the sheet; the content starts with the item. */
export const HiddenTitle: Story = {
  args: {
    hideTitle: true,
    children: (
      <div className="px-4 py-2">
        <p className="font-heading text-base/6 font-medium text-primary">Karma Police</p>
        <p className="text-sm text-secondary">Radiohead · OK Computer · song</p>
      </div>
    ),
  },
  play: Open.play,
};

/** A short form: the buttons are in the footer, which stays at the bottom while the body scrolls. */
export const WithFooter: Story = {
  args: {
    title: "Rename the shelf",
    children: <p className="px-4 text-sm/5 text-body">The name is shown at the top of the shelf.</p>,
    footer: (
      <>
        <Button variant="ghost">Cancel</Button>
        <Button>Save</Button>
      </>
    ),
  },
  play: async ({ canvasElement }) => {
    const page = getPage(canvasElement);
    await userEvent.click(page.getByRole("button", { name: "Item options" }));
    await expect(page.getByRole("dialog", { name: "Rename the shelf" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Save" })).toBeVisible();
  },
};

/** Many rows: the sheet is at most 92% of the height of the screen and its body scrolls. */
export const LongContent: Story = {
  args: {
    children: (
      <ul>
        {Array.from({ length: 30 }, (_, index) => (
          <li key={index}>
            <button type="button" className={rowClass}>
              Shelf {index + 1}
            </button>
          </li>
        ))}
      </ul>
    ),
  },
  play: Open.play,
};

/** The two sizes, the widest the dialog gets from 768 pixels: sm (384 pixels) and md (512 pixels). */
export const Sizes: Story = {
  render: (args) => (
    <div className="flex flex-wrap gap-3">
      {sheetSizes.map((size) => (
        <SheetExample key={size} {...args} size={size} title={`Size ${size}`} />
      ))}
    </div>
  ),
};

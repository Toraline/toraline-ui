import type { Meta, StoryObj } from "@storybook/react-vite";
import { useArgs } from "storybook/preview-api";
import { expect, fn, userEvent, within } from "storybook/test";
import { Field, MarkdownEditor } from "@toraline.tech/ui";

const notes = ["## What the client asked for", "", "- A cake for **12 people**", "- Delivery on Friday"].join(
  "\n",
);

/**
 * A text field for Markdown with a preview: the tab "Write" shows a textarea
 * in the fixed-width font, the tab "Preview" shows the text rendered by
 * Markdown. The app holds the text ("value" and "onChange"). Inside Field it
 * gets a label, a hint and an error message.
 */
const meta = {
  title: "Components/MarkdownEditor",
  component: MarkdownEditor,
  args: {
    value: notes,
    "aria-label": "Notes",
    onChange: fn(),
  },
  argTypes: {
    // An object of texts and a function cannot be edited in the panel "Controls".
    labels: { control: false },
    onChange: { control: false },
  },
  // The editor is controlled: the story holds the text in the args, as an app holds it in its state.
  render: function Render(args) {
    const [{ value }, updateArgs] = useArgs();
    return (
      <MarkdownEditor
        {...args}
        value={value as string}
        onChange={(nextValue) => {
          updateArgs({ value: nextValue });
          args.onChange(nextValue);
        }}
      />
    );
  },
  decorators: [
    // On a card, as in Intraweb: the help text (text-tertiary) has a contrast of 4.5 or more on bg-surface, and of 4.48 on the page.
    (Story) => (
      <div className="max-w-xl rounded-xl border border-default bg-surface p-4">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof MarkdownEditor>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The write mode: the textarea with the text, 8 lines high. */
export const Default: Story = {};

/** Empty: no text yet. */
export const Empty: Story = {
  args: { value: "" },
};

/** The preview mode. The story presses the tab "Preview" by itself: the text is rendered in a quiet box. */
export const Preview: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("tab", { name: "Preview" }));
    await expect(canvas.getByRole("heading", { name: "What the client asked for" })).toBeVisible();
    await expect(canvas.queryByRole("textbox")).not.toBeInTheDocument();
  },
};

/** The preview of an empty text says that there is nothing to preview. */
export const PreviewOfAnEmptyText: Story = {
  args: { value: "" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("tab", { name: "Preview" }));
    await expect(canvas.getByText("Nothing to preview.")).toBeVisible();
  },
};

/** The prop "disabled": the textarea cannot be changed. The tabs still work, so a person can read the preview. */
export const Disabled: Story = {
  args: { disabled: true },
};

/** The prop "rows": the height of the textarea in lines of text. */
export const ThreeRows: Story = {
  args: { rows: 3 },
};

/** Inside Field: the label, the hint and the help text are linked to the textarea. */
export const InField: Story = {
  render: function Render(args) {
    const [{ value }, updateArgs] = useArgs();
    return (
      <Field id="notes" label="Notes" optional hint="Shown to the client on the order.">
        <MarkdownEditor
          {...args}
          // The label of Field names the textarea.
          aria-label={undefined}
          value={value as string}
          onChange={(nextValue) => {
            updateArgs({ value: nextValue });
            args.onChange(nextValue);
          }}
        />
      </Field>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // The name is the label with the mark "(optional)". The test library writes the mark with no space before it.
    const textarea = canvas.getByRole("textbox", { name: /^Notes/ });
    await expect(textarea).toHaveAccessibleDescription(
      "Shown to the client on the order. Accepts Markdown: ## title, - item, 1. step, **bold**.",
    );
  },
};

/** Inside Field with an error: the textarea has the red border and aria-invalid="true", and the error message is read with it. */
export const InFieldWithError: Story = {
  args: { value: "" },
  render: function Render(args) {
    const [{ value }, updateArgs] = useArgs();
    return (
      <Field id="reason" label="Reason" error="The reason is required.">
        <MarkdownEditor
          {...args}
          aria-label={undefined}
          value={value as string}
          onChange={(nextValue) => {
            updateArgs({ value: nextValue });
            args.onChange(nextValue);
          }}
        />
      </Field>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("textbox", { name: "Reason" })).toHaveAttribute("aria-invalid", "true");
  },
};

/** The prop "labels": the texts in another language. Each one that is missing has its English default. */
export const CustomLabels: Story = {
  args: {
    labels: {
      modes: "Modo do editor",
      write: "Escrever",
      preview: "Visualizar",
      nothingToPreview: "Nada para visualizar.",
      help: (
        <>
          Aceita Markdown: <code>## título</code>, <code>- item</code>, <code>1. etapa</code>,{" "}
          <code>**negrito**</code>.
        </>
      ),
    },
  },
};

/**
 * The state after a person changes the mode with the keyboard. The story
 * presses the Right arrow key on the tab "Write" by itself: the tab "Preview"
 * is then selected and has the focus.
 */
export const SelectedWithTheKeyboard: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    canvas.getByRole("tab", { name: "Write" }).focus();
    await userEvent.keyboard("{ArrowRight}");
    await expect(canvas.getByRole("tab", { name: "Preview" })).toHaveAttribute("aria-selected", "true");
    await expect(canvas.getByRole("heading", { name: "What the client asked for" })).toBeVisible();
  },
};

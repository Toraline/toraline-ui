import type { CSSProperties } from "react";
import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { ListSelect } from "@toraline.tech/ui";
import type { ListSelectLabels, ListSelectOption, ListSelectSingleProps } from "@toraline.tech/ui";

const topics: ListSelectOption[] = [
  { value: "ai", label: "AI" },
  { value: "career", label: "Career and getting started" },
  { value: "javascript-react", label: "JavaScript and React" },
  { value: "front-end", label: "Front-end craft" },
  { value: "games", label: "Games" },
  { value: "foundations", label: "Foundations" },
];

/** The choices of a select with one value: the first choice stands for "all". */
const allTopics: ListSelectOption[] = [{ value: "", label: "All topics" }, ...topics];

// The list sits above the page content. This space keeps an open list inside the story.
const roomForTheList: CSSProperties = { paddingBlockEnd: "calc(var(--spacing) * 72)" };

/** A select with one value that keeps its value, as a page does. */
function OneValueSelect({ initial = "", options = allTopics }: { initial?: string; options?: ListSelectOption[] }) {
  const [value, setValue] = useState(initial);
  return <ListSelect label="Topic" options={options} value={value} onChange={setValue} />;
}

/** A select with several values that keeps its values. */
function SeveralValuesSelect({ initial = [], labels }: { initial?: string[]; labels?: Partial<ListSelectLabels> }) {
  const [value, setValue] = useState<string[]>(initial);
  return (
    <ListSelect
      multiple
      label="Topics"
      options={topics}
      value={value}
      onChange={setValue}
      labels={{ placeholder: "All topics", count: (count) => `${count} topics`, ...labels }}
    />
  );
}

/**
 * A select whose open list has the look of the library, not the look of the
 * browser: a control that shows the chosen value with an arrow, and under it
 * a list with a surface, a border and a shadow. One value, or several with
 * "multiple". The control has the role "combobox" and keeps the keyboard
 * focus; the list is a "listbox". The texts are the prop "labels", with
 * English defaults.
 */
const meta = {
  title: "Components/ListSelect",
  component: ListSelect,
  args: { label: "Topic", options: allTopics, value: "", onChange: () => {} },
  argTypes: {
    // Elements, lists and functions cannot be edited in the panel "Controls".
    label: { control: false },
    options: { control: false },
    labels: { control: false },
    value: { control: false },
    onChange: { control: false },
  },
  decorators: [
    (Story) => (
      <div className="max-w-xs" style={roomForTheList}>
        <Story />
      </div>
    ),
  ],
  // The props of ListSelect are a union (one value, or several). Storybook
  // cannot read the args of a union, so the type of the stories is the props
  // of one value; the stories of several values render their own element.
} satisfies Meta<ListSelectSingleProps>;

export default meta;

type Story = StoryObj<ListSelectSingleProps>;

/** One value, closed. The first choice stands for "all", so the control always shows a choice. */
export const OneValue: Story = {
  render: () => <OneValueSelect />,
};

/** One value, open: the story presses the control by itself. The chosen row has the check mark. */
export const OneValueOpen: Story = {
  render: () => <OneValueSelect initial="career" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const control = canvas.getByRole("combobox", { name: "Topic" });
    await userEvent.click(control);
    await expect(control).toHaveAttribute("aria-expanded", "true");
    await expect(canvas.getByRole("option", { name: "Career and getting started" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
  },
};

/** One value and no choice with that value: the control shows the placeholder of "labels" ("Choose…" in English). */
export const OneValuePlaceholder: Story = {
  render: () => <OneValueSelect options={topics} />,
};

/** Several values, nothing chosen: the control shows the placeholder, and there is no button to clear. */
export const SeveralValues: Story = {
  render: () => <SeveralValuesSelect />,
};

/** Several values, 2 chosen: the control shows their names, and the button "Clear" removes every choice. */
export const SeveralValuesChosen: Story = {
  render: () => <SeveralValuesSelect initial={["ai", "games"]} />,
};

/** Several values, more than 2 chosen: the control shows a count, from "labels.count". */
export const SeveralValuesCount: Story = {
  render: () => <SeveralValuesSelect initial={["ai", "career", "games"]} />,
};

/** Several values, open: the list stays open while a person chooses, and a chosen row is chosen again to remove it. */
export const SeveralValuesOpen: Story = {
  render: () => <SeveralValuesSelect initial={["games"]} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const control = canvas.getByRole("combobox", { name: "Topics" });
    await userEvent.click(control);
    await expect(canvas.getByRole("listbox")).toHaveAttribute("aria-multiselectable", "true");
    await userEvent.click(canvas.getByRole("option", { name: "AI" }));
    await expect(control).toHaveAttribute("aria-expanded", "true");
    await expect(control).toHaveTextContent("AI, Games");
  },
};

/**
 * The keyboard: the Down arrow opens the list on the chosen row and moves
 * over the rows, Enter chooses the row and closes the list, and the focus
 * stays on the control.
 */
export const Keyboard: Story = {
  render: () => <OneValueSelect />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const control = canvas.getByRole("combobox", { name: "Topic" });
    control.focus();
    await userEvent.keyboard("{ArrowDown}");
    await expect(control).toHaveAttribute("aria-expanded", "true");
    await userEvent.keyboard("{ArrowDown}{ArrowDown}");
    await expect(canvas.getByRole("option", { name: "Career and getting started" })).toHaveAttribute(
      "data-active",
      "",
    );
    await userEvent.keyboard("{Enter}");
    await expect(control).toHaveTextContent("Career and getting started");
    await expect(control).toHaveAttribute("aria-expanded", "false");
    await expect(control).toHaveFocus();
  },
};

/** The texts in Brazilian Portuguese, from the prop "labels". */
export const InPortuguese: Story = {
  render: () => (
    <SeveralValuesSelect
      initial={["ai", "career", "games"]}
      labels={{ placeholder: "Todos os temas", count: (count) => `${count} temas`, clear: "Limpar" }}
    />
  ),
};

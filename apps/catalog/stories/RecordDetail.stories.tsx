import { useId, useState } from "react";
import type { ComponentProps } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Pencil, Trash2 } from "lucide-react";
import { expect, fn, userEvent, within } from "storybook/test";
import {
  ActionMenu,
  BackToListLink,
  Button,
  Field,
  ListWithDetail,
  RecordDetail,
  RecordDetailActions,
  StatusBadge,
  TextInput,
  isPlainClick,
  recordDetailModes,
  useInRecordDetail,
} from "@toraline.tech/ui";
import { optionList } from "./shared/option-list";

/**
 * Stands for the link component of an app, for example the Link of next/link.
 * It marks its links with the attribute data-app-link.
 */
function AppLink(props: ComponentProps<"a">) {
  return <a {...props} data-app-link="true" />;
}

/**
 * The main form of a record, as the forms of Intraweb write it: the save
 * button is in RecordDetailActions, with form={id} because in the header it
 * is outside the <form>. Inside a RecordDetail the form shows only "Save";
 * outside (a dialog that creates a record) it also shows "Cancel".
 */
function ProductForm({ saveLabel = "Save", savedMessage = "Product saved." }: { saveLabel?: string; savedMessage?: string }) {
  const formId = useId();
  const inDetail = useInRecordDetail();
  const [saved, setSaved] = useState(false);
  return (
    <form
      id={formId}
      className="grid gap-4 sm:grid-cols-2"
      onSubmit={(event) => {
        event.preventDefault();
        setSaved(true);
      }}
    >
      <Field label="Name">
        <TextInput name="name" defaultValue="Whole milk" />
      </Field>
      <Field label="Category">
        <TextInput name="category" defaultValue="Dairy" />
      </Field>
      <RecordDetailActions className="sm:col-span-2">
        {saved ? (
          <p role="status" className="text-sm text-success">
            {savedMessage}
          </p>
        ) : null}
        {inDetail ? null : (
          <Button variant="ghost" onClick={() => setSaved(false)}>
            Cancel
          </Button>
        )}
        <Button type="submit" form={formId} size={inDetail ? "sm" : "md"}>
          {saveLabel}
        </Button>
      </RecordDetailActions>
    </form>
  );
}

const productActions = (
  <ActionMenu
    trigger="button"
    aria-label="Actions of Whole milk"
    items={[
      { key: "edit", label: "Edit", icon: Pencil, onSelect: fn() },
      { key: "delete", label: "Delete", icon: Trash2, onSelect: fn() },
    ]}
  >
    Actions
  </ActionMenu>
);

/**
 * The full detail of a record, the same component in two modes: next to the
 * table ("panel", inside ListWithDetail) or on the record's own page
 * ("page"). The header stays at the top while the content scrolls. In the
 * mode "panel", from a screen 1280 pixels wide, the whole detail stays in
 * place and its content scrolls. The save button of the form inside it goes
 * to the header with RecordDetailActions.
 */
const meta = {
  title: "Components/RecordDetail",
  component: RecordDetail,
  args: {
    mode: "panel",
    title: "Whole milk",
    status: <StatusBadge label="Active" variant="success" />,
    fullPageHref: "#product-12",
    onClose: fn(),
    actions: productActions,
    children: <ProductForm />,
  },
  argTypes: {
    mode: optionList(recordDetailModes, "inline-radio"),
    // Elements and components cannot be edited in the panel "Controls".
    status: { control: false },
    actions: { control: false },
    children: { control: false },
    linkComponent: { control: false },
  },
  decorators: [
    (Story) => (
      <div className="max-w-3xl">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof RecordDetail>;

export default meta;

type Story = StoryObj<typeof meta>;

/**
 * The mode "panel", with every part: the title, the status, the save button
 * of the form (in the header, outside the form), the link "Full screen", the
 * menu of actions and the close button. A press on Save submits the form and
 * shows "Product saved." in the header.
 */
export const Panel: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const header = canvas.getByRole("banner");
    const save = await within(header).findByRole("button", { name: "Save" });
    await expect(save.closest("form")).toBeNull();
    await userEvent.click(save);
    await expect(within(header).getByRole("status")).toHaveTextContent("Product saved.");
    await expect(canvas.getByRole("link", { name: "Full screen" })).toHaveAttribute("href", "#product-12");
    await userEvent.click(canvas.getByRole("button", { name: "Close" }));
    await expect(args.onClose).toHaveBeenCalledTimes(1);
  },
};

/**
 * The mode "page": the record's own page, without the table. The title is
 * larger, and there is no link "Full screen" and no close button; the link
 * "Back to the table" above the detail does that.
 */
export const Page: Story = {
  args: { mode: "page" },
  render: (args) => (
    <div className="space-y-3">
      <BackToListLink href="#products" />
      <RecordDetail {...args} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("link", { name: "Back to the table" })).toBeVisible();
    await expect(canvas.queryByRole("link", { name: "Full screen" })).toBeNull();
    await expect(canvas.queryByRole("button", { name: "Close" })).toBeNull();
    await expect(await canvas.findByRole("button", { name: "Save" })).toBeVisible();
  },
};

/** Only a title and content: no status, no link, no actions and no close button. */
export const OnlyATitle: Story = {
  args: {
    status: undefined,
    fullPageHref: undefined,
    onClose: undefined,
    actions: undefined,
    children: <p className="text-sm/5 text-body">Whole milk, 1 liter, from the dairy of the region.</p>,
  },
};

/** While the record loads, the app shows its own text as the content and gives aria-busy="true". */
export const Loading: Story = {
  args: {
    title: "Product",
    status: undefined,
    fullPageHref: undefined,
    actions: undefined,
    "aria-busy": "true",
    children: <p className="text-sm/5 text-secondary">Loading the product…</p>,
  },
};

/** A long title stays on one line and ends with "…". The buttons stay on the right. */
export const LongTitle: Story = {
  args: {
    title: "Whole milk of the dairy of the region, 1 liter, in the returnable glass bottle of the new line",
  },
};

/** The prop "labels": the texts in another language, here Brazilian Portuguese. */
export const InAnotherLanguage: Story = {
  args: {
    title: "Leite integral",
    status: <StatusBadge label="Ativo" variant="success" />,
    labels: { fullScreen: "Tela cheia", close: "Fechar" },
    actions: undefined,
    children: <ProductForm saveLabel="Salvar" savedMessage="Produto salvo." />,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("link", { name: "Tela cheia" })).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Fechar" })).toBeVisible();
  },
};

/**
 * The prop "linkComponent" names the component that renders the link "Full
 * screen". A Next.js app gives the Link of next/link. This story gives a small component of its own.
 */
export const WithLinkComponent: Story = {
  args: { linkComponent: AppLink },
  play: async ({ canvasElement }) => {
    const link = within(canvasElement).getByRole("link", { name: "Full screen" });
    await expect(link).toHaveAttribute("data-app-link", "true");
  },
};

/**
 * Keyboard: Tab goes to the save button first, then to the link "Full
 * screen", the menu of actions and the close button, and then into the content.
 */
export const Keyboard: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const save = await canvas.findByRole("button", { name: "Save" });
    await userEvent.tab();
    await expect(save).toHaveFocus();
    await userEvent.tab();
    await expect(canvas.getByRole("link", { name: "Full screen" })).toHaveFocus();
    await userEvent.tab();
    await expect(canvas.getByRole("button", { name: "Actions of Whole milk" })).toHaveFocus();
    await userEvent.tab();
    await expect(canvas.getByRole("button", { name: "Close" })).toHaveFocus();
    await userEvent.tab();
    await expect(canvas.getByRole("textbox", { name: "Name" })).toHaveFocus();
  },
};

/**
 * RecordDetailActions outside a RecordDetail, for example in the dialog that
 * creates a record: a row at the end of the form, on the right, with "Cancel"
 * and "Save". The button is inside the form.
 */
export const FormActionsOutsideADetail: Story = {
  render: () => (
    <div className="rounded-xl bg-surface p-5 shadow-card">
      <ProductForm />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const save = canvas.getByRole("button", { name: "Save" });
    await expect(save.closest("form")).not.toBeNull();
    await expect(canvas.getByRole("button", { name: "Cancel" })).toBeVisible();
  },
};

const products = [
  { id: 1, name: "Whole milk", category: "Dairy" },
  { id: 2, name: "Wheat flour", category: "Grains" },
  { id: 3, name: "Brown sugar", category: "Sugars" },
];

/** A table with the detail of the open record next to it, as a screen of Intraweb. */
function ProductsScreen() {
  const [openId, setOpenId] = useState<number | null>(1);
  const open = products.find((product) => product.id === openId);
  return (
    <ListWithDetail
      detail={
        open ? (
          <RecordDetail
            key={open.id}
            mode="panel"
            title={open.name}
            status={<StatusBadge label="Active" variant="success" />}
            fullPageHref={`#product-${open.id}`}
            onClose={() => setOpenId(null)}
          >
            <ProductForm />
          </RecordDetail>
        ) : null
      }
    >
      <table className="w-full rounded-xl bg-surface text-sm shadow-card">
        <caption className="sr-only">Products</caption>
        <thead>
          <tr className="border-b border-default text-left text-xs font-medium text-tertiary">
            <th scope="col" className="px-4 py-2">
              Name
            </th>
            <th scope="col" className="px-4 py-2">
              Category
            </th>
          </tr>
        </thead>
        <tbody>
          {products.map((product) => (
            <tr key={product.id} aria-current={product.id === openId ? "true" : undefined} className="aria-[current=true]:bg-selected">
              <td className="px-4 py-2">
                <a
                  href={`#product-${product.id}`}
                  className="font-medium text-strong hover:text-brand hover:underline"
                  onClick={(event) => {
                    // A plain press opens the detail next to the table. Ctrl, Cmd or Shift lets the browser follow the link.
                    if (isPlainClick(event)) {
                      event.preventDefault();
                      setOpenId(product.id);
                    }
                  }}
                >
                  {product.name}
                </a>
              </td>
              <td className="px-4 py-2 text-body">{product.category}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </ListWithDetail>
  );
}

/**
 * The detail next to a table, inside ListWithDetail. A plain press on a name
 * opens its detail (isPlainClick tells it from Ctrl, Cmd or Shift and the
 * middle button, which let the browser follow the link); the close button
 * closes it. From a screen 1280 pixels wide the two share the width; below
 * that the detail comes before the table.
 */
export const NextToATable: Story = {
  render: () => <ProductsScreen />,
  decorators: [(Story) => <Story />],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("link", { name: "Wheat flour" }));
    await expect(canvas.getByRole("region", { name: "Wheat flour" })).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Close" }));
    await expect(canvas.queryByRole("region")).toBeNull();
  },
};

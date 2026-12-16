import type { Meta, StoryObj } from "@storybook/react-vite";
import { Plus } from "lucide-react";
import { Button, ModuleShell, Panel } from "@toraline.tech/ui";
import type { ModuleApp } from "@toraline.tech/ui";

/** The apps of the module "Juno management", with the texts in English. "Sales" has no description. */
const apps: ModuleApp[] = [
  { href: "/juno-management/catalog", label: "Catalog", description: "The products and their prices." },
  { href: "/juno-management/stock", label: "Stock", description: "What is in the store today." },
  { href: "/juno-management/sales", label: "Sales" },
];

/**
 * The header of a module of an app: the name of the module, the title of the
 * current app (the name of the module when no app is current), its
 * description, and the main action of the page. The app gives the apps the
 * person may see, and the current path: Intraweb filters its apps by the
 * permissions of the user and gives usePathname().
 */
const meta = {
  title: "Components/ModuleShell",
  component: ModuleShell,
  args: {
    moduleLabel: "Juno management",
    apps,
    currentPath: "/juno-management/catalog/products",
    children: (
      <Panel title="Products">
        <p className="text-sm/5 text-body">The content of the page, under the header.</p>
      </Panel>
    ),
  },
  argTypes: {
    // Elements cannot be edited in the panel "Controls".
    apps: { control: false },
    actions: { control: false },
    children: { control: false },
    labels: { control: false },
  },
  decorators: [
    (Story) => (
      <div className="max-w-3xl bg-page">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ModuleShell>;

export default meta;

type Story = StoryObj<typeof meta>;

/** On a page of the app "Catalog": the name of the module, the title "Catalog" and its description, then the content. */
export const Default: Story = {};

/** The prop "actions": the main action of the page, at the right of the title. */
export const WithActions: Story = {
  args: {
    actions: <Button icon={Plus}>New product</Button>,
  },
};

/** Two actions. On a screen narrower than 768 pixels they go under the title, as wide as the page. */
export const WithTwoActions: Story = {
  args: {
    actions: (
      <>
        <Button variant="secondary">Export</Button>
        <Button icon={Plus}>New product</Button>
      </>
    ),
  },
};

/** The actions on a screen narrower than 768 pixels: under the title, one under the other, as wide as the page. */
export const PhoneActions: Story = {
  args: WithTwoActions.args,
  globals: { viewport: { value: "mobile1", isRotated: false } },
};

/** On an app without a description ("Sales"): only the title. */
export const WithoutDescription: Story = {
  args: { currentPath: "/juno-management/sales" },
};

/** On the root of the module, which is no app: the title is the name of the module, with no description. */
export const OnTheModuleRoot: Story = {
  args: { currentPath: "/juno-management" },
};

/** With no app in "apps": the person may see none, so a box with the message is shown in the place of the header and the content. */
export const NoAccess: Story = {
  args: { apps: [] },
};

/** The message in Portuguese, through the prop "labels". */
export const NoAccessInPortuguese: Story = {
  args: {
    moduleLabel: "Gestão Juno",
    apps: [],
    labels: {
      noAccess: (moduleLabel) => `Você não tem acesso a ${moduleLabel}. Fale com a gestão se achar que é um engano.`,
    },
  },
};

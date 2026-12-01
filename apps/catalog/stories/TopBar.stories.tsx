import type { Meta, StoryObj } from "@storybook/react-vite";
import { Bell, MessageSquarePlus } from "lucide-react";
import { IconButton, TopBar } from "@toraline.tech/ui";

/**
 * The bar at the top of a page on a small screen: the names of the current
 * module and page, and the actions of the app at the right. On a desktop
 * screen the side menu takes its place, so AppShell hides it from 1024
 * pixels; the bar itself has no breakpoint class, so the catalog shows it at
 * any width.
 */
const meta = {
  title: "Components/TopBar",
  component: TopBar,
  args: {
    moduleLabel: "Juno management",
    pageLabel: "Catalog",
  },
  argTypes: {
    // Elements cannot be edited in the panel "Controls".
    action: { control: false },
  },
  decorators: [
    (Story) => (
      <div className="max-w-md overflow-hidden rounded-lg border border-default">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof TopBar>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The names of the module and of the page. */
export const Default: Story = {};

/** The same text for the module and the page: only the page is shown. */
export const SameModuleAndPage: Story = {
  args: { moduleLabel: "Hours", pageLabel: "Hours" },
};

/** Without "moduleLabel": the home page, which is in no module. */
export const WithoutModule: Story = {
  args: { moduleLabel: undefined, pageLabel: "Home" },
};

/** The prop "action": the buttons of the app at the right, here the feedback and the notifications. */
export const WithAction: Story = {
  args: {
    action: (
      <>
        <IconButton icon={MessageSquarePlus} size="sm" aria-label="Send feedback" />
        <IconButton icon={Bell} size="sm" aria-label="Notifications" />
      </>
    ),
  },
};

/** Long names in a narrow bar: each one is cut with three dots. */
export const LongNames: Story = {
  args: {
    moduleLabel: "Management of the services of the providers",
    pageLabel: "The history of the hours of every provider of the month",
    action: WithAction.args?.action,
  },
  decorators: [
    (Story) => (
      <div className="max-w-xs overflow-hidden rounded-lg border border-default">
        <Story />
      </div>
    ),
  ],
};

import type { Meta, StoryObj } from "@storybook/react-vite";
import { Bell, ChevronRight, Ellipsis, MessageSquarePlus, User } from "lucide-react";
import { expect, fn, userEvent, within } from "storybook/test";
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
    leading: { control: false },
    back: { control: false },
    linkComponent: { control: false },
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

/**
 * A main page of a mobile-first app: a button at the left ("leading") that
 * opens a panel, no name, and the bell and the picture of the person at the right.
 */
export const MainPage: Story = {
  args: {
    moduleLabel: undefined,
    pageLabel: undefined,
    leading: <IconButton icon={ChevronRight} variant="secondary" size="sm" aria-label="Collections and favorites" />,
    action: (
      <>
        <IconButton icon={Bell} aria-label="Notifications" />
        <IconButton icon={User} variant="secondary" aria-label="Your picture" />
      </>
    ),
  },
};

/**
 * An inside page: the back arrow ("back", here a link), the name of the page,
 * and the three dots of the actions at the right.
 */
export const InsidePage: Story = {
  args: {
    moduleLabel: undefined,
    pageLabel: "Karma Police",
    back: { label: "Back to Library", href: "#library" },
    action: <IconButton icon={Ellipsis} aria-label="More actions" />,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("link", { name: "Back to Library" })).toBeVisible();
  },
};

/** The back arrow as a button ("onClick"), for an app that goes back in its history. */
export const BackButton: Story = {
  args: {
    moduleLabel: undefined,
    pageLabel: "Notifications",
    back: { label: "Back", onClick: fn() },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.tab();
    await expect(canvas.getByRole("button", { name: "Back" })).toHaveFocus();
  },
};

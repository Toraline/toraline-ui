import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { CalendarDays, Clock, Store } from "lucide-react";
import { NavLink } from "@toraline.tech/ui";

/**
 * One link of the menu of a desktop app: an icon, a text and the number of
 * pending items. NavTree shows one for each app that has no pages. The icon
 * is one of the package "lucide-react", which the library does not depend on.
 */
const meta = {
  title: "Components/NavLink",
  component: NavLink,
  args: {
    href: "/hours",
    label: "Hours",
    icon: Clock,
  },
  argTypes: {
    // Components cannot be edited in the panel "Controls".
    icon: { control: false },
    linkComponent: { control: false },
    labels: { control: false },
  },
  decorators: [
    (Story) => (
      <div className="w-72 rounded-lg border border-default bg-surface p-3">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof NavLink>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A link that is not the current page. */
export const Default: Story = {};

/** The prop "current": the link of the current page has aria-current="page" and the brand colors. */
export const Current: Story = {
  args: { current: true },
};

/** The prop "badge": the number of pending items, read as "3 pending". */
export const WithBadge: Story = {
  args: { badge: 3 },
};

/** The current page with pending items. */
export const CurrentWithBadge: Story = {
  args: { current: true, badge: 3 },
};

/** A long text in a narrow menu: the text is cut with three dots, and the badge stays whole. */
export const LongText: Story = {
  args: { label: "Management of the services of the providers", badge: 12 },
  decorators: [
    (Story) => (
      <div className="w-48">
        <Story />
      </div>
    ),
  ],
};

/** The text of the badge in Portuguese, through the prop "labels". */
export const InPortuguese: Story = {
  args: { label: "Horas", badge: 2, labels: { pendingCount: (count) => `${count} pendentes` } },
};

/** Three links one under the other, as in a menu. */
export const Several: Story = {
  render: (args) => (
    <ul className="space-y-0.5">
      <li>
        <NavLink {...args} href="/events" label="Events" icon={CalendarDays} />
      </li>
      <li>
        <NavLink {...args} current />
      </li>
      <li>
        <NavLink {...args} href="/juno" label="Juno management" icon={Store} badge={3} />
      </li>
    </ul>
  ),
};

/** The state with the keyboard focus on the link. */
export const Focused: Story = {
  play: async ({ canvasElement }) => {
    const link = within(canvasElement).getByRole("link", { name: "Hours" });
    link.focus();
    await expect(link).toHaveFocus();
  },
};

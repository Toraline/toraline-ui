import type { Meta, StoryObj } from "@storybook/react-vite";
import { OfflineBanner } from "@toraline.tech/ui";

/**
 * The band that says the device has no connection, under the top bar of a
 * page. The app gives "offline": Intraweb reads it from the online manager
 * of React Query, which listens to the events "online" and "offline" of the
 * browser. With "offline" false, nothing is rendered.
 */
const meta = {
  title: "Components/OfflineBanner",
  component: OfflineBanner,
  args: {
    offline: true,
  },
  argTypes: {
    labels: { control: false },
  },
  decorators: [
    (Story) => (
      <div className="max-w-xl">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof OfflineBanner>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Without a connection: the band in the warning colors, with the title in the medium weight. */
export const Offline: Story = {};

/** With a connection: nothing is rendered. */
export const Online: Story = {
  args: { offline: false },
};

/** The texts in Portuguese, through the prop "labels". */
export const InPortuguese: Story = {
  args: {
    labels: {
      title: "Sem conexão: só consulta.",
      description:
        "Os dados são os da última vez que cada tela foi aberta; nada pode ser salvo até a internet voltar.",
    },
  },
};

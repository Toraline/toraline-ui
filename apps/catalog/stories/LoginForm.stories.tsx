import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import { LoginForm } from "@toraline.tech/ui";

/**
 * The form of a login page: an email field, a password field and one button,
 * built from Field, TextInput and Button. Press "Log in" with an empty field
 * to see its message. The texts are in English when the app gives none; the
 * story "Own Labels" gives them in Portuguese. The values of every story are
 * made up.
 */
const meta = {
  title: "Components/LoginForm",
  component: LoginForm,
  args: {
    onSubmit: fn(),
  },
  argTypes: {
    // Elements cannot be edited in the panel "Controls".
    error: { control: "text" },
    onSubmit: { control: false },
  },
  decorators: [
    (Story) => (
      <div className="max-w-sm">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof LoginForm>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Empty: the two fields and the button, with the English texts. */
export const Empty: Story = {};

/** Filled: a press on "Log in" calls "onSubmit" with the email and the password. */
export const Filled: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.type(canvas.getByRole("textbox", { name: "Email" }), "ana@example.com");
    await userEvent.type(canvas.getByLabelText("Password"), "sample-password");
    await userEvent.click(canvas.getByRole("button", { name: "Log in" }));
    await expect(args.onSubmit).toHaveBeenCalledWith({ email: "ana@example.com", password: "sample-password" });
  },
};

/** A press on "Log in" with both fields empty: each field gets its message, the focus moves to the email, and nothing is sent. */
export const EmptyFieldMessages: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Log in" }));
    await expect(canvas.getByText("Type your email.")).toBeVisible();
    await expect(canvas.getByText("Type your password.")).toBeVisible();
    await expect(canvas.getByRole("textbox", { name: "Email" })).toHaveFocus();
    await expect(args.onSubmit).not.toHaveBeenCalled();
  },
};

/** The keyboard: Tab moves between the fields, and the Enter key in a field sends the form. */
export const Keyboard: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("textbox", { name: "Email" }));
    await userEvent.keyboard("ana@example.com");
    await userEvent.tab();
    await expect(canvas.getByLabelText("Password")).toHaveFocus();
    await userEvent.keyboard("sample-password{Enter}");
    await expect(args.onSubmit).toHaveBeenCalledWith({ email: "ana@example.com", password: "sample-password" });
  },
};

/** The prop "pending": while the sign-in request runs, the button shows a spinner and a press sends nothing. */
export const Pending: Story = {
  args: { pending: true },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("button", { name: "Log in" })).toHaveAttribute("aria-busy", "true");
    await userEvent.click(canvas.getByRole("button", { name: "Log in" }));
    await expect(args.onSubmit).not.toHaveBeenCalled();
  },
};

/** The prop "error": the error of a failed sign-in, in an alert above the button. The fields keep what was typed. */
export const WithError: Story = {
  args: { error: "The email or the password is not correct." },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("alert")).toHaveTextContent("The email or the password is not correct.");
  },
};

/** The prop "passwordToggle": a button inside the password field shows the password, and a second press hides it. */
export const PasswordToggle: Story = {
  args: { passwordToggle: true },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.type(canvas.getByLabelText("Password"), "sample-password");
    await userEvent.click(canvas.getByRole("button", { name: "Show password" }));
    await expect(canvas.getByLabelText("Password")).toHaveAttribute("type", "text");
    await userEvent.click(canvas.getByRole("button", { name: "Hide password" }));
    await expect(canvas.getByLabelText("Password")).toHaveAttribute("type", "password");
    await expect(canvas.getByLabelText("Password")).toHaveValue("sample-password");
    await expect(args.onSubmit).not.toHaveBeenCalled();
    // Takes the focus away, so the story ends with the button at rest, without its focus ring.
    await userEvent.click(canvasElement);
  },
};

/** The prop "passwordToggle" after a press: the password is text, and the eye has a line across it. */
export const PasswordVisible: Story = {
  args: { passwordToggle: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(canvas.getByLabelText("Password"), "sample-password");
    await userEvent.click(canvas.getByRole("button", { name: "Show password" }));
    await expect(canvas.getByLabelText("Password")).toHaveAttribute("type", "text");
    // Takes the focus away, so the story ends with the button at rest, without its focus ring.
    await userEvent.click(canvasElement);
  },
};

/** The prop "labels": every text in the language of the app. */
export const OwnLabels: Story = {
  args: {
    labels: {
      email: "E-mail",
      password: "Senha",
      submit: "Entrar",
      emailRequired: "Digite o seu e-mail.",
      passwordRequired: "Digite a sua senha.",
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Entrar" }));
    await expect(canvas.getByText("Digite o seu e-mail.")).toBeVisible();
    await expect(canvas.getByText("Digite a sua senha.")).toBeVisible();
  },
};

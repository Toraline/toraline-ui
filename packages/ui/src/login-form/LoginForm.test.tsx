// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, test, vi } from "vitest";
import { LoginForm } from "./index";
import type { LoginFormLabels } from "./index";

afterEach(cleanup);

/** The texts of an app in another language, for the tests of "labels". */
const portugueseLabels: LoginFormLabels = {
  email: "E-mail",
  password: "Senha",
  submit: "Entrar",
  emailRequired: "Digite o seu e-mail.",
  passwordRequired: "Digite a sua senha.",
  showPassword: "Mostrar senha",
  hidePassword: "Ocultar senha",
};

const getEmail = () => screen.getByRole("textbox", { name: "Email" }) as HTMLInputElement;
// A password field has no ARIA role, so it is found by its label.
const getPassword = () => screen.getByLabelText("Password") as HTMLInputElement;
const getSubmit = () => screen.getByRole("button", { name: "Log in" });

describe("LoginForm", () => {
  test("is a form with an email field, a password field and a submit button, with the English texts", () => {
    const { container } = render(<LoginForm onSubmit={vi.fn()} />);
    const form = container.firstElementChild as HTMLElement;
    expect(form.tagName).toBe("FORM");
    expect(form.hasAttribute("novalidate")).toBe(true);
    expect(getEmail().getAttribute("type")).toBe("email");
    expect(getEmail().getAttribute("name")).toBe("email");
    expect(getEmail().getAttribute("autocomplete")).toBe("username");
    expect(getPassword().getAttribute("type")).toBe("password");
    expect(getPassword().getAttribute("name")).toBe("password");
    expect(getPassword().getAttribute("autocomplete")).toBe("current-password");
    expect(getSubmit().getAttribute("type")).toBe("submit");
    expect(screen.queryByRole("alert")).toBeNull();
  });

  test("labels: the app gives every text, in its language", async () => {
    const user = userEvent.setup();
    render(<LoginForm labels={portugueseLabels} onSubmit={vi.fn()} />);
    expect(screen.getByRole("textbox", { name: "E-mail" })).toBeDefined();
    expect(screen.getByLabelText("Senha")).toBeDefined();
    await user.click(screen.getByRole("button", { name: "Entrar" }));
    expect(screen.getByText("Digite o seu e-mail.")).toBeDefined();
    expect(screen.getByText("Digite a sua senha.")).toBeDefined();
  });

  test("labels: a text that is missing is the English text", () => {
    render(<LoginForm labels={{ submit: "Sign in" }} onSubmit={vi.fn()} />);
    expect(screen.getByRole("button", { name: "Sign in" })).toBeDefined();
    expect(getEmail()).toBeDefined();
    expect(getPassword()).toBeDefined();
  });

  test("a press on the button sends the email, with no space at its ends, and the password", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<LoginForm onSubmit={onSubmit} />);
    await user.type(getEmail(), " ana@example.com ");
    await user.type(getPassword(), "sample-password");
    await user.click(getSubmit());
    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit).toHaveBeenCalledWith({ email: "ana@example.com", password: "sample-password" });
  });

  test("keyboard: Tab moves between the fields and the button, and Enter in a field sends the form", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<LoginForm onSubmit={onSubmit} />);
    await user.tab();
    expect(document.activeElement).toBe(getEmail());
    await user.keyboard("ana@example.com");
    await user.tab();
    expect(document.activeElement).toBe(getPassword());
    await user.keyboard("sample-password");
    await user.tab();
    expect(document.activeElement).toBe(getSubmit());
    await user.click(getPassword());
    await user.keyboard("{Enter}");
    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit).toHaveBeenCalledWith({ email: "ana@example.com", password: "sample-password" });
  });

  test("empty fields: each one gets its message, linked to it, the focus moves to the first one, and nothing is sent", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<LoginForm onSubmit={onSubmit} />);
    await user.click(getSubmit());
    expect(onSubmit).not.toHaveBeenCalled();
    const emailMessage = screen.getByText("Type your email.");
    const passwordMessage = screen.getByText("Type your password.");
    expect(emailMessage.getAttribute("data-slot")).toBe("error");
    expect(getEmail().getAttribute("aria-invalid")).toBe("true");
    expect(getEmail().getAttribute("aria-describedby")).toBe(emailMessage.id);
    expect(getPassword().getAttribute("aria-invalid")).toBe("true");
    expect(getPassword().getAttribute("aria-describedby")).toBe(passwordMessage.id);
    expect(document.activeElement).toBe(getEmail());
  });

  test("an email of spaces only counts as empty", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<LoginForm onSubmit={onSubmit} />);
    await user.type(getEmail(), "   ");
    await user.type(getPassword(), "sample-password");
    await user.click(getSubmit());
    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByText("Type your email.")).toBeDefined();
  });

  test("only the password is empty: its message is shown, and the focus moves to it", async () => {
    const user = userEvent.setup();
    render(<LoginForm onSubmit={vi.fn()} />);
    await user.type(getEmail(), "ana@example.com");
    await user.click(getSubmit());
    expect(screen.queryByText("Type your email.")).toBeNull();
    expect(getEmail().hasAttribute("aria-invalid")).toBe(false);
    expect(screen.getByText("Type your password.")).toBeDefined();
    expect(document.activeElement).toBe(getPassword());
  });

  test("the message of a field goes away when the person fills it, and the next press sends the form", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<LoginForm onSubmit={onSubmit} />);
    await user.click(getSubmit());
    expect(screen.getByText("Type your email.")).toBeDefined();
    await user.type(getEmail(), "ana@example.com");
    expect(screen.queryByText("Type your email.")).toBeNull();
    await user.type(getPassword(), "sample-password");
    expect(screen.queryByText("Type your password.")).toBeNull();
    await user.click(getSubmit());
    expect(onSubmit).toHaveBeenCalledWith({ email: "ana@example.com", password: "sample-password" });
  });

  test("error: the text is an alert above the button, and the fields keep what was typed", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    const { rerender } = render(<LoginForm onSubmit={onSubmit} />);
    await user.type(getEmail(), "ana@example.com");
    await user.type(getPassword(), "wrong-password");
    await user.click(getSubmit());
    expect(onSubmit).toHaveBeenCalledTimes(1);

    rerender(<LoginForm onSubmit={onSubmit} error="The email or the password is not correct." />);
    const alert = screen.getByRole("alert");
    expect(alert.textContent).toBe("The email or the password is not correct.");
    expect(alert.getAttribute("data-slot")).toBe("alert");
    expect(alert.className.split(" ")).toEqual(
      expect.arrayContaining(["border-error", "bg-error", "text-error"]),
    );
    expect(alert.nextElementSibling).toBe(getSubmit());
    expect(getEmail().value).toBe("ana@example.com");
    expect(getPassword().value).toBe("wrong-password");
  });

  test("error: an empty text shows no alert", () => {
    render(<LoginForm onSubmit={vi.fn()} error="" />);
    expect(screen.queryByRole("alert")).toBeNull();
  });

  test("pending: the button is busy, a press and the Enter key send nothing, and the fields can still be typed in", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<LoginForm onSubmit={onSubmit} pending />);
    expect(getSubmit().getAttribute("aria-busy")).toBe("true");
    expect(getSubmit().querySelector('[data-slot="spinner"]')).not.toBeNull();
    await user.type(getEmail(), "ana@example.com");
    await user.type(getPassword(), "sample-password");
    expect(getEmail().value).toBe("ana@example.com");
    expect(getEmail().hasAttribute("readonly")).toBe(false);
    await user.click(getSubmit());
    expect(onSubmit).not.toHaveBeenCalled();
    await user.click(getPassword());
    await user.keyboard("{Enter}");
    expect(onSubmit).not.toHaveBeenCalled();
  });

  test("passwordToggle: without it, the password field has no button", () => {
    render(<LoginForm onSubmit={vi.fn()} />);
    expect(screen.getAllByRole("button")).toEqual([getSubmit()]);
    expect(getPassword().className).toBe(getEmail().className);
  });

  test("passwordToggle: a press shows the password, one more hides it, the text stays, and nothing is sent", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<LoginForm onSubmit={onSubmit} passwordToggle />);
    await user.type(getEmail(), "ana@example.com");
    await user.type(getPassword(), "sample-password");
    expect(getPassword().type).toBe("password");
    // Not "wrapper", the name of a field with an icon at its left side: a theme can style that one.
    expect(getPassword().parentElement?.getAttribute("data-slot")).toBe("password-wrapper");

    await user.click(screen.getByRole("button", { name: "Show password" }));
    expect(getPassword().type).toBe("text");
    expect(getPassword().value).toBe("sample-password");
    expect(getPassword().getAttribute("autocomplete")).toBe("current-password");
    expect(getPassword().getAttribute("spellcheck")).toBe("false");
    expect(screen.queryByRole("button", { name: "Show password" })).toBeNull();

    await user.click(screen.getByRole("button", { name: "Hide password" }));
    expect(getPassword().type).toBe("password");
    expect(getPassword().value).toBe("sample-password");
    expect(onSubmit).not.toHaveBeenCalled();
  });

  test("passwordToggle: a form with the password visible sends it", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<LoginForm onSubmit={onSubmit} passwordToggle />);
    await user.type(getEmail(), "ana@example.com");
    await user.click(screen.getByRole("button", { name: "Show password" }));
    await user.type(getPassword(), "sample-password{Enter}");
    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit).toHaveBeenCalledWith({ email: "ana@example.com", password: "sample-password" });
  });

  test("passwordToggle: Tab goes from the password to its button and then to the submit button, and Enter and Space press it", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<LoginForm onSubmit={onSubmit} passwordToggle />);
    await user.click(getPassword());
    await user.tab();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Show password" }));
    await user.keyboard("{Enter}");
    expect(getPassword().type).toBe("text");
    await user.keyboard(" ");
    expect(getPassword().type).toBe("password");
    await user.tab();
    expect(document.activeElement).toBe(getSubmit());
    expect(onSubmit).not.toHaveBeenCalled();
  });

  test("passwordToggle: the message of an empty password is linked to the field, which gets the focus", async () => {
    const user = userEvent.setup();
    render(<LoginForm onSubmit={vi.fn()} passwordToggle />);
    await user.type(getEmail(), "ana@example.com");
    await user.click(getSubmit());
    expect(getPassword().getAttribute("aria-invalid")).toBe("true");
    expect(getPassword().getAttribute("aria-describedby")).toBe(screen.getByText("Type your password.").id);
    expect(document.activeElement).toBe(getPassword());
  });

  test("passwordToggle: the app gives the two names of the button", async () => {
    const user = userEvent.setup();
    render(<LoginForm labels={portugueseLabels} onSubmit={vi.fn()} passwordToggle />);
    await user.click(screen.getByRole("button", { name: "Mostrar senha" }));
    expect(screen.getByRole("button", { name: "Ocultar senha" })).toBeDefined();
  });

  test("passwordToggle: labels of an app written before it still have the right type, and the button has its English names", async () => {
    const user = userEvent.setup();
    // The type check fails here if one of the two new texts becomes required.
    const olderLabels: LoginFormLabels = {
      email: "E-mail",
      password: "Senha",
      submit: "Entrar",
      emailRequired: "Digite o seu e-mail.",
      passwordRequired: "Digite a sua senha.",
    };
    const { rerender } = render(<LoginForm labels={olderLabels} onSubmit={vi.fn()} passwordToggle />);
    await user.click(screen.getByRole("button", { name: "Show password" }));
    expect(screen.getByRole("button", { name: "Hide password" })).toBeDefined();

    // A text that is undefined counts as missing: the button is never without a name.
    const undefinedLabels = { ...olderLabels, showPassword: undefined, hidePassword: undefined };
    rerender(<LoginForm labels={undefinedLabels} onSubmit={vi.fn()} passwordToggle />);
    await user.click(screen.getByRole("button", { name: "Hide password" }));
    expect(screen.getByRole("button", { name: "Show password" })).toBeDefined();
  });

  test("the parts have data-slot: email-field, password-field, alert and submit", () => {
    const { container } = render(<LoginForm onSubmit={vi.fn()} error="Not correct." />);
    const slots = [...container.querySelectorAll("form > [data-slot]")].map((part) =>
      part.getAttribute("data-slot"),
    );
    expect(slots).toEqual(["email-field", "password-field", "alert", "submit"]);
  });

  test("adds the app's className to the <form>, after the library's classes", () => {
    const { container } = render(<LoginForm onSubmit={vi.fn()} className="max-w-sm gap-2" />);
    const classes = (container.firstElementChild as HTMLElement).className.split(" ");
    expect(classes.slice(-2)).toEqual(["max-w-sm", "gap-2"]);
    // The app's "gap-2" replaces the library's "gap-4". The other classes of the library stay.
    expect(classes).not.toContain("gap-4");
    expect(classes).toContain("flex-col");
  });

  test("passes other attributes to the <form>, and ref points to it", () => {
    const ref = createRef<HTMLFormElement>();
    render(<LoginForm ref={ref} onSubmit={vi.fn()} id="login" aria-label="Login" />);
    const form = screen.getByRole("form", { name: "Login" });
    expect(form.id).toBe("login");
    expect(ref.current).toBe(form);
  });

  test("renders on the server: the first render, with empty fields and no message", () => {
    const html = renderToString(<LoginForm onSubmit={vi.fn()} />);
    expect(html).toMatch(/^<form noValidate="" class="[^"]+">/);
    expect(html).toContain('type="email"');
    expect(html).toContain('type="password"');
    expect(html).toContain('type="submit"');
    expect(html).not.toContain('role="alert"');
  });
});

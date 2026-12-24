"use client";

import { useRef, useState } from "react";
import type { ChangeEvent, ComponentProps, FormEvent, ReactNode } from "react";
import { Button } from "../button/Button.js";
import { Field } from "../field/Field.js";
import { classNames } from "../shared/class-names.js";
import { TextInput } from "../text-input/TextInput.js";
import { PasswordInput } from "./PasswordInput.js";

/*
 * The classes are the ones of the LoginForm of the portfolio monorepo and of
 * the boilerplate (packages/ui/src/components/login-form.tsx): the parts
 * 16 pixels apart, one above the other, and the error of a failed sign-in as a
 * box in the error colors.
 */

const formClass = "flex flex-col gap-4 font-body";

/** The error of a failed sign-in: a box with a border, in the error colors. */
const alertClass = "m-0 rounded-md border border-error bg-error p-3 text-error";

/** The texts of the form. An app gives its own in the prop "labels". */
export type LoginFormLabels = {
  /** The name of the email field. */
  email: string;
  /** The name of the password field. */
  password: string;
  /** The text of the button that sends the form. */
  submit: string;
  /** The message under the email field when it is empty. */
  emailRequired: string;
  /** The message under the password field when it is empty. */
  passwordRequired: string;
  /** With "passwordToggle": the name, for a screen reader, of the button that shows the password. When missing: "Show password". */
  showPassword?: string;
  /** With "passwordToggle": the name, for a screen reader, of the button that hides the password. When missing: "Hide password". */
  hidePassword?: string;
};

/** The texts of the form in English. */
const defaultLabels: Required<LoginFormLabels> = {
  email: "Email",
  password: "Password",
  submit: "Log in",
  emailRequired: "Type your email.",
  passwordRequired: "Type your password.",
  showPassword: "Show password",
  hidePassword: "Hide password",
};

/** What the form sends: the email with no space at its ends, and the password as typed. */
export type LoginFormCredentials = {
  email: string;
  password: string;
};

export type LoginFormProps = Omit<ComponentProps<"form">, "onSubmit"> & {
  /** The texts. Each one that is missing is the English text. */
  labels?: Partial<LoginFormLabels>;
  /**
   * The error of a failed sign-in, for example "The email or the password is
   * not correct." It is shown above the button, in a region a screen reader
   * reads at once. The fields keep what the person typed.
   */
  error?: ReactNode;
  /** true while the sign-in request runs: the button shows a spinner, and a press or the Enter key sends nothing. */
  pending?: boolean;
  /**
   * Shows a button with an eye inside the password field, at the right side: a
   * press shows the password as text, and one more press hides it again.
   */
  passwordToggle?: boolean;
  /** Called with the email and the password when both fields are filled. */
  onSubmit: (credentials: LoginFormCredentials) => void;
};

/**
 * The form of a login page: an email field, a password field and one button.
 *
 * - It is a real <form> built from Field, TextInput and Button, so it works
 *   with the keyboard only: Tab moves between the fields, Enter sends the form.
 * - A press on the button with an empty field sends nothing: the empty field
 *   gets its message from "labels", linked to it, and the focus moves to the
 *   first empty field.
 * - With "passwordToggle", a button inside the password field shows and hides
 *   the password. It never sends the form.
 * - "className", every other prop and "ref" go to the <form>.
 */
export function LoginForm({
  labels: givenLabels,
  error,
  pending = false,
  passwordToggle = false,
  onSubmit,
  className,
  ...formProps
}: LoginFormProps) {
  const labels = { ...defaultLabels, ...givenLabels };
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  // true after a press on the button with an empty field: each empty field then shows its message.
  const [showMissing, setShowMissing] = useState(false);
  const emailField = useRef<HTMLInputElement>(null);
  const passwordField = useRef<HTMLInputElement>(null);

  const emailMissing = email.trim() === "";
  const passwordMissing = password === "";
  const hasError = error !== undefined && error !== null && error !== false && error !== "";

  const passwordInputProps = {
    ref: passwordField,
    name: "password",
    autoComplete: "current-password",
    required: true,
    value: password,
    onChange: (event: ChangeEvent<HTMLInputElement>) => setPassword(event.target.value),
  };

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (emailMissing || passwordMissing) {
      setShowMissing(true);
      const firstEmptyField = emailMissing ? emailField : passwordField;
      firstEmptyField.current?.focus();
      return;
    }
    onSubmit({ email: email.trim(), password });
  }

  return (
    <form {...formProps} noValidate onSubmit={handleSubmit} className={classNames(formClass, className)}>
      <Field
        label={labels.email}
        error={showMissing && emailMissing ? labels.emailRequired : undefined}
        data-slot="email-field"
      >
        <TextInput
          ref={emailField}
          type="email"
          name="email"
          autoComplete="username"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
      </Field>
      <Field
        label={labels.password}
        error={showMissing && passwordMissing ? labels.passwordRequired : undefined}
        data-slot="password-field"
      >
        {passwordToggle ? (
          <PasswordInput
            {...passwordInputProps}
            showLabel={labels.showPassword ?? defaultLabels.showPassword}
            hideLabel={labels.hidePassword ?? defaultLabels.hidePassword}
          />
        ) : (
          <TextInput {...passwordInputProps} type="password" />
        )}
      </Field>
      {hasError ? (
        <p role="alert" className={alertClass} data-slot="alert">
          {error}
        </p>
      ) : null}
      <Button type="submit" loading={pending} className="self-start" data-slot="submit">
        {labels.submit}
      </Button>
    </form>
  );
}

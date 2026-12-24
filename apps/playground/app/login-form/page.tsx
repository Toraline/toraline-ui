"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import { LoginForm } from "@toraline.tech/ui";
import { ThemeToggle } from "@toraline.tech/ui/theme";

/**
 * The route /login-form: the form of a login page, with every state. Press
 * the theme button to see it in the other theme. The page is a Client
 * Component, because "onSubmit" is a function and the first form holds state.
 * Every value on this page is made up.
 */

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-8 rounded-xl border border-default bg-surface p-4">
      <h2 className="font-heading text-xl font-semibold">{title}</h2>
      <div className="mt-4 max-w-sm">{children}</div>
    </section>
  );
}

/** A form that behaves as in an app: pending for 1.5 seconds, then the error of a failed sign-in. */
function WorkingExample() {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | undefined>(undefined);
  return (
    <LoginForm
      pending={pending}
      error={error}
      onSubmit={() => {
        setError(undefined);
        setPending(true);
        window.setTimeout(() => {
          setPending(false);
          setError("The email or the password is not correct.");
        }, 1500);
      }}
    />
  );
}

export default function LoginFormPage() {
  return (
    <main className="mx-auto max-w-3xl p-8">
      <h1 className="font-heading text-3xl font-semibold text-brand">LoginForm</h1>
      <p className="mt-4">
        The form of a login page: an email field, a password field and one button. Press the button
        with an empty field to see its message.
      </p>
      <p className="mt-2">
        <a className="text-brand underline" href="/">
          Back to the first page
        </a>
      </p>
      <ThemeToggle className="mt-4" />

      <Section title="Working example: pending, then an error">
        <WorkingExample />
      </Section>

      <Section title="Empty">
        <LoginForm onSubmit={() => {}} />
      </Section>

      <Section title="Pending">
        <LoginForm pending onSubmit={() => {}} />
      </Section>

      <Section title="With an error">
        <LoginForm error="The email or the password is not correct." onSubmit={() => {}} />
      </Section>

      <Section title="With a button that shows the password">
        <LoginForm passwordToggle onSubmit={() => {}} />
      </Section>

      <Section title="With own labels">
        <LoginForm
          labels={{
            email: "E-mail",
            password: "Senha",
            submit: "Entrar",
            emailRequired: "Digite o seu e-mail.",
            passwordRequired: "Digite a sua senha.",
          }}
          onSubmit={() => {}}
        />
      </Section>
    </main>
  );
}

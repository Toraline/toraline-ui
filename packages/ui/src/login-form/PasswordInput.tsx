"use client";

import { useState } from "react";
import { IconButton } from "../icon-button/IconButton.js";
import { classNames } from "../shared/class-names.js";
import type { IconComponent } from "../shared/icon.js";
import { TextInput } from "../text-input/TextInput.js";
import type { TextInputProps } from "../text-input/TextInput.js";

/** An eye. The shape is the icon "eye" of Lucide (https://lucide.dev, ISC license). */
const EyeIcon: IconComponent = (props) => (
  <svg
    {...props}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);

/** An eye with a line across it. The shape is the icon "eye-off" of Lucide (https://lucide.dev, ISC license). */
const EyeOffIcon: IconComponent = (props) => (
  <svg
    {...props}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49" />
    <path d="M14.084 14.158a3 3 0 0 1-4.242-4.242" />
    <path d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143" />
    <path d="m2 2 20 20" />
  </svg>
);

/**
 * The room for the button at the right side of the field, so that a long
 * password does not go under it. "-ms-reveal" is the button of Microsoft Edge
 * that shows a password: it is hidden, so there are never two.
 */
const inputClass = "pr-12 lg:pr-10 [&::-ms-reveal]:hidden";

/**
 * The button: 4 pixels from the edges of the field, so 40 pixels in the field
 * of 48 pixels of a small screen, and 32 pixels in the field of 40 pixels from
 * the breakpoint "lg".
 */
const toggleClass = "absolute top-1/2 right-1 -translate-y-1/2 lg:size-8";

type PasswordInputProps = Omit<TextInputProps, "type" | "size" | "icon"> & {
  /** The name of the button while the password is hidden. */
  showLabel: string;
  /** The name of the button while the password is visible. */
  hideLabel: string;
};

/**
 * A password field with a button inside it that shows the password as text,
 * and hides it again. The password is hidden at the start. Every other prop
 * and "ref" go to the <input>.
 *
 * The <div> around them is not named "wrapper", as the one of a TextInput with
 * an icon: a theme can move the text of that one to the right of its icon.
 */
export function PasswordInput({ showLabel, hideLabel, className, ...inputProps }: PasswordInputProps) {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <div className="relative w-full" data-slot="password-wrapper">
      <TextInput
        // Without these 3, a browser corrects or checks the spelling of a password that is shown as text.
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        {...inputProps}
        type={isVisible ? "text" : "password"}
        className={classNames(inputClass, className)}
      />
      <IconButton
        icon={isVisible ? EyeOffIcon : EyeIcon}
        aria-label={isVisible ? hideLabel : showLabel}
        onClick={() => setIsVisible(!isVisible)}
        className={toggleClass}
        data-slot="password-toggle"
      />
    </div>
  );
}

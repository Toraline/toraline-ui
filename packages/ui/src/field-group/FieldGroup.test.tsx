// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, test } from "vitest";
import { RadioCard } from "../radio-card/index";
import { FieldGroup, fieldGroupLayouts } from "./index";

afterEach(cleanup);

const option = <RadioCard name="delivery" label="Delivery" />;
const slot = (name: string) => document.querySelector(`[data-slot="${name}"]`) as HTMLElement;

describe("FieldGroup", () => {
  test("is a <fieldset> named by its <legend>, with the options inside", () => {
    render(<FieldGroup legend="How do you want to get it?">{option}</FieldGroup>);
    const group = screen.getByRole("group", { name: "How do you want to get it?" });
    expect(group.tagName).toBe("FIELDSET");
    expect(group.firstElementChild?.tagName).toBe("LEGEND");
    expect(slot("options").contains(screen.getByRole("radio"))).toBe(true);
    expect(group.hasAttribute("aria-describedby")).toBe(false);
  });

  test("hideLegend: the name is only for a screen reader", () => {
    render(
      <FieldGroup legend="State of the order" hideLegend>
        {option}
      </FieldGroup>,
    );
    expect(screen.getByRole("group", { name: "State of the order" })).toBeDefined();
    expect(slot("legend").className).toBe("sr-only");
  });

  test("the first layout is the default, and each layout places the options in its own way", () => {
    expect(fieldGroupLayouts).toEqual(["stack", "wrap", "scroll"]);
    const { rerender } = render(<FieldGroup legend="Delivery">{option}</FieldGroup>);
    expect(slot("options").className).toContain("flex-col");
    rerender(
      <FieldGroup legend="Delivery" layout="wrap">
        {option}
      </FieldGroup>,
    );
    expect(slot("options").className).toContain("flex-wrap");
    rerender(
      <FieldGroup legend="Delivery" layout="scroll">
        {option}
      </FieldGroup>,
    );
    expect(slot("options").className).toContain("overflow-x-auto");
  });

  test("the hint describes the group", () => {
    render(
      <FieldGroup legend="Delivery" hint="You can change it later.">
        {option}
      </FieldGroup>,
    );
    expect(slot("hint").textContent).toBe("You can change it later.");
    expect(screen.getByRole("group").getAttribute("aria-describedby")).toBe(slot("hint").id);
  });

  test("the error message takes the place of the hint, after the aria-describedby of the app", () => {
    render(
      <FieldGroup legend="Delivery" hint="You can change it later." error="Choose one." aria-describedby="cost">
        {option}
      </FieldGroup>,
    );
    expect(slot("hint")).toBeNull();
    expect(slot("error").textContent).toBe("Choose one.");
    expect(screen.getByRole("group").getAttribute("aria-describedby")).toBe(`cost ${slot("error").id}`);
  });

  test("disabled: every option is disabled", () => {
    render(
      <FieldGroup legend="Delivery" disabled>
        {option}
      </FieldGroup>,
    );
    expect(screen.getByRole("radio").matches(":disabled")).toBe(true);
  });

  test("className, other props and ref go to the <fieldset>", () => {
    const ref = createRef<HTMLFieldSetElement>();
    render(
      <FieldGroup ref={ref} legend="Delivery" className="mt-4" id="delivery">
        {option}
      </FieldGroup>,
    );
    expect(ref.current).toBe(screen.getByRole("group"));
    expect(ref.current?.id).toBe("delivery");
    expect(ref.current?.className.split(" ").at(-1)).toBe("mt-4");
  });

  test("renders on the server", () => {
    expect(renderToString(<FieldGroup legend="Delivery">{option}</FieldGroup>)).toMatch(/^<fieldset /);
  });
});

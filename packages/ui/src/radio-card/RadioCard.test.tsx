// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef, useState } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, test, vi } from "vitest";
import { RadioCard } from "./index";

afterEach(cleanup);

const radio = (name: string) => screen.getByRole("radio", { name }) as HTMLInputElement;

describe("RadioCard", () => {
  test("is a real radio button inside a <label>, named by its title and described by its short text", () => {
    const { container } = render(
      <RadioCard name="delivery" value="ship" label="Delivery" hint="We send it to your address" />,
    );
    const root = container.firstElementChild as HTMLElement;
    const input = radio("Delivery");
    expect(root.tagName).toBe("LABEL");
    expect(root.contains(input)).toBe(true);
    expect(input.type).toBe("radio");
    expect(input.name).toBe("delivery");
    expect(input.value).toBe("ship");
    const hint = root.querySelector('[data-slot="hint"]') as HTMLElement;
    expect(hint.textContent).toBe("We send it to your address");
    expect(input.getAttribute("aria-describedby")).toBe(hint.id);
  });

  test("without a short text, nothing describes it", () => {
    const { container } = render(<RadioCard name="delivery" label="Delivery" />);
    expect(container.querySelector('[data-slot="hint"]')).toBeNull();
    expect(radio("Delivery").hasAttribute("aria-describedby")).toBe(false);
  });

  test("keeps the aria-describedby of the app, before the short text", () => {
    render(<RadioCard name="delivery" label="Delivery" hint="Short text" aria-describedby="cost" />);
    expect(radio("Delivery").getAttribute("aria-describedby")).toMatch(/^cost .+-hint$/);
  });

  test("a press on the short text selects it, and only one card of a name is selected", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <>
        <RadioCard name="delivery" value="ship" label="Delivery" defaultChecked />
        <RadioCard name="delivery" value="pickup" label="Pick up" hint="At the shop" onChange={onChange} />
      </>,
    );
    await user.click(screen.getByText("At the shop"));
    expect(radio("Pick up").checked).toBe(true);
    expect(radio("Delivery").checked).toBe(false);
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  test("keyboard: Tab goes to the selected card, and an arrow key selects the next one", async () => {
    const user = userEvent.setup();
    render(
      <>
        <RadioCard name="delivery" value="ship" label="Delivery" defaultChecked />
        <RadioCard name="delivery" value="pickup" label="Pick up" />
      </>,
    );
    await user.tab();
    expect(document.activeElement).toBe(radio("Delivery"));
    await user.keyboard("{ArrowDown}");
    expect(document.activeElement).toBe(radio("Pick up"));
    expect(radio("Pick up").checked).toBe(true);
  });

  test("checked and onChange control it from the app", async () => {
    const user = userEvent.setup();
    function Controlled() {
      const [value, setValue] = useState("ship");
      return ["ship", "pickup"].map((option) => (
        <RadioCard
          key={option}
          name="delivery"
          label={option}
          value={option}
          checked={value === option}
          onChange={(event) => setValue(event.target.value)}
        />
      ));
    }
    render(<Controlled />);
    await user.click(radio("pickup"));
    expect(radio("pickup").checked).toBe(true);
    expect(radio("ship").checked).toBe(false);
  });

  test("disabled: it cannot get the focus or be selected", async () => {
    const user = userEvent.setup();
    render(<RadioCard name="delivery" label="Delivery" disabled />);
    await user.click(screen.getByText("Delivery"));
    expect(radio("Delivery").checked).toBe(false);
    await user.tab();
    expect(document.activeElement).not.toBe(radio("Delivery"));
  });

  test("className goes to the <label>, after the library's classes; ref and other props go to the <input>", () => {
    const ref = createRef<HTMLInputElement>();
    const { container } = render(
      <RadioCard ref={ref} name="delivery" label="Delivery" id="ship" required className="p-6" />,
    );
    const classes = (container.firstElementChild as HTMLElement).className.split(" ");
    expect(classes.at(-1)).toBe("p-6");
    expect(classes).not.toContain("p-4");
    expect(ref.current).toBe(radio("Delivery"));
    expect(ref.current?.id).toBe("ship");
    expect(ref.current?.required).toBe(true);
  });

  test("renders on the server", () => {
    expect(renderToString(<RadioCard name="delivery" label="Delivery" />)).toMatch(/^<label class="[^"]+"><input /);
  });
});

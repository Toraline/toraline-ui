// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, test, vi } from "vitest";
import { ChoiceChip, choiceChipTypes } from "./index";

afterEach(cleanup);

const isChecked = (name: string) => (screen.getByLabelText(name) as HTMLInputElement).checked;

describe("ChoiceChip", () => {
  test.each(choiceChipTypes)('with type "%s" it is that native control, named by its text', (type) => {
    const { container } = render(<ChoiceChip type={type} name="kind" value="flowers" label="Flowers" />);
    const input = screen.getByRole(type, { name: "Flowers" }) as HTMLInputElement;
    expect(container.firstElementChild?.tagName).toBe("LABEL");
    expect(input.type).toBe(type);
    expect(input.name).toBe("kind");
    expect(input.value).toBe("flowers");
  });

  test("radio: only one chip of a name is chosen, with a press or an arrow key", async () => {
    const user = userEvent.setup();
    render(
      <>
        <ChoiceChip type="radio" name="kind" label="All" defaultChecked />
        <ChoiceChip type="radio" name="kind" label="Flowers" />
      </>,
    );
    await user.click(screen.getByText("Flowers"));
    expect([isChecked("All"), isChecked("Flowers")]).toEqual([false, true]);
    await user.keyboard("{ArrowLeft}");
    expect([isChecked("All"), isChecked("Flowers")]).toEqual([true, false]);
  });

  test("checkbox: any number is chosen, and Space changes the one with the focus", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <>
        <ChoiceChip type="checkbox" label="Flowers" defaultChecked />
        <ChoiceChip type="checkbox" label="Vases" onChange={onChange} />
      </>,
    );
    await user.tab();
    await user.tab();
    await user.keyboard(" ");
    expect([isChecked("Flowers"), isChecked("Vases")]).toEqual([true, true]);
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  test("disabled: a press changes nothing", async () => {
    const user = userEvent.setup();
    render(<ChoiceChip type="checkbox" label="Flowers" disabled />);
    await user.click(screen.getByText("Flowers"));
    expect(isChecked("Flowers")).toBe(false);
  });

  test("className goes to the <label>, after the library's classes; ref and other props go to the <input>", () => {
    const ref = createRef<HTMLInputElement>();
    const { container } = render(
      <ChoiceChip ref={ref} type="checkbox" label="Flowers" id="flowers" className="px-6" />,
    );
    const classes = (container.firstElementChild as HTMLElement).className.split(" ");
    expect(classes.at(-1)).toBe("px-6");
    expect(classes).not.toContain("px-4");
    expect(ref.current).toBe(screen.getByRole("checkbox"));
    expect(ref.current?.id).toBe("flowers");
  });

  test("renders on the server", () => {
    expect(renderToString(<ChoiceChip type="radio" label="All" />)).toMatch(/^<label class="[^"]+"><input /);
  });
});

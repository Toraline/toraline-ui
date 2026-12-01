// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef, useState } from "react";
import { afterEach, describe, expect, test, vi } from "vitest";
import { ListSelect } from "./index";
import type { ListSelectOption, ListSelectProps } from "./index";

afterEach(cleanup);

const options: ListSelectOption[] = [
  { value: "", label: "All topics" },
  { value: "ai", label: "AI" },
  { value: "career", label: "Career" },
  { value: "css", label: "CSS" },
  { value: "games", label: "Games" },
];

type SingleProps = Partial<Omit<ListSelectProps, "onChange" | "value">> & { onChange?: (value: string) => void };

/** A select with one value that keeps its value, as a page does. */
function Single({ onChange, ...props }: SingleProps) {
  const [value, setValue] = useState("");
  return (
    <ListSelect
      label="Topic"
      options={options}
      {...props}
      value={value}
      onChange={(next) => {
        setValue(next);
        onChange?.(next);
      }}
    />
  );
}

type MultipleProps = Partial<Omit<ListSelectProps, "onChange" | "value" | "multiple">> & {
  onChange?: (values: string[]) => void;
};

/** A select with several values that keeps its values. */
function Multiple({ onChange, ...props }: MultipleProps) {
  const [value, setValue] = useState<string[]>([]);
  return (
    <ListSelect
      multiple
      label="Topics"
      options={options.slice(1)}
      labels={{ placeholder: "All topics", count: (count) => `${count} topics` }}
      {...props}
      value={value}
      onChange={(next) => {
        setValue(next);
        onChange?.(next);
      }}
    />
  );
}

function control(name = "Topic") {
  return screen.getByRole("combobox", { name });
}

/** The text of the row that the keys are on. */
function activeRow(name = "Topic"): string | null | undefined {
  const id = control(name).getAttribute("aria-activedescendant");
  return id ? document.getElementById(id)?.textContent : null;
}

describe("ListSelect with one value", () => {
  test("is a combobox with its label, shows the chosen value, and its list is closed", () => {
    render(<Single />);
    expect(control().getAttribute("aria-expanded")).toBe("false");
    expect(control().getAttribute("aria-haspopup")).toBe("listbox");
    expect(control().textContent).toBe("All topics");
    expect(screen.queryByRole("listbox")).toBeNull();
  });

  test("shows the placeholder when no choice has the value, in English and in the app's language", () => {
    const { rerender } = render(<ListSelect label="Topic" options={options.slice(1)} value="" onChange={() => {}} />);
    expect(control().textContent).toBe("Choose…");
    rerender(
      <ListSelect
        label="Topic"
        options={options.slice(1)}
        value=""
        onChange={() => {}}
        labels={{ placeholder: "Escolha…" }}
      />,
    );
    expect(control().textContent).toBe("Escolha…");
  });

  test("opens with a click: a listbox with one option per choice, the chosen one marked", async () => {
    const user = userEvent.setup();
    render(<Single />);

    await user.click(control());

    expect(control().getAttribute("aria-expanded")).toBe("true");
    const list = screen.getByRole("listbox", { name: "Topic" });
    expect(control().getAttribute("aria-controls")).toBe(list.id);
    const rows = within(list).getAllByRole("option");
    expect(rows.map((row) => row.textContent)).toEqual(["All topics", "AI", "Career", "CSS", "Games"]);
    expect(rows.map((row) => row.getAttribute("aria-selected"))).toEqual(["true", "false", "false", "false", "false"]);
    expect(list.getAttribute("data-side")).toBe("bottom");
  });

  test("chooses a row with a click, tells the page, shows the value and closes", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Single onChange={onChange} />);

    await user.click(control());
    await user.click(screen.getByRole("option", { name: "Games" }));

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith("games");
    expect(control().textContent).toBe("Games");
    expect(control().getAttribute("aria-expanded")).toBe("false");
  });

  test.each(["{Enter}", "[Space]", "{ArrowDown}", "{ArrowUp}"])("opens with the key %s, on the chosen row", async (key) => {
    const user = userEvent.setup();
    render(<Single />);
    control().focus();

    await user.keyboard(key);

    expect(control().getAttribute("aria-expanded")).toBe("true");
    expect(activeRow()).toBe("All topics");
  });

  test("moves over the rows with the arrows, Home and End, and stops at both ends", async () => {
    const user = userEvent.setup();
    render(<Single />);
    control().focus();
    await user.keyboard("{ArrowDown}");

    await user.keyboard("{ArrowDown}");
    expect(activeRow()).toBe("AI");
    await user.keyboard("{ArrowDown}");
    expect(activeRow()).toBe("Career");
    await user.keyboard("{ArrowUp}");
    expect(activeRow()).toBe("AI");
    await user.keyboard("{End}");
    expect(activeRow()).toBe("Games");
    await user.keyboard("{ArrowDown}");
    expect(activeRow()).toBe("Games");
    await user.keyboard("{Home}");
    expect(activeRow()).toBe("All topics");
    await user.keyboard("{ArrowUp}");
    expect(activeRow()).toBe("All topics");
  });

  test("opens on the last row with End", async () => {
    const user = userEvent.setup();
    render(<Single />);
    control().focus();

    await user.keyboard("{End}");

    expect(control().getAttribute("aria-expanded")).toBe("true");
    expect(activeRow()).toBe("Games");
  });

  test("chooses the row with Enter and with Space, closes, and keeps the focus", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Single onChange={onChange} />);
    control().focus();

    await user.keyboard("{ArrowDown}{ArrowDown}{Enter}");
    expect(onChange).toHaveBeenLastCalledWith("ai");
    expect(control().getAttribute("aria-expanded")).toBe("false");
    expect(document.activeElement).toBe(control());

    await user.keyboard("[Space]");
    // It opens on the chosen row.
    expect(activeRow()).toBe("AI");
    await user.keyboard("{ArrowDown}[Space]");
    expect(onChange).toHaveBeenLastCalledWith("career");
  });

  test("closes with Escape, keeps the focus and changes nothing", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Single onChange={onChange} />);
    control().focus();
    await user.keyboard("{ArrowDown}{ArrowDown}");

    await user.keyboard("{Escape}");

    expect(control().getAttribute("aria-expanded")).toBe("false");
    expect(document.activeElement).toBe(control());
    expect(onChange).not.toHaveBeenCalled();
  });

  test("closes with Tab and when the focus leaves, and chooses nothing", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <>
        <Single onChange={onChange} />
        <button type="button">After</button>
      </>,
    );
    control().focus();
    await user.keyboard("{ArrowDown}{ArrowDown}");

    await user.tab();
    expect(control().getAttribute("aria-expanded")).toBe("false");
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "After" }));

    control().focus();
    await user.keyboard("{ArrowDown}");
    expect(control().getAttribute("aria-expanded")).toBe("true");
    // A click outside takes the focus from the control.
    fireEvent.blur(control());
    expect(control().getAttribute("aria-expanded")).toBe("false");
    expect(onChange).not.toHaveBeenCalled();
  });

  test("goes to the row that starts with a typed letter, with no difference of capital letters or accents, and to the next one when the letter is typed again", () => {
    vi.useFakeTimers();
    try {
      render(<Single options={[...options, { value: "etica", label: "Ética" }]} />);
      control().focus();
      const type = (key: string) => fireEvent.keyDown(control(), { key });

      type("c");
      expect(control().getAttribute("aria-expanded")).toBe("true");
      expect(activeRow()).toBe("Career");

      // After a pause, the same letter goes to the next row with that letter.
      vi.advanceTimersByTime(600);
      type("C");
      expect(activeRow()).toBe("CSS");

      // Two letters typed fast are one word.
      vi.advanceTimersByTime(600);
      type("g");
      type("a");
      expect(activeRow()).toBe("Games");

      // An accent makes no difference.
      vi.advanceTimersByTime(600);
      type("e");
      expect(activeRow()).toBe("Ética");
    } finally {
      vi.useRealTimers();
    }
  });

  test("does not take the focus from the control when a row is pressed", async () => {
    const user = userEvent.setup();
    render(<Single />);
    await user.click(control());

    const pressed = fireEvent.mouseDown(screen.getByRole("listbox"));

    // The press was stopped: fireEvent gives false for a stopped event.
    expect(pressed).toBe(false);
  });

  test("opens the list above the control when the window has no room under it", async () => {
    const user = userEvent.setup();
    render(<Single />);
    // The control is near the bottom of a window 768 pixels high (the height jsdom gives).
    vi.spyOn(control(), "getBoundingClientRect").mockReturnValue({
      top: 700,
      bottom: 740,
      left: 0,
      right: 200,
      width: 200,
      height: 40,
      x: 0,
      y: 700,
      toJSON: () => ({}),
    });

    await user.click(control());

    expect(screen.getByRole("listbox").getAttribute("data-side")).toBe("top");
  });

  test("adds the app's className to the outermost element, after the library's classes", () => {
    const { container } = render(<Single className="mt-4 gap-4" />);
    const root = container.querySelector('[data-slot="list-select"]') as HTMLElement;
    const classes = root.className.split(" ");
    expect(classes.slice(-2)).toEqual(["mt-4", "gap-4"]);
    // The app's "gap-4" replaces the library's "gap-1.5". The other classes of the library stay.
    expect(classes).not.toContain("gap-1.5");
    expect(classes).toContain("relative");
  });

  test("passes other attributes to the control, and ref points to it", () => {
    const ref = createRef<HTMLDivElement>();
    render(<Single ref={ref} id="topic" title="The topic of the talk" />);
    const element = screen.getByTitle("The topic of the talk");
    expect(element).toBe(control());
    expect(element.id).toBe("topic");
    expect(ref.current).toBe(element);
  });
});

describe("ListSelect with several values", () => {
  test("shows the placeholder when nothing is chosen, and no button to clear", () => {
    render(<Multiple />);
    expect(control("Topics").textContent).toBe("All topics");
    expect(screen.queryByRole("button", { name: "Clear" })).toBeNull();
  });

  test("marks the list as one with several choices, adds and removes a choice, and stays open", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Multiple onChange={onChange} />);
    await user.click(control("Topics"));
    expect(screen.getByRole("listbox").getAttribute("aria-multiselectable")).toBe("true");

    await user.click(screen.getByRole("option", { name: "Games" }));
    expect(onChange).toHaveBeenLastCalledWith(["games"]);
    expect(control("Topics").getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByRole("option", { name: "Games" }).getAttribute("aria-selected")).toBe("true");

    // The values keep the order of the choices, not the order of the clicks.
    await user.click(screen.getByRole("option", { name: "AI" }));
    expect(onChange).toHaveBeenLastCalledWith(["ai", "games"]);

    await user.click(screen.getByRole("option", { name: "Games" }));
    expect(onChange).toHaveBeenLastCalledWith(["ai"]);
    expect(control("Topics").getAttribute("aria-expanded")).toBe("true");
  });

  test("chooses with the keyboard: Space and Enter add a row and the list stays open", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Multiple onChange={onChange} />);
    control("Topics").focus();

    await user.keyboard("{ArrowDown}[Space]{ArrowDown}{Enter}");

    expect(onChange).toHaveBeenLastCalledWith(["ai", "career"]);
    expect(control("Topics").getAttribute("aria-expanded")).toBe("true");
    await user.keyboard("{Escape}");
    expect(control("Topics").getAttribute("aria-expanded")).toBe("false");
  });

  test("shows the names of 1 or 2 choices, and a count for more", async () => {
    const user = userEvent.setup();
    render(<Multiple />);
    await user.click(control("Topics"));

    await user.click(screen.getByRole("option", { name: "AI" }));
    expect(control("Topics").textContent).toBe("AI");
    await user.click(screen.getByRole("option", { name: "Games" }));
    expect(control("Topics").textContent).toBe("AI, Games");
    await user.click(screen.getByRole("option", { name: "CSS" }));
    expect(control("Topics").textContent).toBe("3 topics");
  });

  test("removes every choice with the button to clear, in English and in the app's language", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const { rerender } = render(<Multiple onChange={onChange} />);
    await user.click(control("Topics"));
    await user.click(screen.getByRole("option", { name: "AI" }));

    await user.click(screen.getByRole("button", { name: "Clear" }));

    expect(onChange).toHaveBeenLastCalledWith([]);
    expect(control("Topics").textContent).toBe("All topics");
    expect(screen.queryByRole("button", { name: "Clear" })).toBeNull();

    rerender(<Multiple onChange={onChange} labels={{ placeholder: "Todos os temas", clear: "Limpar" }} />);
    await user.click(control("Topics"));
    await user.click(screen.getByRole("option", { name: "AI" }));
    expect(screen.getByRole("button", { name: "Limpar" })).toBeTruthy();
  });
});

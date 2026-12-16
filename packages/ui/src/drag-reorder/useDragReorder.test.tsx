// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, test, vi } from "vitest";
import { DragHandle, applyOrder, dragRowClass, moveKey, useDragReorder } from "./index";

afterEach(cleanup);

describe("moveKey", () => {
  test("puts the row in the place of the target, up or down", () => {
    expect(moveKey([1, 2, 3, 4], 4, 2)).toEqual([1, 4, 2, 3]);
    expect(moveKey([1, 2, 3, 4], 1, 3)).toEqual([2, 3, 1, 4]);
  });

  test("returns the same array when nothing moves", () => {
    const keys = [1, 2];
    expect(moveKey(keys, 1, 1)).toBe(keys);
    expect(moveKey(keys, 1, 9)).toBe(keys);
    expect(moveKey(keys, 9, 1)).toBe(keys);
  });
});

describe("applyOrder", () => {
  test("reorders a filtered part of the items in the positions it has", () => {
    const items = ["A", "B", "C", "D"].map((name, index) => ({ id: index + 1, name }));
    const names = applyOrder(items, (item) => item.id, [4, 2]).map((item) => item.name);
    expect(names).toEqual(["A", "D", "C", "B"]);
  });
});

/** A fake of the data of a drag: jsdom has no DataTransfer. */
function dataTransfer() {
  return { effectAllowed: "", dropEffect: "", setData: vi.fn(), setDragImage: vi.fn() };
}

/** Two lists with a handle in each row, as a screen of an app has them. */
function Lists({ onReorder }: { onReorder: (list: string, keys: number[]) => void }) {
  const drag = useDragReorder<number>(onReorder);
  const lists = { drinks: [1, 2, 3], food: [4, 5] };
  return (
    <>
      {Object.entries(lists).map(([list, keys]) => (
        <ul key={list} aria-label={list}>
          {keys.map((key) => (
            <li key={key} {...drag.rowProps(list, key, keys)} className={dragRowClass} data-testid={`row-${key}`}>
              <DragHandle label={`row ${key}`} {...drag.handleProps(list, key)} />
              {key}
            </li>
          ))}
        </ul>
      ))}
    </>
  );
}

const row = (key: number) => screen.getByTestId(`row-${key}`);
const handle = (key: number) => screen.getByTitle(`Drag row ${key}`);

describe("useDragReorder", () => {
  test("the handle starts the drag with the data Firefox needs and the row as the image", () => {
    render(<Lists onReorder={() => undefined} />);
    const data = dataTransfer();
    fireEvent.dragStart(handle(3), { dataTransfer: data });
    expect(data.effectAllowed).toBe("move");
    expect(data.setData).toHaveBeenCalledWith("text/plain", "3");
    expect(data.setDragImage).toHaveBeenCalledWith(row(3), 16, 16);
    expect(row(3).getAttribute("data-dragging")).toBe("true");
    expect(row(1).getAttribute("data-dragging")).toBeNull();
  });

  test("the row under the pointer is marked, and a drop puts the dragged row in its place", () => {
    const onReorder = vi.fn();
    render(<Lists onReorder={onReorder} />);
    fireEvent.dragStart(handle(3), { dataTransfer: dataTransfer() });
    const over = dataTransfer();
    fireEvent.dragOver(row(1), { dataTransfer: over });
    expect(over.dropEffect).toBe("move");
    expect(row(1).getAttribute("data-drag-over")).toBe("true");
    expect(row(3).getAttribute("data-drag-over")).toBeNull();

    fireEvent.drop(row(1), { dataTransfer: dataTransfer() });
    expect(onReorder).toHaveBeenCalledWith("drinks", [3, 1, 2]);
    // After the drop the marks are gone.
    expect(row(1).getAttribute("data-drag-over")).toBeNull();
    expect(row(3).getAttribute("data-dragging")).toBeNull();
  });

  test("the dragged row is not marked as the drop target, and a drop on itself changes nothing", () => {
    const onReorder = vi.fn();
    render(<Lists onReorder={onReorder} />);
    fireEvent.dragStart(handle(2), { dataTransfer: dataTransfer() });
    fireEvent.dragOver(row(2), { dataTransfer: dataTransfer() });
    expect(row(2).getAttribute("data-drag-over")).toBeNull();
    fireEvent.drop(row(2), { dataTransfer: dataTransfer() });
    expect(onReorder).not.toHaveBeenCalled();
  });

  test("a row of another list takes no drop", () => {
    const onReorder = vi.fn();
    render(<Lists onReorder={onReorder} />);
    fireEvent.dragStart(handle(3), { dataTransfer: dataTransfer() });
    const over = dataTransfer();
    fireEvent.dragOver(row(4), { dataTransfer: over });
    expect(over.dropEffect).toBe("");
    expect(row(4).getAttribute("data-drag-over")).toBeNull();
    fireEvent.drop(row(4), { dataTransfer: dataTransfer() });
    expect(onReorder).not.toHaveBeenCalled();
    // The drag of the first list goes on.
    expect(row(3).getAttribute("data-dragging")).toBe("true");
  });

  test("the end of a drag with no drop removes the marks", () => {
    render(<Lists onReorder={() => undefined} />);
    fireEvent.dragStart(handle(3), { dataTransfer: dataTransfer() });
    fireEvent.dragOver(row(1), { dataTransfer: dataTransfer() });
    fireEvent.dragEnd(handle(3), { dataTransfer: dataTransfer() });
    expect(row(1).getAttribute("data-drag-over")).toBeNull();
    expect(row(3).getAttribute("data-dragging")).toBeNull();
  });

  test("dragRowClass selects the marked rows by their attributes", () => {
    expect(dragRowClass.split(" ")).toEqual([
      "data-[drag-over=true]:bg-selected",
      "data-[drag-over=true]:outline-2",
      "data-[drag-over=true]:-outline-offset-2",
      "data-[drag-over=true]:outline-focus",
      "data-[dragging=true]:opacity-75",
    ]);
  });
});

"use client";

import { useState } from "react";
import { DataGrid, DragHandle, MoveButtons, dragRowClass, moveKey, useDragReorder } from "@toraline.tech/ui";
import type { DataGridColumn } from "@toraline.tech/ui";

/**
 * The examples of a reorder: a list and a DataGrid whose rows can be moved
 * with a drag (DragHandle and useDragReorder) or with the buttons
 * (MoveButtons). This file is a Client Component because the order of the
 * rows is state, and the hook uses state.
 */

type Product = { id: number; name: string; category: string };

const products: Product[] = [
  { id: 1, name: "Pão de queijo", category: "Bakery" },
  { id: 2, name: "Espresso coffee", category: "Drinks" },
  { id: 3, name: "Carrot cake", category: "Bakery" },
  { id: 4, name: "Orange juice", category: "Drinks" },
];

const columns: DataGridColumn<Product>[] = [
  { id: "name", header: "Product", cell: (product) => product.name },
  { id: "category", header: "Category", cell: (product) => product.category },
];

/** The order of the rows, and the function that puts them in a new order. */
function useRows() {
  const [rows, setRows] = useState(products);
  const ids = rows.map((product) => product.id);
  function reorder(_list: string, nextIds: number[]) {
    setRows(nextIds.map((id) => rows.find((product) => product.id === id) as Product));
  }
  return { rows, ids, reorder };
}

/** A list with a handle and the buttons in each row. "disabled" disables the drag and the buttons. */
export function ReorderableList({ disabled = false }: { disabled?: boolean }) {
  const { rows, ids, reorder } = useRows();
  const drag = useDragReorder<number>(reorder);
  return (
    <ol aria-label="Products" className="mt-4 max-w-md divide-y divide-subtle rounded-md border border-default bg-surface">
      {rows.map((product, index) => (
        <li
          key={product.id}
          {...(disabled ? {} : drag.rowProps("products", product.id, ids))}
          className={`flex items-center gap-2 px-3 py-1.5 text-sm text-primary ${dragRowClass}`}
        >
          <DragHandle label={product.name} disabled={disabled} {...drag.handleProps("products", product.id)} />
          <span className="flex-1">{product.name}</span>
          <MoveButtons
            label={product.name}
            previous={ids[index - 1]}
            next={ids[index + 1]}
            disabled={disabled}
            onMove={(target) => reorder("products", moveKey(ids, product.id, target))}
          />
        </li>
      ))}
    </ol>
  );
}

/** A DataGrid whose rows can be reordered: the hook's props in "rowProps", the handle and the buttons in "rowActions". */
export function ReorderableGrid() {
  const { rows, ids, reorder } = useRows();
  const drag = useDragReorder<number>(reorder);
  return (
    <div className="mt-4">
      <DataGrid
        caption="Products"
        columns={columns}
        rows={rows}
        getRowKey={(product) => product.id}
        getRowLabel={(product) => product.name}
        locale="en"
        rowProps={(product) => ({ ...drag.rowProps("products", product.id, ids), className: dragRowClass })}
        rowActions={(product) => {
          const index = ids.indexOf(product.id);
          return (
            <div className="flex items-center justify-end gap-1">
              <DragHandle label={product.name} {...drag.handleProps("products", product.id)} />
              <MoveButtons
                label={product.name}
                previous={ids[index - 1]}
                next={ids[index + 1]}
                onMove={(target) => reorder("products", moveKey(ids, product.id, target))}
              />
            </div>
          );
        }}
      />
    </div>
  );
}

/** The buttons alone, in each state. */
export function MoveButtonsStates() {
  return (
    <div className="mt-4 flex flex-wrap items-center gap-6">
      <span className="flex items-center gap-2 text-sm">
        Middle row
        <MoveButtons label="Espresso coffee" previous={1} next={3} onMove={() => undefined} />
      </span>
      <span className="flex items-center gap-2 text-sm">
        First row
        <MoveButtons label="Pão de queijo" next={2} onMove={() => undefined} />
      </span>
      <span className="flex items-center gap-2 text-sm">
        Last row
        <MoveButtons label="Orange juice" previous={3} onMove={() => undefined} />
      </span>
      <span className="flex items-center gap-2 text-sm">
        Disabled
        <MoveButtons label="Carrot cake" previous={2} next={4} disabled onMove={() => undefined} />
      </span>
      <span className="flex items-center gap-2 text-sm">
        In Portuguese
        <MoveButtons
          label="Café espresso"
          previous={1}
          next={3}
          onMove={() => undefined}
          labels={{
            moveUp: (label) => `Subir ${label}`,
            moveDown: (label) => `Descer ${label}`,
            moveUpTitle: "Subir uma posição",
            moveDownTitle: "Descer uma posição",
            movedUp: (label) => `${label} subiu uma posição`,
            movedDown: (label) => `${label} desceu uma posição`,
          }}
        />
      </span>
    </div>
  );
}

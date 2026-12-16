"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import { FilterBuilder, applyFilter, emptyFilter } from "@toraline.tech/ui";
import type { FilterBuilderProps, FilterCondition, FilterField, FilterGroup } from "@toraline.tech/ui";

/**
 * FilterBuilder holds no state: the app keeps the filter and gives it back
 * in "value". The fields have functions, so this file is a Client Component.
 */

type Product = { name: string; price: number | null; category: string; active: boolean; tags: string[] };

const products: Product[] = [
  { name: "Pão de queijo", price: 6.5, category: "bakery", active: true, tags: ["gluten free"] },
  { name: "Espresso coffee", price: 5, category: "drinks", active: true, tags: [] },
  { name: "Orange juice", price: 9, category: "drinks", active: false, tags: ["vegan"] },
  { name: "Carrot cake", price: null, category: "bakery", active: true, tags: ["vegan"] },
  { name: "Chicken pie", price: 12, category: "savory", active: true, tags: [] },
];

const fields: FilterField<Product>[] = [
  { id: "name", label: "Name", type: "text", value: (product) => product.name },
  { id: "price", label: "Price", type: "number", value: (product) => product.price },
  {
    id: "category",
    label: "Category",
    type: "enum",
    options: [
      { value: "bakery", label: "Bakery" },
      { value: "drinks", label: "Drinks" },
      { value: "savory", label: "Savory" },
    ],
    value: (product) => product.category,
  },
  { id: "active", label: "Active", type: "boolean", value: (product) => product.active },
  { id: "tags", label: "Tags", type: "list", value: (product) => product.tags },
];

const condition = (patch: Partial<FilterCondition>): FilterCondition => ({
  kind: "condition",
  field: "name",
  op: "contains",
  value: "",
  not: false,
  ...patch,
});

const group = (patch: Partial<FilterGroup>): FilterGroup => ({ ...emptyFilter(), ...patch });

const portugueseLabels: FilterBuilderProps<Product>["labels"] = {
  button: (count) => (count > 0 ? `Filtros (${count})` : "Filtros"),
  buttonName: (count) => (count > 0 ? `Filtros avançados, ${count} condições` : "Filtros avançados"),
  filter: "Filtro",
  group: (position) => `Grupo ${position}`,
  not: "NÃO",
  negateFilter: "Negar todo o filtro",
  negateGroup: "Negar grupo",
  negateCondition: "Negar condição",
  join: "Combinar condições",
  joinGroup: "Combinar condições do grupo",
  joinAll: "Todas as condições (E)",
  joinAny: "Qualquer condição (OU)",
  removeGroup: "Remover grupo",
  removeCondition: "Remover condição",
  noConditions: "Nenhuma condição. Adicione uma para filtrar a lista.",
  addCondition: "Condição",
  addGroup: "Grupo",
  field: "Característica",
  operator: "Operador",
  value: "Valor",
  valuePlaceholder: "Valor",
  numberPlaceholder: "0",
  yes: "Sim",
  no: "Não",
  unknownField: (fieldId) => `Característica desconhecida "${fieldId}" (ignorada)`,
  operators: {
    text: { contains: "contém", eq: "é igual a", starts: "começa com", empty: "está vazio" },
    number: { eq: "=", gt: ">", gte: "≥", lt: "<", lte: "≤", empty: "está vazio" },
    enum: { is: "é" },
    boolean: { is: "é" },
    list: { has: "contém", empty: "está vazio" },
  },
  hint: "O filtro fica no endereço da página: salve o link para voltar a ele.",
  clear: "Limpar filtros",
};

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="mt-4">
      <h3 className="text-sm text-secondary">{label}</h3>
      <div className="mt-2 flex flex-wrap items-center gap-3">{children}</div>
    </div>
  );
}

/** One filter builder with its state, and the products that pass its filter. */
function Example({
  label,
  start = emptyFilter(),
  ...props
}: Partial<FilterBuilderProps<Product>> & { label: string; start?: FilterGroup }) {
  const [value, setValue] = useState(start);
  const rows = applyFilter(products, value, props.fields ?? fields);
  return (
    <Row label={label}>
      <FilterBuilder fields={fields} {...props} value={value} onChange={setValue} />
      <p className="text-sm/5 text-secondary">
        {rows.length} of {products.length} products: {rows.map((product) => product.name).join(", ") || "none"}
      </p>
    </Row>
  );
}

export function FilterBuilderExamples() {
  return (
    <>
      <Example label="No condition (press the button to open the panel)" />
      <Example
        label="One condition of each kind of field: text, number, enum, boolean, list"
        start={group({
          children: [
            condition({ field: "name", op: "contains", value: "o" }),
            condition({ field: "price", op: "lte", value: "9" }),
            condition({ field: "category", op: "is", value: "drinks" }),
            condition({ field: "active", op: "is", value: "true" }),
            condition({ field: "tags", op: "empty" }),
          ],
        })}
      />
      <Example
        label="Groups, with NOT on a group and on a condition"
        start={group({
          children: [
            condition({ field: "active", op: "is", value: "true" }),
            group({
              join: "or",
              not: true,
              children: [
                condition({ field: "category", op: "is", value: "drinks" }),
                condition({ field: "price", op: "empty", not: true }),
              ],
            }),
          ],
        })}
      />
      <Example label="maxDepth 0: only conditions" maxDepth={0} start={group({ children: [condition({})] })} />
      <Example label="No field: the buttons that add are disabled" fields={[]} />
      <Example
        label="A condition on an unknown field"
        start={group({ children: [condition({ field: "color", op: "is", value: "red" })] })}
      />
      <Example label="Disabled" disabled />
      <Example
        label="The texts of Intraweb, in Portuguese (labels)"
        labels={portugueseLabels}
        start={group({ children: [condition({ field: "price", op: "gt", value: "5" })] })}
      />
      <Example label="No hint (labels.hint null)" labels={{ hint: null }} start={group({ children: [condition({})] })} />
      <Example label="Panel aligned to the left (align)" align="left" />
    </>
  );
}

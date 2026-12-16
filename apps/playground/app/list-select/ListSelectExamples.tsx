"use client";

import { useState } from "react";
import { ListSelect, MultiSelectList } from "@toraline.tech/ui";
import type { ListSelectOption } from "@toraline.tech/ui";

/*
 * The examples of ListSelect and MultiSelectList. They are in a Client
 * Component file, because both components are controlled: the page keeps the
 * chosen values and gives a function "onChange".
 */

const topics: ListSelectOption[] = [
  { value: "ai", label: "AI" },
  { value: "career", label: "Career and getting started" },
  { value: "javascript-react", label: "JavaScript and React" },
  { value: "front-end", label: "Front-end craft" },
  { value: "games", label: "Games" },
  { value: "foundations", label: "Foundations" },
];

const allTopics: ListSelectOption[] = [{ value: "", label: "All topics" }, ...topics];

const suppliers: ListSelectOption<number>[] = [
  { value: 1, label: "Açaí do Norte" },
  { value: 2, label: "Bananas Silva" },
  { value: 3, label: "Café Serrano" },
  { value: 4, label: "Doces da Vovó" },
  { value: 5, label: "Frutas do Vale" },
];

/** A select with one value. With "withoutAll" no choice has the value "", so the control shows the placeholder. */
export function OneValueExample({ withoutAll = false }: { withoutAll?: boolean }) {
  const [value, setValue] = useState("");
  return (
    <ListSelect
      label="Topic"
      options={withoutAll ? topics : allTopics}
      value={value}
      onChange={setValue}
      className="w-72"
    />
  );
}

/** A select with several values. "language" chooses the texts. */
export function SeveralValuesExample({
  initial = [],
  language = "en",
}: {
  initial?: string[];
  language?: "en" | "pt-BR";
}) {
  const [value, setValue] = useState<string[]>(initial);
  const labels =
    language === "pt-BR"
      ? { placeholder: "Todos os temas", count: (count: number) => `${count} temas`, clear: "Limpar" }
      : { placeholder: "All topics", count: (count: number) => `${count} topics` };
  return (
    <ListSelect
      multiple
      label={language === "pt-BR" ? "Temas" : "Topics"}
      options={topics}
      value={value}
      onChange={setValue}
      labels={labels}
      className="w-72"
    />
  );
}

/** A list of checkboxes with a search field. "language" chooses the texts. */
export function MultiSelectListExample({
  initial = [],
  disabled = false,
  empty = false,
  language = "en",
}: {
  initial?: number[];
  disabled?: boolean;
  empty?: boolean;
  language?: "en" | "pt-BR";
}) {
  const [selected, setSelected] = useState<number[]>(initial);
  const label = language === "pt-BR" ? "Fornecedores do insumo" : "Suppliers of the ingredient";
  return (
    <div className="w-full max-w-md space-y-2">
      <p className="text-sm font-medium text-strong">
        {language === "pt-BR" ? "Fornecedores" : "Suppliers"}{" "}
        <span className="font-normal text-tertiary">
          {language === "pt-BR" ? "(de quem compramos direto)" : "(we buy from them directly)"}
        </span>
      </p>
      <MultiSelectList
        label={label}
        options={empty ? [] : suppliers}
        selected={selected}
        onChange={setSelected}
        disabled={disabled}
        labels={
          language === "pt-BR"
            ? {
                search: (name) => `Buscar em ${name.toLocaleLowerCase("pt-BR")}`,
                searchPlaceholder: "Buscar…",
                selectedCount: (count) => `${count} marcados`,
                empty: "Nenhum fornecedor cadastrado.",
                noResults: "Nenhum resultado para a busca.",
              }
            : undefined
        }
      />
    </div>
  );
}

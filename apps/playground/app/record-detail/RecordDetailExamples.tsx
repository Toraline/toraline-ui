"use client";

import { useId, useState } from "react";
import Link from "next/link";
import { Pencil, Trash2 } from "lucide-react";
import {
  ActionMenu,
  BackToListLink,
  Button,
  Field,
  ListWithDetail,
  RecordDetail,
  RecordDetailActions,
  StatusBadge,
  TextInput,
  isPlainClick,
  useInRecordDetail,
} from "@toraline.tech/ui";

/**
 * The examples of RecordDetail that need the browser: the form with its save
 * button in the header, the close button, and the table whose links open the
 * detail next to it. This file is a Client Component. The links go through
 * the Link of Next.js ("linkComponent").
 */

const products = [
  { id: 1, name: "Whole milk", category: "Dairy" },
  { id: 2, name: "Wheat flour", category: "Grains" },
  { id: 3, name: "Brown sugar", category: "Sugars" },
];

/** The main form of a record: the save button is in RecordDetailActions, with form={id}. */
function ProductForm() {
  const formId = useId();
  const inDetail = useInRecordDetail();
  const [saved, setSaved] = useState(false);
  return (
    <form
      id={formId}
      className="grid gap-4 sm:grid-cols-2"
      onSubmit={(event) => {
        event.preventDefault();
        setSaved(true);
      }}
    >
      <Field label="Name">
        <TextInput name="name" defaultValue="Whole milk" />
      </Field>
      <Field label="Category">
        <TextInput name="category" defaultValue="Dairy" />
      </Field>
      <RecordDetailActions className="sm:col-span-2">
        {saved ? (
          <p role="status" className="text-sm text-success">
            Product saved.
          </p>
        ) : null}
        {inDetail ? null : (
          <Button variant="ghost" onClick={() => setSaved(false)}>
            Cancel
          </Button>
        )}
        <Button type="submit" form={formId} size={inDetail ? "sm" : "md"}>
          Save
        </Button>
      </RecordDetailActions>
    </form>
  );
}

/** The table with the detail of the open record next to it, as a screen of Intraweb. */
export function ListWithDetailExample() {
  const [openId, setOpenId] = useState<number | null>(1);
  const open = products.find((product) => product.id === openId);
  return (
    <ListWithDetail
      className="mt-4"
      detail={
        open ? (
          <RecordDetail
            key={open.id}
            mode="panel"
            title={open.name}
            status={<StatusBadge label="Active" variant="success" />}
            fullPageHref={`/record-detail#page-${open.id}`}
            linkComponent={Link}
            onClose={() => setOpenId(null)}
            actions={
              <ActionMenu
                trigger="button"
                aria-label={`Actions of ${open.name}`}
                items={[
                  { key: "edit", label: "Edit", icon: Pencil, onSelect: () => undefined },
                  { key: "delete", label: "Delete", icon: Trash2, onSelect: () => undefined },
                ]}
              >
                Actions
              </ActionMenu>
            }
          >
            <ProductForm />
          </RecordDetail>
        ) : null
      }
    >
      <table className="w-full rounded-xl bg-surface text-sm shadow-card">
        <caption className="sr-only">Products</caption>
        <thead>
          <tr className="border-b border-default text-left text-xs font-medium text-tertiary">
            <th scope="col" className="px-4 py-2">
              Name
            </th>
            <th scope="col" className="px-4 py-2">
              Category
            </th>
          </tr>
        </thead>
        <tbody>
          {products.map((product) => (
            <tr
              key={product.id}
              aria-current={product.id === openId ? "true" : undefined}
              className="aria-[current=true]:bg-selected"
            >
              <td className="px-4 py-2">
                <Link
                  href={`/record-detail#page-${product.id}`}
                  className="font-medium text-strong hover:text-brand hover:underline"
                  onClick={(event) => {
                    // A plain press opens the detail next to the table. Ctrl, Cmd or Shift lets the browser follow the link.
                    if (isPlainClick(event)) {
                      event.preventDefault();
                      setOpenId(product.id);
                    }
                  }}
                >
                  {product.name}
                </Link>
              </td>
              <td className="px-4 py-2 text-body">{product.category}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </ListWithDetail>
  );
}

/** The record's own page: the link "Back to the table" above the detail, with the form inside. */
export function PageExample() {
  return (
    <div className="mt-4 space-y-3">
      <BackToListLink href="/record-detail" linkComponent={Link} />
      <RecordDetail
        mode="page"
        title="Whole milk"
        status={<StatusBadge label="Active" variant="success" />}
        actions={
          <ActionMenu
            trigger="button"
            aria-label="Actions of Whole milk"
            items={[{ key: "edit", label: "Edit", icon: Pencil, onSelect: () => undefined }]}
          >
            Actions
          </ActionMenu>
        }
      >
        <ProductForm />
      </RecordDetail>
    </div>
  );
}

/** RecordDetailActions outside a RecordDetail: a row at the end of the form, with "Cancel" and "Save". */
export function FormOutsideADetailExample() {
  return (
    <div className="mt-4 rounded-xl bg-surface p-5 shadow-card">
      <ProductForm />
    </div>
  );
}

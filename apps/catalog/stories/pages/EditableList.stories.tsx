import { useId, useRef, useState } from "react";
import type { ComponentProps, FormEvent, ReactNode } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import {
  Bell,
  CalendarDays,
  CheckCircle2,
  Copy,
  MessageSquarePlus,
  PanelRight,
  Plus,
  Power,
  Scissors,
  Trash2,
  Users,
} from "lucide-react";
import {
  ActionMenu,
  AppShell,
  Button,
  CloseButton,
  DataGrid,
  DecimalInput,
  DeleteOverlay,
  DragHandle,
  EmptyState,
  Field,
  IconButton,
  ListWithDetail,
  MarkdownEditor,
  Modal,
  ModuleShell,
  MoveButtons,
  RecordDetail,
  RecordDetailActions,
  Select,
  Sidebar,
  Skeleton,
  SkeletonGroup,
  StatusBadge,
  TextInput,
  Textarea,
  Toggle,
  TopBar,
  decimalToInput,
  dragRowClass,
  findActiveNavItem,
  isPlainClick,
  moveKey,
  parseDecimalInput,
  useDragReorder,
  useInRecordDetail,
} from "@toraline.tech/ui";
import type { DataGridCellValue, DataGridColumn, DataGridRowChanges, ModuleApp, NavSection } from "@toraline.tech/ui";
import { formatPrice, professionals, serviceCategories, services as sampleServices } from "./editable-list-data";
import type { Service } from "./editable-list-data";

/** The day the page writes as the day of a change. The demo has no clock. */
const today = "2026-12-01";

// The frame of the app: the menu, the top bar and the header of the module.

/** The menu of the app: the pages of the studio. The page of this story is "Services" of the module "Catalog". */
const sections: NavSection[] = [
  {
    id: "general",
    label: "General",
    items: [
      { id: "agenda", href: "/agenda", label: "Agenda", icon: CalendarDays },
      { id: "clients", href: "/clients", label: "Clients", icon: Users },
    ],
  },
  {
    id: "catalog",
    label: "Catalog",
    items: [
      {
        id: "catalog-module",
        href: "/catalog",
        label: "Catalog",
        icon: Scissors,
        children: [
          { href: "/catalog/services", label: "Services" },
          { href: "/catalog/packages", label: "Packages" },
          { href: "/catalog/prices", label: "Price lists" },
        ],
      },
    ],
  },
];

/** The apps of the module "Catalog", for the header of ModuleShell. */
const catalogApps: ModuleApp[] = [
  {
    href: "/catalog/services",
    label: "Services",
    description: "What the studio offers, with the price and the time of each service.",
  },
  { href: "/catalog/packages", label: "Packages", description: "Several services sold as one." },
  { href: "/catalog/prices", label: "Price lists" },
];

const currentPath = "/catalog/services";

/** The logo of the app: a pair of scissors, drawn with the color of the text. */
function Logo({
  className,
  "aria-hidden": ariaHidden,
}: {
  className?: string;
  "aria-hidden"?: boolean | "true" | "false";
}) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className} aria-hidden={ariaHidden}>
      <circle cx="6" cy="6" r="3" />
      <circle cx="6" cy="18" r="3" />
      <path d="M20 4 8.1 15.9M14.5 14.5 20 20M8.1 8.1 12 12" />
    </svg>
  );
}

/** The catalog has no routes: a press on a link of the menu does nothing. */
function StaticLink(anchorProps: ComponentProps<"a">) {
  return <a {...anchorProps} onClick={(event) => event.preventDefault()} />;
}

/** The actions of the app, at the bottom of the menu and at the right of the top bar. */
const appActions = (
  <>
    <IconButton icon={MessageSquarePlus} size="sm" aria-label="Send feedback" />
    <IconButton icon={Bell} size="sm" aria-label="Notifications" />
  </>
);

/** The frame of the page: AppShell with the Sidebar, the TopBar and the ModuleShell. "actions" is the main button of the page. */
function Frame({ actions, children }: { actions?: ReactNode; children: ReactNode }) {
  const activeItem = findActiveNavItem(sections, currentPath);
  return (
    <AppShell
      sidebar={
        <Sidebar
          sections={sections}
          currentPath={currentPath}
          linkComponent={StaticLink}
          logo={Logo}
          footer={(open) => <div className={open ? "flex gap-1" : "flex flex-col gap-1"}>{appActions}</div>}
        />
      }
      topBar={<TopBar moduleLabel={activeItem?.label} pageLabel="Services" action={appActions} />}
    >
      <ModuleShell moduleLabel="Catalog" apps={catalogApps} currentPath={currentPath} actions={actions}>
        {children}
      </ModuleShell>
    </AppShell>
  );
}

// The form of one service.

const categoryOptions = serviceCategories.map((category) => ({ value: category, label: category }));

/** A new service, before the person types: the first category, 30 minutes, active. */
const blankService: Service = {
  id: 0,
  name: "",
  category: serviceCategories[0],
  professional: "",
  price: 0,
  durationMinutes: 30,
  active: true,
  note: "",
  description: "",
  updatedAt: today,
};

type ServiceFormProps = {
  /** The service edited. Missing: a new service. */
  service?: Service;
  /** Called with the service and its new values after the checks pass. */
  onSave: (service: Service) => void;
  /** Called by the button "Cancel". The button is shown only outside a RecordDetail. */
  onCancel?: () => void;
};

type ServiceFormErrors = { name?: string; price?: string; duration?: string };

/**
 * The form of a service, as the forms of Intraweb write it: Field around
 * each control, and the save button in RecordDetailActions. Inside a
 * RecordDetail the button goes to the header, outside (the dialog "New
 * service") it is a row at the end of the form with "Cancel".
 */
function ServiceForm({ service = blankService, onSave, onCancel }: ServiceFormProps) {
  const formId = useId();
  const professionalsListId = useId();
  const descriptionId = useId();
  const inDetail = useInRecordDetail();
  const isNew = service.id === 0;
  const [name, setName] = useState(service.name);
  const [category, setCategory] = useState(service.category);
  const [priceText, setPriceText] = useState(isNew ? "" : decimalToInput(service.price));
  const [durationText, setDurationText] = useState(String(service.durationMinutes));
  const [professional, setProfessional] = useState(service.professional);
  const [active, setActive] = useState(service.active);
  const [note, setNote] = useState(service.note);
  const [description, setDescription] = useState(service.description);
  const [errors, setErrors] = useState<ServiceFormErrors>({});

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const price = parseDecimalInput(priceText);
    const duration = Number(durationText);
    const nextErrors: ServiceFormErrors = {};
    if (name.trim() === "") {
      nextErrors.name = "The name is required.";
    }
    if (price === null || Number.isNaN(price) || price < 0) {
      nextErrors.price = "The price must be a number, for example 120,00.";
    }
    if (durationText.trim() === "" || !Number.isInteger(duration) || duration <= 0) {
      nextErrors.duration = "The duration must be a whole number of minutes.";
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0 || price === null) {
      return;
    }
    onSave({
      ...service,
      name: name.trim(),
      category,
      professional: professional.trim(),
      price,
      durationMinutes: duration,
      active,
      note,
      description,
      updatedAt: today,
    });
  }

  const sectionTitleClass = "font-heading text-sm/5 font-semibold text-primary";

  return (
    <form id={formId} className="grid gap-6" onSubmit={submit} noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        {/* Gap "Heading": the title of a section of the form is an <h3> by hand. */}
        <h3 className={`${sectionTitleClass} sm:col-span-2`}>Details</h3>
        <Field label="Name" error={errors.name}>
          <TextInput name="name" value={name} onChange={(event) => setName(event.target.value)} />
        </Field>
        <Field label="Category">
          <Select
            name="category"
            options={categoryOptions}
            value={category}
            onChange={(event) => setCategory(event.target.value)}
          />
        </Field>
        <Field label="Price" hint="In reais, with a comma for the decimals." error={errors.price}>
          <DecimalInput name="price" value={priceText} onChange={(event) => setPriceText(event.target.value)} />
        </Field>
        <Field label="Duration" hint="In minutes." error={errors.duration}>
          <TextInput
            name="duration"
            inputMode="numeric"
            value={durationText}
            onChange={(event) => setDurationText(event.target.value)}
          />
        </Field>
        {/* Gap "Combobox": a text field with the <datalist> of the browser, which suggests the names of the team. */}
        <Field label="Professional" hint="Start typing to see the team.">
          <TextInput
            name="professional"
            list={professionalsListId}
            autoComplete="off"
            value={professional}
            onChange={(event) => setProfessional(event.target.value)}
          />
        </Field>
        <datalist id={professionalsListId}>
          {professionals.map((person) => (
            <option key={person} value={person} />
          ))}
        </datalist>
        <div className="flex items-center sm:pt-7">
          <Toggle name="active" label="Active" checked={active} onChange={(event) => setActive(event.target.checked)} />
        </div>
      </div>
      <div className="grid gap-4">
        <h3 className={sectionTitleClass}>Texts</h3>
        <Field label="Internal note" optional hint="For the team. It is not shown to the client.">
          <Textarea name="note" rows={2} value={note} onChange={(event) => setNote(event.target.value)} />
        </Field>
        <Field id={descriptionId} label="Description" hint="Shown to the client on the page of the service.">
          <MarkdownEditor name="description" rows={6} value={description} onChange={setDescription} />
        </Field>
      </div>
      <RecordDetailActions>
        {inDetail || onCancel === undefined ? null : (
          <Button variant="ghost" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button type="submit" form={formId} size={inDetail ? "sm" : "md"}>
          {isNew ? "Create" : "Save"}
        </Button>
      </RecordDetailActions>
    </form>
  );
}

// The record with a new value, as the API of an app would return it.

/** The service with the new value of one cell of the grid. A value the app refuses throws, and the grid shows the message. */
function withCellValue(service: Service, columnId: string, value: DataGridCellValue): Service {
  switch (columnId) {
    case "category":
      return { ...service, category: String(value), updatedAt: today };
    case "duration": {
      const minutes = Number(String(value).trim());
      if (String(value).trim() === "" || !Number.isInteger(minutes) || minutes <= 0) {
        throw new Error("The duration must be a whole number of minutes.");
      }
      return { ...service, durationMinutes: minutes, updatedAt: today };
    }
    case "price": {
      const price = parseDecimalInput(String(value));
      if (price === null || Number.isNaN(price) || price < 0) {
        throw new Error("The price must be a number, for example 120,00.");
      }
      return { ...service, price, updatedAt: today };
    }
    case "active":
      return { ...service, active: value === true, updatedAt: today };
    default:
      return service;
  }
}

/** The service with the changed cells of its row, from the mode "Edit table". */
function withRowChanges(service: Service, changes: DataGridRowChanges): Service {
  return Object.entries(changes).reduce(
    (changedService, [columnId, value]) => withCellValue(changedService, columnId, value),
    service,
  );
}

// The page.

type ServicesPageProps = {
  /** The services the page starts with. The page edits a copy in its state. */
  initialServices: Service[];
  /** true while the services load: the blocks of the page as Skeleton. */
  loading?: boolean;
  /** The id of the service whose detail is open when the page opens. */
  openId?: number | null;
  /** The id of the service whose delete confirmation is open when the page opens. */
  deleteId?: number | null;
};

/**
 * The screen "table with the detail at the side" of Intraweb: the services of
 * the studio in a DataGrid, the detail of the open service next to it in a
 * RecordDetail, a dialog that creates a service, and a dialog that asks before a delete.
 */
function ServicesPage({
  initialServices,
  loading = false,
  openId: firstOpenId = null,
  deleteId: firstDeleteId = null,
}: ServicesPageProps) {
  const [services, setServices] = useState(initialServices);
  const [openId, setOpenId] = useState<number | null>(firstOpenId);
  const [deleteId, setDeleteId] = useState<number | null>(firstDeleteId);
  const [isNewOpen, setIsNewOpen] = useState(false);
  // Grows after each change made in the grid, so the form of the open service shows the new values.
  const [gridRevision, setGridRevision] = useState(0);
  // The text of the toast. A new text replaces the one shown.
  const [toast, setToast] = useState<string | null>(null);
  const newButtonRef = useRef<HTMLButtonElement>(null);

  const ids = services.map((service) => service.id);
  const openService = services.find((service) => service.id === openId) ?? null;
  const serviceToDelete = services.find((service) => service.id === deleteId) ?? null;
  const activeCount = services.filter((service) => service.active).length;

  /** The new order of every service, after a drag or a press on an arrow. */
  function reorder(_list: string, nextIds: number[]) {
    setServices((currentServices) =>
      nextIds.map((id) => currentServices.find((service) => service.id === id) as Service),
    );
  }
  const drag = useDragReorder<number>(reorder);

  /** Replaces the service that has the id of "savedService". */
  function replaceService(savedService: Service) {
    setServices((currentServices) =>
      currentServices.map((service) => (service.id === savedService.id ? savedService : service)),
    );
  }

  /** The same service once more, right after the original, with " (copy)" in its name. The copy is opened. */
  function duplicate(service: Service) {
    const copy: Service = {
      ...service,
      id: Math.max(0, ...ids) + 1,
      name: `${service.name} (copy)`,
      active: false,
      updatedAt: today,
    };
    setServices((currentServices) => {
      const index = currentServices.findIndex((currentService) => currentService.id === service.id);
      return [...currentServices.slice(0, index + 1), copy, ...currentServices.slice(index + 1)];
    });
    setOpenId(copy.id);
    setToast(`The service "${copy.name}" was created.`);
  }

  function create(service: Service) {
    const created: Service = { ...service, id: Math.max(0, ...ids) + 1 };
    setServices((currentServices) => [...currentServices, created]);
    setIsNewOpen(false);
    setOpenId(created.id);
    setToast(`The service "${created.name}" was created.`);
  }

  function remove(service: Service) {
    setServices((currentServices) => currentServices.filter((currentService) => currentService.id !== service.id));
    if (openId === service.id) {
      setOpenId(null);
    }
    setDeleteId(null);
    setToast(`The service "${service.name}" was deleted.`);
  }

  const columns: DataGridColumn<Service>[] = [
    {
      id: "order",
      header: "Order",
      required: true,
      cell: (service) => {
        const index = ids.indexOf(service.id);
        return (
          <div className="flex items-center gap-1">
            <DragHandle label={service.name} {...drag.handleProps("services", service.id)} />
            <MoveButtons
              label={service.name}
              previous={ids[index - 1]}
              next={ids[index + 1]}
              onMove={(target) => reorder("services", moveKey(ids, service.id, target))}
            />
          </div>
        );
      },
    },
    {
      id: "name",
      header: "Service",
      required: true,
      cell: (service) => (
        <a
          href={`#service-${service.id}`}
          className="font-medium text-strong hover:text-brand hover:underline"
          onClick={(event) => {
            // A plain press opens the detail next to the table. Ctrl, Cmd or Shift lets the browser follow the link.
            if (isPlainClick(event)) {
              event.preventDefault();
              setOpenId(service.id);
            }
          }}
        >
          {service.name}
        </a>
      ),
      sortValue: (service) => service.name,
      searchValue: (service) => service.name,
      filter: { type: "text", value: (service) => service.name },
    },
    {
      id: "category",
      header: "Category",
      cell: (service) => service.category,
      sortValue: (service) => service.category,
      searchValue: (service) => service.category,
      filter: { type: "options", options: categoryOptions, value: (service) => service.category },
      editor: { type: "select", value: (service) => service.category, options: categoryOptions },
      editOnClick: true,
    },
    {
      id: "professional",
      header: "Professional",
      cell: (service) => service.professional,
      sortValue: (service) => service.professional,
      searchValue: (service) => service.professional,
      filter: {
        type: "options",
        options: professionals.map((person) => ({ value: person, label: person })),
        value: (service) => service.professional,
      },
    },
    {
      id: "duration",
      header: "Minutes",
      align: "right",
      cell: (service) => service.durationMinutes,
      sortValue: (service) => service.durationMinutes,
      editor: { type: "number", value: (service) => String(service.durationMinutes) },
      editOnClick: true,
    },
    {
      id: "price",
      header: "Price",
      align: "right",
      cell: (service) => formatPrice(service.price),
      sortValue: (service) => service.price,
      editor: { type: "number", value: (service) => decimalToInput(service.price) },
      editOnClick: true,
    },
    {
      id: "active",
      header: "Active",
      cell: (service) => (service.active ? "Yes" : "No"),
      sortValue: (service) => (service.active ? 0 : 1),
      filter: {
        type: "options",
        options: [
          { value: "active", label: "Active" },
          { value: "inactive", label: "Inactive" },
        ],
        value: (service) => (service.active ? "active" : "inactive"),
      },
      editor: { type: "checkbox", value: (service) => service.active },
      editOnClick: true,
    },
    {
      id: "updatedAt",
      header: "Updated",
      cell: (service) => service.updatedAt,
      sortValue: (service) => service.updatedAt,
      defaultHidden: true,
    },
  ];

  const newServiceButton = (
    <Button ref={newButtonRef} icon={Plus} onClick={() => setIsNewOpen(true)}>
      New service
    </Button>
  );

  const detail = openService ? (
    <RecordDetail
      key={openService.id}
      mode="panel"
      title={openService.name}
      status={
        <StatusBadge
          label={openService.active ? "Active" : "Inactive"}
          variant={openService.active ? "success" : "neutral"}
        />
      }
      fullPageHref={`#service-${openService.id}`}
      onClose={() => setOpenId(null)}
      actions={
        <ActionMenu
          trigger="button"
          aria-label={`Actions of ${openService.name}`}
          items={[
            { key: "duplicate", label: "Duplicate", icon: Copy, onSelect: () => duplicate(openService) },
            { key: "delete", label: "Delete", icon: Trash2, onSelect: () => setDeleteId(openService.id) },
          ]}
        >
          Actions
        </ActionMenu>
      }
    >
      <ServiceForm
        key={`${openService.id}-${gridRevision}`}
        service={openService}
        onSave={(savedService) => {
          replaceService(savedService);
          setToast(`The service "${savedService.name}" was saved.`);
        }}
      />
    </RecordDetail>
  ) : null;

  let content: ReactNode;
  if (loading) {
    content = (
      <SkeletonGroup label="Loading the services.">
        <ListWithDetail
          detail={
            <div className="flex flex-col gap-4 rounded-xl bg-surface p-5 shadow-card">
              <div className="flex items-center justify-between gap-3">
                <Skeleton className="h-7 w-40" />
                <Skeleton className="h-8 w-16" />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Skeleton className="h-16 w-full" />
                <Skeleton className="h-16 w-full" />
                <Skeleton className="h-16 w-full" />
                <Skeleton className="h-16 w-full" />
              </div>
              <Skeleton className="h-32 w-full" />
            </div>
          }
        >
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-3">
              <Skeleton className="h-10 w-64 max-w-full" />
              <Skeleton className="h-8 w-24" />
            </div>
            <div className="flex flex-col gap-2 rounded-xl bg-surface p-4 shadow-card">
              {[1, 2, 3, 4, 5, 6].map((row) => (
                <div key={row} className="flex items-center gap-4">
                  <Skeleton className="h-4 w-1/3" />
                  <Skeleton className="h-4 w-1/6" />
                  <Skeleton className="h-4 w-1/6" />
                  <Skeleton className="h-4 w-1/6" />
                </div>
              ))}
            </div>
          </div>
        </ListWithDetail>
      </SkeletonGroup>
    );
  } else if (services.length === 0) {
    content = (
      <EmptyState icon={Scissors} title="No service yet" action={newServiceButton}>
        Create the first service. The clients see it in the agenda on the next day.
      </EmptyState>
    );
  } else {
    content = (
      <ListWithDetail detail={detail}>
        {/* Gap "Text": the line with the counts is a <p> by hand. */}
        <p className="mb-3 text-sm/5 text-secondary">
          {services.length} services, {activeCount} active. Drag a row by its handle, or press its arrows, to change
          the order the clients see.
        </p>
        <DataGrid
          caption="Services"
          columns={columns}
          rows={services}
          getRowKey={(service) => service.id}
          getRowLabel={(service) => service.name}
          locale="en"
          search={{ placeholder: "Search the services" }}
          columnsMenu
          pageSize={10}
          isRowSelected={(service) => service.id === openId}
          rowProps={(service) => ({ ...drag.rowProps("services", service.id, ids), className: dragRowClass })}
          rowActions={(service) => (
            <ActionMenu
              aria-label={`Actions of ${service.name}`}
              items={[
                { key: "open", label: "Open", icon: PanelRight, onSelect: () => setOpenId(service.id) },
                { key: "duplicate", label: "Duplicate", icon: Copy, onSelect: () => duplicate(service) },
                { key: "delete", label: "Delete", icon: Trash2, onSelect: () => setDeleteId(service.id) },
              ]}
            />
          )}
          selection={{
            actions: (rows, clear) => (
              <>
                <Button
                  size="sm"
                  variant="secondary"
                  icon={Power}
                  onClick={() => {
                    const keys = new Set(rows.map((service) => service.id));
                    setServices((currentServices) =>
                      currentServices.map((service) =>
                        keys.has(service.id) ? { ...service, active: false, updatedAt: today } : service,
                      ),
                    );
                    setGridRevision((revision) => revision + 1);
                    clear();
                    setToast(`${rows.length} ${rows.length === 1 ? "service" : "services"} deactivated.`);
                  }}
                >
                  Deactivate {rows.length}
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  icon={Power}
                  onClick={() => {
                    const keys = new Set(rows.map((service) => service.id));
                    setServices((currentServices) =>
                      currentServices.map((service) =>
                        keys.has(service.id) ? { ...service, active: true, updatedAt: today } : service,
                      ),
                    );
                    setGridRevision((revision) => revision + 1);
                    clear();
                    setToast(`${rows.length} ${rows.length === 1 ? "service" : "services"} activated.`);
                  }}
                >
                  Activate {rows.length}
                </Button>
              </>
            ),
          }}
          onSaveCell={async (service, columnId, value) => {
            replaceService(withCellValue(service, columnId, value));
            setGridRevision((revision) => revision + 1);
          }}
          onSaveRow={async (service, changes) => {
            replaceService(withRowChanges(service, changes));
            setGridRevision((revision) => revision + 1);
          }}
        />
      </ListWithDetail>
    );
  }

  return (
    <Frame actions={loading || services.length === 0 ? undefined : newServiceButton}>
      {content}
      <Modal
        open={isNewOpen}
        title="New service"
        onClose={() => setIsNewOpen(false)}
        discardConfirmation={{
          title: "Discard the new service?",
          description: "You typed something that is not saved yet. If you leave now, it is lost.",
          discardLabel: "Discard",
          keepEditingLabel: "Keep editing",
        }}
      >
        <ServiceForm onSave={create} onCancel={() => setIsNewOpen(false)} />
      </Modal>
      {serviceToDelete ? (
        <DeleteOverlay
          title="Delete"
          consequence="The packages that have this service keep their price, without it."
          cancelLabel="Cancel"
          deleteLabel="Delete"
          pendingLabel="Deleting…"
          closeLabel="Close"
          fallbackFocus={newButtonRef}
          onClose={() => setDeleteId(null)}
          onDelete={() => remove(serviceToDelete)}
        >
          Delete the service &quot;{serviceToDelete.name}&quot;? This cannot be undone.
        </DeleteOverlay>
      ) : null}
      {/* Gap "Toast": a box at the bottom right, by hand. The region is always on the page, so a screen reader says each new text. */}
      <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-4 bottom-4 z-40 flex justify-end">
        {toast ? (
          <div className="pointer-events-auto flex max-w-full items-center gap-3 rounded-lg border border-default bg-surface px-4 py-3 text-sm/5 text-primary shadow-lg">
            <CheckCircle2 aria-hidden="true" className="size-5 shrink-0 text-success" />
            <span>{toast}</span>
            <CloseButton size="sm" aria-label="Close the message" onClick={() => setToast(null)} />
          </div>
        ) : null}
      </div>
    </Frame>
  );
}

/**
 * The example page "editable list with a details view and filters": the
 * screen "table with the detail at the side" of Intraweb, built with the
 * components of the library. The services of a beauty studio are in a
 * DataGrid (search, a filter per column, the menu "Columns", sort, pages,
 * selection with a bar of actions, cells edited in place, the mode "Edit
 * table", and the order of the rows changed by a drag or by the arrows). A
 * press on a name opens the detail next to the table (RecordDetail in
 * ListWithDetail), with the form of the service and its save button in the
 * header. "New service" opens a Modal with the same form, which asks before
 * it discards what was typed. "Delete" in a row menu or in the detail opens
 * the DeleteOverlay. The page is a demo: no network, no router; every change
 * lives in React state.
 *
 * Gaps: parts with no component
 * - PageHeader: ModuleShell is the header here; a page outside a module would write the header by hand.
 * - Heading: the titles of the sections of the form ("Details", "Texts") are an `<h3>` with the classes of the heading font.
 * - Text: the line with the counts above the table is a `<p>` with the classes of the secondary text.
 * - Toast: the box "The service ... was saved." at the bottom right is a `<div role="status">` with token classes, and a CloseButton.
 * - Combobox: the field "Professional" is a TextInput with the `<datalist>` of the browser.
 */
const meta = {
  title: "Pages/EditableList",
  component: ServicesPage,
  args: {
    initialServices: sampleServices,
    openId: 1,
    deleteId: null,
    loading: false,
  },
  argTypes: {
    // The records cannot be edited in the panel "Controls".
    initialServices: { control: false },
  },
  parameters: {
    // The shell fills the window, as in an app.
    layout: "fullscreen",
  },
  decorators: [
    (Story) => (
      <div className="flex min-h-screen flex-col bg-page">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ServicesPage>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The page with 14 services. The first service is open: its row has the selected background, and its form is next to the table with the save button in the header. */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const detail = canvas.getByRole("region", { name: "Haircut" });
    await expect(detail).toBeVisible();
    await expect(within(detail).getByRole("button", { name: "Save" })).toBeVisible();
    await expect(canvas.getByText("Showing 1–10 of 14")).toBeVisible();
  },
};

/** No service yet: the EmptyState with the button "New service" in the place of the table. */
export const Empty: Story = {
  args: { initialServices: [], openId: null },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("heading", { level: 2, name: "No service yet" })).toBeVisible();
    await expect(canvas.getByRole("button", { name: "New service" })).toBeVisible();
  },
};

/** While the services load: the search field, the table and the detail as gray shapes (Skeleton), in one SkeletonGroup. */
export const Loading: Story = {
  args: { loading: true, openId: null },
};

/** The DeleteOverlay open for the third service, "Beard trim", as after a press on "Delete" in its row menu. The focus is on "Cancel". */
export const DeleteConfirmation: Story = {
  args: { deleteId: 3 },
  play: async ({ canvasElement }) => {
    const page = within(canvasElement.ownerDocument.body);
    const dialog = await page.findByRole("dialog", { name: "Delete" });
    await expect(dialog).toBeVisible();
    await expect(within(dialog).getByText('Delete the service "Beard trim"? This cannot be undone.')).toBeVisible();
    await expect(within(dialog).getByRole("button", { name: "Cancel" })).toHaveFocus();
  },
};

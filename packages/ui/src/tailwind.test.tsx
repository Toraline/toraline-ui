// @vitest-environment jsdom
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import tailwind from "@tailwindcss/postcss";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import postcss from "postcss";
import { afterEach, beforeAll, describe, expect, test } from "vitest";
import { themeTokenNames } from "@toraline.tech/tokens";
import {
  BreadCrumbs,
  Button,
  ButtonLink,
  Field,
  IconButton,
  SplitButton,
  TabNav,
  Tabs,
  TextInput,
  Toggle,
  buttonSizes,
  controlSizes,
  buttonVariants,
  iconButtonSizes,
  iconButtonVariants,
  splitButtonMenuPlacements,
  tabNavVariants,
} from "./index";
// Phase 8: forms and feedback.
import {
  Checkbox,
  CheckboxControl,
  CountBadge,
  DecimalInput,
  FileUpload,
  EmptyState,
  Panel,
  ProgressBar,
  ProgressRing,
  Select,
  StatCard,
  StatusBadge,
  Textarea,
  countBadgeVariants,
  progressRingSizes,
  progressTones,
  statCardTones,
  statusBadgeVariants,
} from "./index";
// Phase 9: overlays
import {
  ActionMenu,
  CloseButton,
  DeleteOverlay,
  DiscardConfirmation,
  Drawer,
  Modal,
  Popover,
  Tooltip,
  actionMenuTriggers,
  modalSizes,
  popoverAligns,
  tooltipSides,
} from "./index";
// Phase 10: data
import {
  ActionsTh,
  DataGrid,
  DataTable,
  DataTableMessage,
  DetailPanel,
  ListItem,
  Td,
  Th,
  Tr,
  tableCellAlignments,
} from "./index";
import type { DataGridColumn } from "./index";
// OPS-7: the components moved from the apps.
import {
  Avatar,
  BackToListLink,
  Card,
  DragHandle,
  FilterBuilder,
  ListSelect,
  ListWithDetail,
  LoginForm,
  Markdown,
  MarkdownEditor,
  MonthCalendar,
  MoveButtons,
  MultiSelectList,
  NavLink,
  NavTree,
  Pagination,
  RecordDetail,
  RecordDetailActions,
  Sidebar,
  Skeleton,
  SkeletonGroup,
  SkeletonValue,
  DocumentRow,
  StateMessage,
  TagBadge,
  UserMenu,
  avatarSizes,
  cardElements,
  cardVariants,
  countConditions,
  documentRowOrientations,
  dragRowClass,
  stateMessageKinds,
  useDragReorder,
} from "./index";
import type { CalendarItem, FilterField, FilterGroup, ListSelectOption, NavSection, UserMenuItem } from "./index";
// OPS-15: AppShell, ModuleShell, TopBar, SkipLink and OfflineBanner
import { AppShell, ModuleShell, OfflineBanner, SkipLink, TopBar } from "./index";
import type { ModuleApp } from "./index";
// OPS-79: PhotoPicker
import { PhotoPicker, photoPickerOrientations } from "./index";
// OPS-78: ItemTag
import { ItemTag, itemTagVariants } from "./index";
// OPS-74: RadioCard and FieldGroup. OPS-75: ChoiceChip
import { ChoiceChip, FieldGroup, RadioCard, fieldGroupLayouts } from "./index";
// OPS-70: IconWithCount
import { BottomNav, IconWithCount, iconWithCountBackgrounds } from "./index";
import { Example, exampleSizes, exampleVariants } from "./template/index";
import { ThemeProvider, ThemeToggle } from "./theme/index";

/**
 * The rules of the styles of every component (TOR-1205):
 * 1. A component is styled only with Tailwind CSS 4 classes. The package has
 *    one CSS file, css/tailwind.css, which only tells Tailwind where the
 *    classes are.
 * 2. Tailwind, with the preset of @toraline.tech/tokens, builds CSS for every
 *    class that a component puts on an element.
 * 3. A color, a font, a font size, a radius and a shadow always come from a
 *    level 2 token. No color is written as a raw value, and no length is in rem.
 * 4. When two classes of one element set the same property, the class of the
 *    state that must win comes later in the built CSS.
 */

// import.meta.dirname is the folder of this file. (In a test with a browser-like
// page, import.meta.url is not a file address, so fileURLToPath cannot be used.)
const sourceFolder = `${import.meta.dirname}/`;
const cssFolder = join(import.meta.dirname, "../css/");
const tokensPreset = join(import.meta.dirname, "../../tokens/css/tailwind.css");

/** Builds the CSS of an app that has these extra lines in its CSS file. */
async function buildCss(lines: string[]): Promise<string> {
  const input = ['@import "tailwindcss" source(none);', `@import "${tokensPreset}";`, ...lines];
  const result = await postcss([tailwind()]).process(input.join("\n"), {
    from: `${cssFolder}app.css`,
  });
  return result.css;
}

/** The part of the built CSS that holds the classes: the cascade layer "utilities". */
function utilitiesLayer(css: string): string {
  const start = css.indexOf("@layer utilities {");
  expect(start).toBeGreaterThan(-1);
  const end = css.indexOf("\n}\n", start);
  return css.slice(start, end);
}

/** The name of a class as Tailwind writes it in a CSS selector. */
const selectorOf = (className: string) => `.${className.replace(/[^a-zA-Z0-9_-]/g, "\\$&")}`;

/** A class that only marks an element for another class ("group/toggle", "peer"). It has no CSS. */
const isMarkerClass = (className: string) => className === "peer" || className.startsWith("group/");

const tabs = [
  { id: "all", label: "All", content: "Every order" },
  { id: "open", label: "Open", content: "The open orders" },
];
const crumbs = [
  { label: "Clients", href: "/clients" },
  { label: "No link" },
  { label: "Fernando Dias", href: "/clients/12" },
];
/** A small icon component, with the props an icon of "lucide-react" accepts. */
function PlusIcon(props: { className?: string; "aria-hidden"?: boolean | "true" | "false" }) {
  return (
    <svg {...props} viewBox="0 0 24 24">
      <path d="M5 12h14M12 5v14" />
    </svg>
  );
}

// Phase 10: data
type GridRow = { id: number; name: string; price: number };
const gridRows: GridRow[] = [
  { id: 1, name: "Coffee", price: 7 },
  { id: 2, name: "Cheese bread", price: 9.5 },
];
const gridColumns = [
  {
    id: "name",
    header: "Product",
    cell: (row: GridRow) => row.name,
    sortValue: (row: GridRow) => row.name,
    searchValue: (row: GridRow) => row.name,
  },
  {
    id: "price",
    header: "Price",
    align: "right" as const,
    cell: (row: GridRow) => row.price,
    sortValue: (row: GridRow) => row.price,
    footer: (rows: GridRow[]) => rows.length,
  },
];

const menuItems = [{ label: "Send by e-mail", onSelect: () => undefined, icon: <svg /> }];

/** TOR-1209: the parts of the DataGrid that open or that are shown only with their prop. */
const gridPartsColumns: DataGridColumn<GridRow>[] = [
  {
    id: "name",
    header: "Product",
    cell: (row) => row.name,
    editor: { type: "text", value: (row) => row.name },
    editOnClick: true,
    filter: { type: "text", value: (row) => row.name },
  },
  {
    id: "size",
    header: "Size",
    cell: () => "Small",
    editor: { type: "select", value: () => "", options: [{ value: "small", label: "Small" }] },
    editOnClick: true,
  },
  {
    id: "listed",
    header: "Listed",
    cell: () => "Yes",
    editor: { type: "checkbox", value: () => true },
    editOnClick: true,
  },
  {
    id: "price",
    header: "Price",
    align: "right",
    cell: (row) => row.price,
    filter: {
      type: "options",
      options: [
        { value: "cheap", label: "Up to 8" },
        { value: "other", label: "More than 8" },
      ],
      value: (row) => (row.price <= 8 ? "cheap" : "other"),
      defaultValues: ["cheap"],
    },
  },
  {
    id: "id",
    header: "Number",
    cell: (row) => row.id,
    editor: { type: "number", value: (row) => String(row.id) },
    editOnClick: true,
    filter: {
      type: "options",
      options: [{ value: "1", label: "One" }],
      value: (row) => String(row.id),
    },
  },
];

function GridPartsExamples() {
  return (
    <DataGrid
      caption="Products with filters"
      columns={gridPartsColumns}
      rows={gridRows}
      getRowKey={(row) => row.id}
      getRowLabel={(row) => row.name}
      columnsMenu
      hiddenColumns={["price"]}
      onSaveCell={() => Promise.reject(new Error("Not saved"))}
      subRows={{
        label: "sizes",
        getRows: (row) => (row.id === 1 ? [{ id: 1, name: "Small" }] : []),
        columns: [
          {
            id: "name",
            header: "Size",
            align: "right",
            cell: (size: { id: number; name: string }) => size.name,
          },
        ],
        getRowKey: (size) => size.id,
        getRowLabel: (size) => size.name,
        rowActions: () => <button type="button">Remove</button>,
        footer: () => <button type="button">Add a size</button>,
      }}
    />
  );
}

/** TOR-1214: a grid that shows a view, so its filters are labelled buttons in the toolbar. */
function GridViewExample() {
  return (
    <DataGrid
      caption="Products as a list"
      columns={gridPartsColumns}
      rows={gridRows}
      getRowKey={(row) => row.id}
      getRowLabel={(row) => row.name}
      renderView={(rows) => <p>{rows.length} products</p>}
    />
  );
}

/** The buttons that open a part of the DataGrid of TOR-1209, in the order they are pressed. */
const gridPartsButtonNames = [
  "Filter Product",
  "Filter Number",
  "Columns",
  "Show sizes of Coffee (1)",
  "Show sizes of Cheese bread (0)",
];

/** The floating panels of phase 9: each one opens with a press on its button. */
const floatingButtonNames = [
  ...actionMenuTriggers.map((trigger) => `Actions, ${trigger}`),
  ...popoverAligns.map((align) => `Columns, ${align}`),
];

function FloatingExamples() {
  return (
    <>
      {actionMenuTriggers.map((trigger) => (
        <ActionMenu
          key={trigger}
          trigger={trigger}
          aria-label={`Actions, ${trigger}`}
          items={[
            { key: "edit", label: "Edit", icon: PlusIcon, onSelect: () => undefined },
            { key: "delete", label: "Delete", onSelect: () => undefined, disabled: true, hint: "In use" },
          ]}
        >
          Actions
        </ActionMenu>
      ))}
      {popoverAligns.map((align) => (
        <Popover key={align} label={`Columns, ${align}`} align={align}>
          The content
        </Popover>
      ))}
      {tooltipSides.map((side) => (
        <Tooltip key={side} label={`A tooltip, ${side}`} side={side}>
          <button>Help, {side}</button>
        </Tooltip>
      ))}
    </>
  );
}

/** The overlays of phase 9, open. An overlay is rendered in <body>, outside the element that holds the other components. */
function OverlayExamples() {
  return (
    <>
      <CloseButton />
      {modalSizes.map((size) => (
        <Modal key={size} title={`A dialog, ${size}`} size={size} onClose={() => undefined}>
          The content
        </Modal>
      ))}
      {/* OPS-7: the prop "open". Closed, it renders nothing. */}
      {[false, true].map((open) => (
        <Modal key={String(open)} open={open} title={`A dialog, open: ${open}`} onClose={() => undefined}>
          The content
        </Modal>
      ))}
      {[false, true].map((wide) => (
        <Drawer
          key={String(wide)}
          title={`A side panel, wide: ${wide}`}
          wide={wide}
          footer="The footer"
          onClose={() => undefined}
        >
          The content
        </Drawer>
      ))}
      <DeleteOverlay
        title="Delete"
        cancelLabel="Cancel"
        deleteLabel="Delete"
        closeLabel="Close"
        consequence="Its prices are deleted too."
        error="It could not be deleted."
        onDelete={() => undefined}
        onClose={() => undefined}
      >
        Delete the product?
      </DeleteOverlay>
      <DiscardConfirmation
        title="Discard the changes?"
        description="What you typed is lost."
        discardLabel="Discard"
        keepEditingLabel="Keep editing"
        onDiscard={() => undefined}
        onKeepEditing={() => undefined}
      />
    </>
  );
}

// OPS-7: the components moved from the apps.
/** OPS-14: two sections; an app with pages (open, with the current page and a badge), an app without pages, an app with pages closed with pending items. */
const navSections: NavSection[] = [
  {
    id: "sales",
    label: "Sales",
    items: [
      {
        id: "orders",
        href: "/orders",
        label: "Orders",
        icon: PlusIcon,
        children: [
          { href: "/orders/open", label: "Open", badge: 3 },
          { href: "/orders/closed", label: "Closed" },
        ],
      },
      { id: "clients", href: "/clients", label: "Clients", icon: PlusIcon },
    ],
  },
  {
    id: "people",
    label: "People",
    items: [
      {
        id: "hours",
        href: "/hours",
        label: "Hours",
        icon: PlusIcon,
        children: [{ href: "/hours/pending", label: "Pending", badge: 2 }],
      },
    ],
  },
];

/** OPS-9: an item of one day with a time, a link and details; an item across several days and two weeks; an item that is not a link. */
const calendarItems: CalendarItem[] = [
  { key: 1, title: "Dentist", start: "2026-11-15", time: "18:00", href: "/events/1", details: <span>Paid</span> },
  { key: 2, title: "Trip", start: "2026-11-10", end: "2026-11-18", href: "/events/2" },
  { key: 3, title: "Holiday", start: "2026-11-20" },
];

/** OPS-8: one field of each kind. */
type Product = { name: string; price: number; category: string; listed: boolean; tags: string[] };
const filterFields: FilterField<Product>[] = [
  { id: "name", label: "Name", type: "text", value: (row) => row.name },
  { id: "price", label: "Price", type: "number", value: (row) => row.price },
  { id: "category", label: "Category", type: "enum", options: [{ value: "drink", label: "Drink" }], value: (row) => row.category },
  { id: "listed", label: "Listed", type: "boolean", value: (row) => row.listed },
  { id: "tags", label: "Tags", type: "list", value: (row) => row.tags },
];

/** OPS-8: a condition of each kind, one negated, one with the operator "empty", one on an unknown field, and a group inside the filter. */
const filterValue: FilterGroup = {
  kind: "group",
  join: "and",
  not: false,
  children: [
    { kind: "condition", field: "name", op: "contains", value: "Co", not: false },
    { kind: "condition", field: "price", op: "gt", value: "5", not: true },
    { kind: "condition", field: "category", op: "is", value: "drink", not: false },
    { kind: "condition", field: "listed", op: "is", value: "true", not: false },
    { kind: "condition", field: "tags", op: "empty", value: "", not: false },
    { kind: "condition", field: "gone", op: "eq", value: "", not: false },
    {
      kind: "group",
      join: "or",
      not: true,
      children: [{ kind: "condition", field: "name", op: "starts", value: "C", not: false }],
    },
  ],
};
const filterButtonName = `Advanced filters, ${countConditions(filterValue)} conditions`;

/** OPS-11: the choices of the lists. */
const listOptions: ListSelectOption[] = [
  { value: "react", label: "React" },
  { value: "css", label: "CSS" },
  { value: "a11y", label: "Accessibility" },
];

/** OPS-16: a link with an icon, a link without, a disabled action, and two items that start a group. */
const userMenuItems: UserMenuItem[] = [
  { key: "profile", label: "My profile", href: "/me", icon: PlusIcon },
  { key: "settings", label: "Settings", href: "/settings" },
  { key: "switch", label: "Switch account", onSelect: () => undefined, disabled: true, hint: "Only one account" },
  { key: "help", label: "Help", href: "/help", dividerBefore: true },
  { key: "sign-out", label: "Sign out", onSelect: () => undefined, icon: PlusIcon, dividerBefore: true },
];

/** OPS-13: a heading of each level, a list of each kind, a link, code and a table. */
const markdownText = [
  "# Title",
  "## Subtitle",
  "### Small title",
  "A [link](https://example.com) and `code`.",
  "- An item",
  "1. A step",
  "| Product | Price |",
  "| --- | --- |",
  "| Coffee | 7 |",
].join("\n\n");

/** OPS-15: the apps of a module; the first one has a description, shown while it is the current one. */
const moduleApps: ModuleApp[] = [
  { href: "/orders", label: "Orders", description: "The orders of the month." },
  { href: "/clients", label: "Clients" },
];

/** OPS-12: a list whose rows are reordered by a drag, and a row that cannot be dragged. */
function DragReorderExample() {
  const reorder = useDragReorder<number>(() => undefined);
  const keys = gridRows.map((row) => row.id);
  return (
    <ul>
      {gridRows.map((row) => (
        <li key={row.id} className={dragRowClass} {...reorder.rowProps("products", row.id, keys)}>
          <DragHandle label={row.name} {...reorder.handleProps("products", row.id)} />
          {row.name}
        </li>
      ))}
      <li className={dragRowClass}>
        <DragHandle label="Fixed" disabled />
        Fixed
      </li>
    </ul>
  );
}

/** OPS-7: the components moved from the apps. The ones that open, open with a press after the render. */
function AppComponentsExamples() {
  return (
    <>
      {/* OPS-16: Avatar */}
      {avatarSizes.map((size) => (
        <Avatar key={size} size={size} name="Ana Souza" />
      ))}
      <Avatar name="Ana Souza" src="/ana.png" />
      {/* OPS-17: Card */}
      {cardVariants.map((variant) =>
        cardElements.map((as) => (
          <Card key={`${variant}-${as}`} variant={variant} as={as}>
            A card, {variant}, {as}
          </Card>
        )),
      )}
      {/* OPS-12: DragHandle, useDragReorder and MoveButtons */}
      <DragReorderExample />
      <MoveButtons label="Coffee" next={2} onMove={() => undefined} />
      <MoveButtons label="Cheese bread" previous={1} onMove={() => undefined} />
      <MoveButtons label="Milk" previous={1} next={3} disabled onMove={() => undefined} />
      {/* OPS-8: FilterBuilder, closed. Its panel opens with a press. */}
      <FilterBuilder fields={filterFields} value={filterValue} onChange={() => undefined} />
      {/* OPS-11: ListSelect and MultiSelectList */}
      <ListSelect label="Topic" options={listOptions} value="react" onChange={() => undefined} />
      <ListSelect label="Topics" multiple options={listOptions} value={["react", "css", "a11y"]} onChange={() => undefined} />
      <MultiSelectList label="Tags" options={listOptions} selected={["react"]} onChange={() => undefined} />
      <MultiSelectList label="No tags" options={[]} selected={[]} onChange={() => undefined} />
      {/* OPS-19: LoginForm */}
      <LoginForm onSubmit={() => undefined} />
      <LoginForm pending onSubmit={() => undefined} />
      <LoginForm error="The email or the password is not correct." onSubmit={() => undefined} />
      {/* OPS-13: Markdown and MarkdownEditor */}
      <Markdown content={markdownText} />
      <MarkdownEditor aria-label="Notes" value={markdownText} onChange={() => undefined} />
      {/* OPS-9: MonthCalendar */}
      <MonthCalendar
        label="Events"
        items={calendarItems}
        month="2026-11"
        today="2026-11-15"
        onMonthChange={() => undefined}
      />
      <MonthCalendar label="Nothing" items={[]} month="2026-12" today="2026-11-15" onMonthChange={() => undefined} />
      {/* OPS-20: Pagination */}
      {[1, 2, 3].map((page) => (
        <Pagination key={page} page={page} pageCount={3} onPageChange={() => undefined} />
      ))}
      {/* OPS-10: RecordDetail, RecordDetailActions, ListWithDetail and BackToListLink */}
      <ListWithDetail
        detail={
          <RecordDetail
            title="Order #12"
            status={<span>Open</span>}
            actions={<Button size="sm">Edit</Button>}
            fullPageHref="/orders/12"
            onClose={() => undefined}
          >
            <RecordDetailActions>
              <Button size="sm">Save</Button>
            </RecordDetailActions>
            The order.
          </RecordDetail>
        }
      >
        The table.
      </ListWithDetail>
      <BackToListLink href="/orders" />
      <RecordDetail mode="page" title="Order #12" actions={<Button size="sm">Edit</Button>}>
        The order.
      </RecordDetail>
      <RecordDetailActions>
        <Button size="sm">Save</Button>
      </RecordDetailActions>
      {/* OPS-14: Sidebar, NavTree and NavLink */}
      <Sidebar
        sections={navSections}
        currentPath="/orders/open"
        logo={PlusIcon}
        footer={(open) => (open ? "The footer" : "F")}
        labels={{ navigation: "Main, open" }}
      />
      <Sidebar
        sections={navSections}
        currentPath="/"
        defaultOpen={false}
        logo={PlusIcon}
        footer="The footer"
        labels={{ navigation: "Main, closed" }}
      />
      <NavTree sections={navSections} currentPath="/orders/open" aria-label="Tree" />
      <NavLink href="/clients" label="Clients" icon={PlusIcon} current />
      <NavLink href="/orders" label="Orders" icon={PlusIcon} badge={3} />
      {/* OPS-88: FileUpload */}
      <FileUpload aria-label="An empty file" onFileSelect={() => {}} />
      <FileUpload aria-label="A file" onFileSelect={() => {}} fileName="id.pdf" fileMeta="2 MB" actions="Remove" />
      <FileUpload aria-label="A file on its way" onFileSelect={() => {}} fileName="id.pdf" loading />
      <FileUpload aria-label="Half a file" onFileSelect={() => {}} fileName="id.pdf" loading progress={50} />
      {/* OPS-22: Skeleton */}
      <Skeleton className="h-4 w-40" />
      <SkeletonValue />
      <SkeletonGroup label="Loading the orders." className="flex flex-col gap-2">
        <Skeleton className="h-4 w-full" />
      </SkeletonGroup>
      {/* OPS-87: StateMessage with a title, a fix and a button that closes it */}
      <StateMessage kind="warning" title="Your ID expires soon" fix="Upload a new one." onClose={() => {}}>
        It expires on January 20, 2027.
      </StateMessage>
      {/* OPS-23: StateMessage */}
      {stateMessageKinds.map((kind) => (
        <StateMessage key={kind} kind={kind} action={<Button size="sm">Try again</Button>}>
          The orders, {kind}.
        </StateMessage>
      ))}
      {/* OPS-89: DocumentRow */}
      <DocumentRow title="Photo ID" meta="An ID" fileName="id.pdf" fileHref="/id.pdf" status="Needed" nextStep="Your turn" issue="Expired" icon={PlusIcon} href="/id" />
      <DocumentRow title="A contract" fileName="contract.pdf" status="Verified" onOpen={() => {}} />
      <DocumentRow title="A form" status="Checking" />
      {/* OPS-91: DocumentRow as a card, and with a file it takes */}
      {documentRowOrientations.map((orientation) => (
        <div key={orientation}>
          <DocumentRow orientation={orientation} title="Empty" status="Needed" meta="An ID" issue="Expired" icon={PlusIcon} onFileSelect={() => {}} />
          <DocumentRow orientation={orientation} title="Chosen" status="Uploaded" fileName="id.pdf" onFileSelect={() => {}} onFileRemove={() => {}} />
          <DocumentRow orientation={orientation} title="Sent" status="Needed" fileName="id.pdf" loading />
          <DocumentRow orientation={orientation} title="Half sent" status="Needed" fileName="id.pdf" loading progress={50} />
        </div>
      ))}
      {/* OPS-79: PhotoPicker */}
      {photoPickerOrientations.map((orientation) => (
        <PhotoPicker
          key={orientation}
          aria-label="Photos"
          photos={[{ id: "1", src: "/photo.jpg", label: "The whole plant" }]}
          selectedId="1"
          onSelect={() => {}}
          orientation={orientation}
        />
      ))}
      {/* OPS-78: ItemTag */}
      {itemTagVariants.map((variant) => (
        <ItemTag key={variant} variant={variant}>
          Main
        </ItemTag>
      ))}
      <ItemTag pointed={false}>Main</ItemTag>
      {/* OPS-24: TagBadge */}
      <TagBadge name="Urgent" color="#1565C0" />
      <TagBadge name="No color" color="blue" />
      {/* OPS-16: UserMenu, with the name next to the avatar (closed), and with a badge (opened with a press). */}
      <UserMenu name="Ana Souza" description="Level 3" showName items={userMenuItems} />
      <UserMenu name="Bruno Lima" badge="3" items={userMenuItems} />
      {/* OPS-15: AppShell with every part, and with the content only (another main id: one id per page). */}
      <AppShell
        sidebar={<nav aria-label="Menu">The menu</nav>}
        topBar={<TopBar moduleLabel="Sales" pageLabel="Orders" action={<Button size="sm">Bell</Button>} />}
        banner={<OfflineBanner offline />}
        phoneNavigation={<nav aria-label="Bottom bar">The bottom bar</nav>}
      >
        <ModuleShell
          moduleLabel="Sales"
          apps={moduleApps}
          currentPath="/orders/12"
          actions={<Button size="sm">New order</Button>}
        >
          The orders.
        </ModuleShell>
      </AppShell>
      <AppShell mainId="main-content-2">The content only.</AppShell>
      {/* OPS-15: ModuleShell with no current app, and with no app (the no-access box). */}
      <ModuleShell moduleLabel="People" apps={moduleApps} currentPath="/settings">
        The people.
      </ModuleShell>
      <ModuleShell moduleLabel="Finance" apps={[]} currentPath="/finance" />
      {/* OPS-15: TopBar without an action and without a module; SkipLink alone; OfflineBanner online renders nothing. */}
      <TopBar pageLabel="Orders" />
      <SkipLink href="#main-content-2" />
      <OfflineBanner offline={false} />
    </>
  );
}

/** Renders every component in every variant, size and state, and returns every class on the page. */
async function renderEveryComponent(): Promise<string[]> {
  const user = userEvent.setup();
  const { container } = render(
    <ThemeProvider>
      {buttonVariants.map((variant) =>
        buttonSizes.map((size) => (
          <Button key={`${variant}-${size}`} variant={variant} size={size} icon={PlusIcon}>
            Save
          </Button>
        )),
      )}
      {buttonVariants.map((variant) => (
        <Button key={variant} variant={variant} loading>
          Save
        </Button>
      ))}
      {buttonVariants.map((variant) => (
        <ButtonLink key={variant} variant={variant} href="/orders" icon={PlusIcon}>
          Orders
        </ButtonLink>
      ))}
      {iconButtonVariants.map((variant) =>
        iconButtonSizes.map((size) => (
          <IconButton
            key={`${variant}-${size}`}
            variant={variant}
            size={size}
            icon={PlusIcon}
            aria-label={`Add, ${variant}, ${size}`}
          />
        )),
      )}
      <Field label="Name" optional hint="As it is written on the invoice.">
        <TextInput />
      </Field>
      <Field label="Name" error="The name is required.">
        <TextInput />
      </Field>
      {controlSizes.map((size) => (
        <TextInput key={size} size={size} icon={PlusIcon} aria-label={`Search, ${size}`} />
      ))}
      <Toggle label="Send e-mails" />
      {tabNavVariants.map((variant) => (
        <TabNav
          key={variant}
          variant={variant}
          items={[
            { href: "/orders", label: "Orders" },
            { href: "/clients", label: "Clients" },
          ]}
          currentPath="/orders"
          aria-label={`Sales, ${variant}`}
        />
      ))}
      <Tabs tabs={tabs} />
      <BreadCrumbs crumbs={crumbs} />
      {splitButtonMenuPlacements.map((menuPlacement) => (
        <SplitButton
          key={menuPlacement}
          items={menuItems}
          menuPlacement={menuPlacement}
          menuLabel={`More options, ${menuPlacement}`}
        >
          Download
        </SplitButton>
      ))}
      <ThemeToggle />
      {exampleVariants.map((variant) =>
        exampleSizes.map((size) => (
          <Example key={`${variant}-${size}`} variant={variant} size={size}>
            New
          </Example>
        )),
      )}
      {/* Phase 8: forms and feedback. */}
      {controlSizes.map((size) => (
        <Select key={size} size={size} aria-label={`Kind of contract, ${size}`}>
          <option>Monthly</option>
        </Select>
      ))}
      {/* OPS-21: the choices as a list. */}
      <Select
        aria-label="Kind of contract, options"
        options={[
          { value: "", label: "Choose" },
          { value: "monthly", label: "Monthly" },
          { value: "yearly", label: "Yearly", disabled: true },
        ]}
      />
      <Textarea aria-label="Notes" />
      {controlSizes.map((size) => (
        <DecimalInput key={size} size={size} icon={PlusIcon} aria-label={`Price, ${size}`} />
      ))}
      <Checkbox label="Send the invoice by e-mail" />
      <CheckboxControl aria-label="Paid" />
      <CheckboxControl aria-label="Paid, changed" changed />
      {fieldGroupLayouts.map((layout) => (
        <FieldGroup key={layout} legend="Kind" layout={layout}>
          <ChoiceChip type="checkbox" label="Flowers" />
        </FieldGroup>
      ))}
      <FieldGroup legend="Delivery" hint="You can change it later.">
        <RadioCard name="delivery" label="Pick up" hint="At the shop" />
      </FieldGroup>
      <FieldGroup legend="Delivery" hideLegend error="Choose one.">
        <RadioCard name="delivery" label="Pick up" />
      </FieldGroup>
      {statusBadgeVariants.map((variant) => (
        <StatusBadge key={variant} variant={variant} label="State" dot />
      ))}
      {countBadgeVariants.map((variant) => (
        <CountBadge key={variant} variant={variant} count={3} label="3 pending orders" />
      ))}
      {iconWithCountBackgrounds.map((background) => (
        <IconWithCount key={background} icon={PlusIcon} count={3} behind={background} />
      ))}
      <BottomNav
        aria-label="Bottom menu"
        currentPath="/"
        items={[
          { label: "Home", href: "/", icon: PlusIcon },
          { label: "Cart", href: "/cart", icon: PlusIcon, count: 3, countLabel: "3 items" },
        ]}
      />
      <Panel title="Contract" subtitle="Signed in March" actions={<Button size="sm">Edit</Button>}>
        Content
      </Panel>
      <EmptyState title="No order yet" action={<Button>New order</Button>}>
        The orders are shown here.
      </EmptyState>
      <EmptyState title="No client yet" icon={PlusIcon} />
      {statCardTones.map((tone) => (
        <StatCard
          key={tone}
          tone={tone}
          label="Sales"
          value="R$ 1.200"
          icon={PlusIcon}
          trend={{ direction: "up", value: "12%", comparison: "vs. last month" }}
        />
      ))}
      <StatCard label="Costs" value="R$ 300" trend={{ direction: "up", value: "5%", upIsGood: false }} />
      <StatCard label="Hours" value="30 h" progress={{ value: 30, max: 40, label: "Goal of the month" }} />
      {progressTones.map((tone) => (
        <ProgressBar key={tone} tone={tone} label={`Goal, ${tone}`} value={30} max={40} />
      ))}
      {progressTones.map((tone) =>
        progressRingSizes.map((size) => (
          <ProgressRing key={`${tone}-${size}`} tone={tone} size={size} label={`Stock, ${tone}, ${size}`} value={1} max={4} />
        )),
      )}
      {/* Phase 10: data */}
      {[false, true].map((stackOnMobile) => (
        <DataTable key={String(stackOnMobile)} caption="Orders" stackOnMobile={stackOnMobile}>
          <thead>
            <tr>
              {tableCellAlignments.map((align) => (
                <Th key={align} align={align}>
                  Client
                </Th>
              ))}
              <ActionsTh />
            </tr>
          </thead>
          <tbody>
            <Tr hoverable selected>
              {tableCellAlignments.map((align) => (
                <Td key={align} align={align} data-label="Client">
                  Fernando Dias
                </Td>
              ))}
              <Td />
            </Tr>
            <DataTableMessage colSpan={4}>No orders yet.</DataTableMessage>
          </tbody>
        </DataTable>
      ))}
      {/* A grid with every feature, then a grid with groups, an empty grid and a loading grid. */}
      <DataGrid
        caption="Products"
        columns={gridColumns}
        rows={gridRows}
        getRowKey={(row) => row.id}
        getRowLabel={(row) => row.name}
        isRowSelected={(row) => row.id === 2}
        rowActions={() => <button type="button">Edit</button>}
        renderExpanded={(row) => (row.id === 1 ? "More about the product" : null)}
        toolbar={<button type="button">New product</button>}
        search={{ placeholder: "Search the products" }}
        selection={{ actions: () => <button type="button">Archive</button> }}
        pageSize={10}
        defaultState={{ sort: { columnId: "name", descending: false } }}
      />
      <DataGrid
        caption="Products by category"
        columns={gridColumns}
        rows={gridRows}
        groups={[{ key: "drinks", title: "Drinks", actions: <button type="button">Rename</button>, rows: gridRows }]}
        getRowKey={(row) => row.id}
        getRowLabel={(row) => row.name}
      />
      <DataGrid
        caption="Products that match"
        columns={gridColumns}
        rows={gridRows}
        getRowKey={(row) => row.id}
        getRowLabel={(row) => row.name}
        search={{ placeholder: "Search" }}
        defaultState={{ search: "no product has this text" }}
      />
      <DataGrid
        caption="Products that load"
        columns={gridColumns}
        rows={[]}
        getRowKey={(row) => row.id}
        getRowLabel={(row) => row.name}
        loading
      />
      <ListItem title="Day off request" meta="12/10" value="8 h" status={<span>Open</span>} icon={PlusIcon} href="/requests/1" selected />
      <ListItem title="Ana" onClick={() => undefined} />
      <ListItem title="No action" />
      <DetailPanel
        title="Request #12"
        status={<span>Open</span>}
        onClose={() => undefined}
        fields={[{ label: "Type", value: "Vacation" }]}
        footer={<button type="button">Approve</button>}
      >
        A note of the manager.
      </DetailPanel>
    </ThemeProvider>,
  );

  const classNames = new Set<string>();
  const collect = () => {
    // The whole <body>: the components are in "container", and an overlay is next to it.
    expect(document.body.contains(container)).toBe(true);
    for (const element of document.body.querySelectorAll("[class]")) {
      for (const className of (element.getAttribute("class") ?? "").split(/\s+/)) {
        if (className !== "") {
          classNames.add(className);
        }
      }
    }
  };
  collect();
  // Phase 10: the bar of the selected rows is on the page only while a row is selected.
  await user.click(screen.getByRole("checkbox", { name: "Select all" }));
  collect();
  // An open menu is on the page only while it is open.
  for (const menuPlacement of splitButtonMenuPlacements) {
    await user.click(screen.getByRole("button", { name: `More options, ${menuPlacement}` }));
    collect();
  }
  // Phase 9: the floating panels, each one open.
  render(<FloatingExamples />);
  for (const buttonName of floatingButtonNames) {
    await user.click(screen.getByRole("button", { name: buttonName }));
    collect();
  }
  // TOR-1209: the parts of the DataGrid, each one open.
  render(<GridPartsExamples />);
  for (const buttonName of gridPartsButtonNames) {
    await user.click(screen.getByRole("button", { name: buttonName }));
    collect();
  }
  // TOR-1216: the mode "Edit table", with a changed row, and then with a row that the app refused.
  const { unmount: unmountEditTable } = render(
    <DataGrid
      caption="Products to edit"
      columns={gridPartsColumns}
      rows={gridRows}
      getRowKey={(row) => row.id}
      getRowLabel={(row) => row.name}
      onSaveRow={() => Promise.reject(new Error("Not saved"))}
    />,
  );
  collect();
  await user.click(screen.getByRole("button", { name: "Edit table" }));
  await user.type(screen.getByLabelText("Product — Coffee"), "!");
  collect();
  await user.click(screen.getByRole("button", { name: "Save changes (1)" }));
  await screen.findByRole("alert");
  collect();
  unmountEditTable();
  // TOR-1214: the labelled buttons of the filters above a view.
  const { unmount: unmountGridView } = render(<GridViewExample />);
  collect();
  unmountGridView();
  // TOR-1212: a text field, a number field and a select, each one open; the number with a changed value and an error.
  await user.click(screen.getByRole("button", { name: /Edit Product — Coffee/ }));
  collect();
  await user.click(screen.getByRole("button", { name: /Edit Size — Coffee/ }));
  collect();
  await user.click(screen.getByRole("button", { name: /Edit Number — Coffee/ }));
  await user.keyboard("5");
  collect();
  await user.keyboard("{Enter}");
  await screen.findByRole("alert");
  collect();
  // OPS-7: the components moved from the apps. They come after the alerts above, because
  // StateMessage "error" and LoginForm with an error are alerts too.
  render(<AppComponentsExamples />);
  collect();
  // OPS-8: the panel of FilterBuilder is on the page only while it is open.
  await user.click(screen.getByRole("button", { name: filterButtonName }));
  collect();
  // OPS-11: each ListSelect open; the row of MultiSelectList that says the search found nothing.
  for (const name of ["Topic", "Topics"]) {
    await user.click(screen.getByRole("combobox", { name }));
    collect();
  }
  await user.type(screen.getByRole("searchbox", { name: "Search in Tags" }), "zzz");
  collect();
  // OPS-13: the tab "Preview" of MarkdownEditor.
  await user.click(screen.getByRole("tab", { name: "Preview" }));
  collect();
  // OPS-16: the menu of UserMenu, open.
  await user.click(screen.getByRole("button", { name: "Menu of Bruno Lima" }));
  collect();
  // Phase 9: the overlays come last. An open Modal keeps the focus, so nothing behind it could be opened.
  render(<OverlayExamples />);
  collect();
  return [...classNames];
}

let classNames: string[] = [];
let cssFromSource = "";
let cssOfClasses = "";

beforeAll(async () => {
  classNames = await renderEveryComponent();
  cleanup();
  // What the catalog does: Tailwind reads the source files of the components.
  cssFromSource = await buildCss([`@source "${sourceFolder}";`]);
  // Only the classes that the components put on an element.
  cssOfClasses = await buildCss([`@source inline("${classNames.join(" ")}");`]);
}, 30_000);

afterEach(cleanup);

describe("the package has no CSS of its own", () => {
  test("css/ has one file, tailwind.css, and it only names the built files", () => {
    expect(readdirSync(cssFolder)).toEqual(["tailwind.css"]);
    const css = readFileSync(`${cssFolder}tailwind.css`, "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
    expect(css.trim()).toBe('@source "../dist";');
  });

  test("src/ has no CSS file", () => {
    const fileNames = readdirSync(sourceFolder, { recursive: true }) as string[];
    expect(fileNames.filter((fileName) => fileName.endsWith(".css"))).toEqual([]);
  });
});

describe("Tailwind builds the CSS of every class of the components", () => {
  test("the test found the classes of the components", () => {
    expect(classNames.length).toBeGreaterThan(100);
    expect(classNames).toContain("bg-primary");
    expect(classNames).toContain("focus-visible:outline-focus");
  });

  test("every class has a rule in the CSS that Tailwind builds from the source files", () => {
    const missing = classNames.filter(
      (className) => !isMarkerClass(className) && !cssFromSource.includes(selectorOf(className)),
    );
    expect(missing).toEqual([]);
  });
});

describe("the classes of the components use only tokens", () => {
  test("a color, a font, a font size, the spacing unit, the radius and the shadow are level 2 tokens", () => {
    const tokenNames: readonly string[] = themeTokenNames;
    const utilities = utilitiesLayer(cssOfClasses);
    const variableNames = [...utilities.matchAll(/var\(--([a-z0-9-]+)/g)]
      .map((match) => match[1] as string)
      // The names of a design value. The other variables are Tailwind's own
      // ("--tw-*", "--font-weight-*", "--leading-*", "--default-transition-*").
      .filter(
        (variableName) =>
          /^(bg|text|border|icon|data|color|font|spacing|radius|shadow)(-|$)/.test(variableName) &&
          !variableName.startsWith("font-weight-"),
      );
    expect(variableNames).toContain("bg-primary");
    expect(variableNames).toContain("text-primary");
    expect(variableNames).toContain("border-default");
    expect(variableNames).toContain("border-focus");
    expect(variableNames).toContain("icon-default");
    expect(variableNames).toContain("font-body");
    expect(variableNames).toContain("text-base");
    expect(variableNames).toContain("text-xs");
    expect(variableNames).toContain("spacing");
    expect(variableNames).toContain("radius-md");
    expect(variableNames).toContain("radius-lg");
    expect(variableNames).toContain("shadow-lg");
    for (const variableName of new Set(variableNames)) {
      expect(tokenNames, `--${variableName}`).toContain(variableName);
    }
  });

  test("no color is written as a raw value", () => {
    const utilities = utilitiesLayer(cssOfClasses);
    expect(utilities).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(utilities).not.toMatch(/\b(rgb|rgba|hsl|hsla|oklch|oklab|lab|lch|color-mix)\(/);
  });

  test("no length is written in rem", () => {
    // A breakpoint of Tailwind ("lg:") is a media query with a width in rem. It
    // is Tailwind's own value for the width of the screen, not a length of a
    // component, so the width of a media query is left out of this check.
    // "max-md:" (phase 10, a table shown as blocks) is the same breakpoint, as "width < 48rem".
    const withoutBreakpoints = utilitiesLayer(cssOfClasses).replace(
      /@media \(width (>=|<) \d+(\.\d+)?rem\)/g,
      "@media (breakpoint)",
    );
    expect(withoutBreakpoints).toContain("@media (breakpoint)");
    expect(withoutBreakpoints).not.toMatch(/\d(\.\d+)?rem\b/);
  });
});

describe("the class of the state that must win comes later in the built CSS", () => {
  // Each pair: [the class that loses, the class that wins]. Both set the same
  // property and can match one element at the same time.
  test.each([
    // Button, ButtonLink, IconButton and the two buttons of SplitButton: the pointer over it wins over the look at rest.
    ["bg-primary", "hover:bg-primary-hover"],
    ["bg-surface", "hover:bg-subtle"],
    ["bg-surface", "hover:bg-danger-subtle"],
    ["border-default", "hover:border-hover"],
    ["bg-primary-subtle", "hover:bg-primary-muted"],
    ["text-body", "hover:text-primary"],
    ["text-icon", "hover:text-icon-strong"],
    // TextInput: the focus wins over the pointer, a field that is not valid wins over
    // both, and the pointer over a disabled field changes nothing.
    ["hover:border-hover", "focus:border-focus"],
    ["focus:border-focus", "aria-invalid:border-invalid"],
    ["hover:border-hover", "disabled:hover:border-default"],
    ["bg-surface", "disabled:bg-subtle"],
    ["text-primary", "disabled:text-tertiary"],
    // TextInput, size "md": the classes of a wide screen win over the classes of a small one.
    ["min-h-12", "lg:min-h-10"],
    ["py-2.5", "lg:py-2"],
    ["text-base", "lg:text-sm"],
    // Toggle: on wins over off.
    ["bg-surface", "peer-checked:bg-primary"],
    ["border-strong", "peer-checked:border-brand"],
    ["bg-current", "group-has-checked/toggle:bg-surface"],
    // TabNav: the current tab wins over the look at rest and over the pointer over it.
    ["hover:text-primary", "aria-[current=page]:text-brand"],
    ["hover:text-primary", "aria-[current=page]:text-primary"],
    ["border-transparent", "aria-[current=page]:border-brand"],
    // TabNav: the classes of a wide screen win over the classes of a narrow one.
    ["overflow-x-auto", "md:overflow-visible"],
    // Tabs: the selected tab wins over the pointer over it.
    ["text-secondary", "aria-selected:text-primary"],
    ["hover:text-primary", "aria-selected:text-primary"],
    // SplitButton: the open trigger wins over the look at rest, and the keyboard focus ring wins over the plain focus.
    ["bg-primary", "enabled:aria-expanded:bg-primary-hover"],
    ["focus:bg-subtle", "focus-visible:outline-2"],
    // Phase 8: forms and feedback.
    // Checkbox: checked wins over the look at rest and over the border of a changed value. The pointer over
    // it wins over checked for the border, as in Intraweb, and a checked box has its own darker background.
    ["border-strong", "checked:border-brand"],
    ["border-changed", "checked:border-brand"],
    ["bg-surface", "checked:bg-primary"],
    ["checked:border-brand", "hover:border-hover"],
    ["checked:bg-primary", "checked:hover:bg-primary-hover"],
    // RadioCard: a selected card and its circle win over the look at rest.
    ["border-default", "has-checked:border-brand"],
    ["bg-surface", "has-checked:bg-subtle"],
    ["border-[1.5px]", "checked:border-[6px]"],
    // PhotoPicker, "responsive": the classes of a wide screen win over the classes of a narrow one.
    ["h-17", "md:h-26"],
    ["w-15", "md:w-22"],
    ["gap-2", "md:gap-3"],
    ["overflow-x-auto", "md:overflow-x-visible"],
    ["not-has-checked:after:border-(color:--bg-surface)", "md:not-has-checked:after:border-transparent"],
    // ChoiceChip: chosen wins over the look at rest, and the pointer over a chosen chip wins over chosen.
    ["bg-surface", "has-checked:bg-primary"],
    ["text-primary", "has-checked:text-inverse"],
    ["border-default", "has-checked:border-transparent"],
    ["has-checked:bg-primary", "has-checked:not-has-disabled:hover:bg-primary-hover"],
    // Panel: the classes of a wide screen win over the classes of a narrow one.
    ["rounded-lg", "md:rounded-xl"],
    ["p-4", "md:p-6"],
    // EmptyState: the padding of a wide screen wins.
    ["px-4", "md:px-8"],
    // StatCard: the padding and the size of the number of a wide screen win.
    ["p-4", "md:p-5"],
    ["text-2xl/8", "md:text-3xl/10"],
    // Phase 9, Modal: the classes of a wide screen win over the classes of a narrow one.
    ["items-end", "md:items-start"],
    ["max-h-[92dvh]", "md:max-h-none"],
    ["overflow-y-auto", "md:overflow-visible"],
    ["rounded-t-2xl", "md:rounded-xl"],
    ["pl-4", "md:pl-6"],
    ["p-4", "md:p-6"],
    // Phase 9, Drawer: the same, for the footer and the width.
    ["px-4", "md:px-6"],
    ["w-full", "md:max-w-lg"],
    // Phase 9, DiscardConfirmation: the buttons are in a row on a wide screen.
    ["flex-col-reverse", "sm:flex-row"],
    // Phase 9, the menu of SplitButton and ActionMenu: the pointer over an action that cannot be chosen changes nothing.
    ["hover:bg-subtle", "aria-disabled:hover:bg-transparent"],
    // Phase 9, Tooltip: shown (the pointer over it, or the keyboard focus inside) wins over hidden.
    ["invisible", "group-hover/tooltip:visible"],
    ["opacity-0", "group-hover/tooltip:opacity-100"],
    ["invisible", "group-has-focus-visible/tooltip:visible"],
    ["opacity-0", "group-has-focus-visible/tooltip:opacity-100"],
    // Phase 10: data
    // Tr: the row of the open record wins over the row under the pointer.
    ["hover:bg-subtle", "aria-[current=true]:bg-selected"],
    // DataTable with stackOnMobile: the classes of a narrow screen win over the classes of a cell.
    ["border-b", "max-md:[&_td]:[border:0]"],
    ["py-2.5", "max-md:[&_td]:py-1.5"],
    // DataGrid: a row whose checkbox is checked wins over the row under the pointer,
    // and the header of the sorted column wins over the look at rest.
    ["hover:bg-subtle", "data-checked:bg-selected"],
    ["text-icon", "in-aria-[sort=ascending]:text-icon-brand"],
    ["opacity-60", "in-aria-[sort=descending]:opacity-100"],
    // TOR-1210, the button of a column filter: a filter that is on wins over the look at rest
    // and over the pointer, and the pointer over a filter that is on has its own background.
    ["text-icon", "data-active:text-icon-brand"],
    ["hover:text-icon-strong", "data-active:text-icon-brand"],
    ["hover:bg-muted", "data-active:bg-primary-subtle"],
    ["data-active:bg-primary-subtle", "data-active:hover:bg-primary-muted"],
    ["border-default", "data-active:border-brand"],
    // TOR-1212, a cell that is edited: the pencil is shown under the pointer and with the keyboard focus.
    ["opacity-0", "group-hover/editable-cell:opacity-100"],
    ["opacity-0", "group-focus-visible/editable-cell:opacity-100"],
    // DetailPanel: the width of a wide screen wins over the full width.
    ["w-full", "xl:w-90"],
  ])('"%s" comes before "%s"', (losingClass, winningClass) => {
    const losingIndex = cssFromSource.indexOf(`${selectorOf(losingClass)}`);
    const winningIndex = cssFromSource.indexOf(`${selectorOf(winningClass)}`);
    expect(losingIndex).toBeGreaterThan(-1);
    expect(winningIndex).toBeGreaterThan(losingIndex);
  });

  test("TOR-1212: the border and the background of a changed cell win over the pointer, the focus and a value that is not valid", () => {
    // "!" at the end of a class makes its declaration "!important", which no other class of the field has.
    for (const className of ["border-changed!", "bg-warning!"]) {
      const start = cssFromSource.indexOf(selectorOf(className));
      expect(start).toBeGreaterThan(-1);
      expect(cssFromSource.slice(start, cssFromSource.indexOf("}", start))).toContain("!important");
    }
  });

  test("the border of a field that is not valid is selected by aria-invalid", () => {
    expect(cssFromSource).toContain(`${selectorOf("aria-invalid:border-invalid")}[aria-invalid="true"]`);
  });

  test("a movement or a transition is only for a person who did not ask for less motion", () => {
    const motionClasses = classNames.filter((className) => /(transition|animate|ease)-/.test(className));
    expect(motionClasses.length).toBeGreaterThan(0);
    for (const className of motionClasses) {
      expect(className.startsWith("motion-safe:"), className).toBe(true);
    }
  });
});

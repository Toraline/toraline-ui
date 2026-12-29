# Changes

What changed in each version of `@toraline.tech/ui` and `@toraline.tech/tokens`, newest first. The two packages always have the same version, so one list covers both. The steps of a release are in [docs/releasing.md](docs/releasing.md).

The old package `@toraline/toraline-ui` (versions 0 and 1) is not in this list.

The date of a version is the date in the local time of the person who started the release. The releases so far were started from Brasília (UTC-3). The time that npm records for a version is in UTC, and can be the next day.

## Next version

### New

- DocumentRow: it takes the file of the document. With `onFileSelect` it has a button that opens the file selector, and a file can be dropped anywhere on it; with `onFileRemove` the file has a button that removes it. `accept`, `loading`, `progress` and `labels` go with them (OPS-91).
- DocumentRow: `orientation="vertical"` is a card, so several documents can be side by side (OPS-91).

### Changed

- DocumentRow: the status is beside the title, the name of the file is at the right of a row, and there is no empty space under the icon. An app written for 0.4.4 builds unchanged. An app that selects the part `data-slot="text"` now selects `heading` and `details` (OPS-91).

## 0.4.4 (2026-12-29)

An app can take a file from a person, show a list of documents with the status of each one, and say what went wrong and how to fix it. No new dependency. Only `@toraline.tech/ui` has something new; `@toraline.tech/tokens` has the same content as 0.4.3.

Two things to check in an app that uses `StateMessage`: a map with one value for each `StateMessageKind` needs a value for `warning`, or its typecheck fails; and `title` is now a text on the screen, not the HTML attribute.

### New

- DocumentRow: one document in a list, with its status, its file and a link that downloads it, who acts next, an action, and a place under the row for what went wrong (OPS-89).
- FileUpload: a form control that takes one file, chosen or dropped on it, with the states empty, sending (with a progress bar or a turning circle), done, failed and disabled. It goes inside `Field`, and `required` works in a native form (OPS-88).
- StateMessage: the kind `warning`, a title, how to fix the problem, and a button that closes the message (`title`, `fix`, `onClose`, `closeLabel`). With `announce={false}` a screen reader does not interrupt the person, for example with one message for each row of a list. Without them nothing changes on the screen (OPS-87).

## 0.4.3 (2026-12-23)

The login form can have a button that shows and hides the password. Nothing breaks: an app written for 0.4.2 builds unchanged. Only `@toraline.tech/ui` has something new; `@toraline.tech/tokens` has the same content as 0.4.2.

### New

- LoginForm: with the prop `passwordToggle` the password field has a button with an eye that shows the password as text and hides it again, with its two names in `labels` (`showPassword`, `hidePassword`). Without it nothing changes (OPS-86).

## 0.4.2 (2026-12-23)

A grid of photos has its two tiles: one that shows a photo, with a label and buttons, and one that adds a photo. An item of the bottom menu of a phone can be a button, for example to log out. An app can show which step of a task is open, and a progress bar can have one part for each unit. Nothing breaks when an app gives its items to `BottomNav`. An app whose own code reads `href` from a value of the type `BottomNavItem` now gets `string | undefined`, and must check it. Only `@toraline.tech/ui` has something new; `@toraline.tech/tokens` has the same content as 0.4.1.

### New

- PhotoTile: one photo in a grid of photos, with a place for a label, a place for buttons, an optional press on the photo, and the states sending, failed and no photo (OPS-73).
- AddPhotoTile: the tile that adds a photo, which opens the camera or the files of the device and gives the files to the app, one or more than one at a time (OPS-73).
- BottomNav: an item can have `onClick` in the place of `href`. It is then a button, for example to log out, and it is never the current item. Without it nothing changes (OPS-81).
- Steps: the steps of a task side by side, with a line and a name for each one, which shows the open step and the ones before it (OPS-83).
- ProgressBar: with the prop `segmented` the bar has one part for each unit of `max`, for example 4 of 5 places, and the text shows the two numbers ("4/5"). Without it nothing changes (OPS-84).

## 0.4.1 (2026-12-22)

An icon can show a number at its corner, for example the items in a cart, and a choice between a few options can be shown as cards or as chips. An item can have a small label with a pointed end, and a list of small photos that choose the main one. Nothing breaks: an app written for 0.4.0 builds unchanged. Only `@toraline.tech/ui` has something new; `@toraline.tech/tokens` has the same content as 0.4.0.

### New

- IconWithCount: an icon with a number at its top right corner, for example the items in a cart, with the prop `behind` for the color of the ring around the number (OPS-70).
- BottomNav: an item can have `count`, a number at the corner of its icon, and `countLabel`, its text for a screen reader ("Cart, 3 items"). Without them nothing changes (OPS-70).
- RadioCard: one option of a list where only one can be chosen, a radio button that looks like a card, with a title and a short text (OPS-74).
- FieldGroup: the group around a list of radio buttons or checkboxes, with its name, a hint and an error message (OPS-74).
- ChoiceChip: one option of a short list as a chip, for example to filter a list, a radio button (only one) or a checkbox (any number) (OPS-75).
- FieldGroup: the prop `layout` places the options one under the other, side by side on more lines, or on one line that scrolls sideways and opens at the chosen option (OPS-75).
- ItemTag: a small label that says one thing about an item, for example its price or "Main" on a photo, with a pointed or a straight right end (OPS-78).
- PhotoPicker: a list of small photos where the person chooses the one the app shows large, in a row or in a column, that scrolls when there are many (OPS-79).

## 0.4.0 (2026-12-16)

Step 1 of the milestone Desktop UI (OPS-7): the components that the apps of Toraline built on top of the library moved into it, and the catalog has a section "Pages" with example pages built only with the library's components. This version also has the components of an app made first for the phone: BottomNav, FloatingActionButton, Sheet, ActionBar, the layout `"mobile-first"` of AppShell, and the phone versions of TopBar, UserMenu, ActionMenu, ListItem, IconButton and Drawer. Nothing breaks: an app written for 0.3.1 builds unchanged. The `options` prop of Select and the `open` prop of Modal replace the components `SelectField` and `Dialog` of the apps.

### New

- FilterBuilder: a button "Filters" with a panel to build a filter from conditions (a field, an operator and a value, joined with AND or OR, with NOT and groups), with the filter model (`applyFilter`, `emptyFilter`, `filterProblems` and the other functions) and the prop `labels` with English defaults, moved from Intraweb (OPS-8).
- MonthCalendar: a month calendar with the grid of the weeks from the breakpoint `md` and the list of the days with items under it, with `locale`, `labels` and `linkComponent`, moved from Intraweb (OPS-9).
- RecordDetail: the full detail of a record, next to the table (`panel`) or on its own page (`page`), with a header that stays at the top, a link "Full screen", a menu of actions and a close button, moved from Intraweb (OPS-10).
- RecordDetailActions: the save button of a form, in the header of the RecordDetail around it or at the end of the form, with the hook `useInRecordDetail`, moved from Intraweb (OPS-10).
- ListWithDetail: a table with the detail of the open record next to it, with the helper `isPlainClick` for the link that opens it, moved from Intraweb (OPS-10).
- BackToListLink: the link "Back to the table" above the detail on its own page, moved from Intraweb (OPS-10).
- ListSelect: a select whose open list has the look of the library, for one value or several, with the texts as `labels`, moved from the portfolio site (OPS-11).
- MultiSelectList: a choice of several items of a long list, always open, with a search field and a list of checkboxes, with the texts as `labels`, moved from Intraweb (OPS-11).
- MoveButtons: two buttons that move a row of a list or a table one position up or down, with a live region that tells a screen reader the move and the focus kept on the row, moved from Intraweb (OPS-12).
- DragHandle and useDragReorder: reorder the rows of a list or a DataGrid by a drag, with the functions `moveKey` and `applyOrder` and the class `dragRowClass` of the marked rows, moved from Intraweb (OPS-12).
- Markdown: text written in Markdown, rendered with headings, lists, links, bold and italic text and tables; HTML inside the text is shown as text, moved from Intraweb (OPS-13).
- MarkdownEditor: a text field for Markdown with the tabs "Write" and "Preview", made of Tabs and Textarea, with English texts in the prop `labels`, moved from Intraweb (OPS-13).
- `@toraline.tech/ui` has 2 new dependencies, the packages Intraweb already ships: `react-markdown` 10.1.0 and `remark-gfm` 4.0.1, both MIT (OPS-13).
- ListItem: the prop `chevron` (`false` hides the arrow on the right of a link or a button), the prop `trailing` (an action or an icon at the right end, next to a link or a button and not inside it), and the prop `size`, `"md"` (at least 64 pixels, the default) or `"sm"` (at least 48 pixels, for the rows of a menu or a settings page), with the list `listItemSizes`. Without the props the item looks the same; its root has the attribute `data-size` (TOR-1378).
- Sidebar: the side menu of a desktop app, open (288 pixels, the sections with their apps and pages) or closed (80 pixels, only the icons, each with a tooltip), with the link to the home page, the button that opens or closes it and a `footer` slot, moved from Intraweb (OPS-14).
- NavTree: the sections of the menu with their apps; an app with pages is an accordion, with a guide line and a mark next to the current page, moved from Intraweb (OPS-14).
- NavLink: one link of the menu, with an icon, a text and the number of pending items, moved from Intraweb (OPS-14).
- FloatingActionButton: the round button for the main action of a main page, a circle of 56 pixels in the brand color, fixed at the bottom right above the safe area of a phone, or above BottomNav with `aboveBottomNav`; a button, or a link with `href` and `linkComponent` (TOR-1371).
- Avatar: the picture of a person, or the initials of their name, in a circle of 32, 40 or 96 pixels, moved from Intraweb (`UserAvatar`) (OPS-16).
- IconButton: the prop `dot`, a dot of 8 pixels at the top right corner of the icon that says something is new, for example unread notifications; its text is added to the name for a screen reader ("Notifications, 3 unread"). Without the prop nothing changes (TOR-1373).
- UserMenu: the avatar of the signed-in person as a button that opens a menu (`role="menu"`, arrow keys, Escape) with their name, the links of their personal area and an action such as "Sign out", moved from Intraweb (OPS-16).
- TopBar: the slot `leading` at the left, an optional `pageLabel`, and the back arrow of an inside page (`back`, a link or a button with a name for a screen reader, with `linkComponent`); the buttons of `action` are in a row with `data-slot="actions"`, 4 pixels apart instead of 8 (TOR-1372).
- Card: the plain box around one item, as a `div`, an `article`, a `section` or an `li`, in the variants `subtle` (the color of the page, a pale border) and `strong` (its own surface, a border and a shadow), moved from the portfolio (OPS-17).
- Modal: the prop `open`. With `open={false}` the Modal renders nothing, moves no focus and does not lock the scroll of the page; with `open={true}` or without the prop it behaves as before. An app can keep the Modal in its tree, as the apps did with their own `Dialog`, which Modal replaces: merged from the portfolio and the boilerplate (OPS-18).
- Modal: the prop `fallbackFocus`, a ref to the element that gets the focus when the dialog closes and the element that opened it left the page, for example the button of a deleted row. From the `Dialog` of the portfolio and the boilerplate (OPS-18).
- Sheet: a panel that rises from the bottom of a phone for menus, options and short forms, a dialog in the middle of the screen from the breakpoint `md`, with a handle that closes it with a swipe down, an optional `footer` that stays at the bottom, `hideTitle`, and the focus, keyboard and dark layer of Modal (TOR-1375).
- ActionMenu: on a phone (narrower than 768 pixels when the button is pressed), the actions open in a Sheet, one row of 48 pixels per action with its icon; a disabled action shows its hint. The new prop `sheetTitle` is the visible title of the Sheet. From 768 pixels the menu is the same as before (TOR-1380).
- ListItem: the prop `disabled`, a button with `aria-disabled="true"` that does nothing and keeps the focus, with half of its opacity and no chevron, for an action that is not available now (TOR-1379).
- UserMenu: on a phone (narrower than 768 pixels when the button is pressed), the items open in a Sheet with the large avatar, the name and the description at the top and one row per item; links have a chevron, a disabled action shows its hint. From 768 pixels the menu is the same as before (TOR-1379).
- Drawer: the prop `side`, `"right"` (the default) or `"left"`, for a panel that opens from the left, with its round corners on its right from the breakpoint `md`; `<body>` also gets `data-drawer-side`, and the list `drawerSides` and the type `DrawerSide` are exported. Without the prop nothing changes (TOR-1376).
- LoginForm: the form of a login page, an email field, a password field and one button, with `labels` in English by default, `error` as an alert above the button and `pending` while the sign-in runs, moved from the portfolio monorepo and the boilerplate (OPS-19).
- BottomNav: the menu fixed at the bottom of a phone, with 3 to 5 links to the main pages; the current one shows its icon and its name in a dark pill and has `aria-current="page"`, the others only the icon, above the safe area of the phone (TOR-1370).
- Pagination: the page controls of a list that is not a table, a `<nav>` with the button for the page before, the page that is shown and the button for the page after, with `labels` in English by default, moved from the portfolio monorepo (OPS-20).
- Select: the prop `options` (a list of `{ value, label, disabled? }`, type `SelectOption`) renders the `<option>` elements when `children` is not given, so `<Field label="..."><Select options={...} /></Field>` replaces the component `SelectField` of the portfolio monorepo and of the boilerplate; no new component (OPS-21).
- Skeleton, SkeletonValue and SkeletonGroup: the gray shapes shown while content loads, one shape sized by classes, a shape inside a line of text with a word for a screen reader, and the group of shapes of one part of a page that says once what is loading (`role="status"`, `aria-busy`), moved from the portfolio (OPS-22).
- StateMessage: one line that says the state of a list or a page, `loading`, `empty` or `error`, in a bordered box with an optional action under the text (`role="status"` for loading and empty, `role="alert"` for error), moved from the portfolio (OPS-23).
- ActionBar: a bar fixed at the bottom of an inside page, with one or two buttons (one as wide as the bar, two in halves), on the surface color with a line at the top, above the safe area of the phone (TOR-1377).
- TagBadge: a tag with its name and a dot in the color the app chooses (`#RRGGBB`), the text and the background as token classes, moved from the boilerplate (OPS-24).
- AppShell: the frame of a page of an app, with the slots `sidebar` (shown from 1024 pixels), `topBar`, `phoneNavigation` (both hidden from 1024 pixels), `banner` and the content in a `<main>` with the id of the skip link, moved from Intraweb (OPS-15).
- AppShell: the prop `layout` with the new value `"mobile-first"`, for an app made for phones that also works on a desktop: no side menu, the top bar and `phoneNavigation` at every width, and the page in a centered column of 640 pixels. Two new slots, `floatingAction` (a FloatingActionButton above BottomNav) and `bottomBar` (an ActionBar of an inside page), and the space under the content leaves room for each bar. The default, `"sidebar"`, is unchanged (TOR-1374).
- ModuleShell: the header of a module, with the name of the module, the title and the description of the current app, the main action of the page, and the message for a person who may see no app of the module, moved from Intraweb (OPS-15).
- TopBar: the bar of 56 pixels at the top of a small screen, with the names of the current module and page and the actions of the app, moved from Intraweb (OPS-15).
- SkipLink: the first link of a page, hidden until it has the focus; a press moves the focus to the main element, moved from Intraweb (OPS-15).
- OfflineBanner: the band in the warning colors that says the device has no connection, shown when the app gives `offline`, moved from Intraweb (OPS-15).
- The catalog has a section "Pages": 5 example pages built only with the components of the library, a finance dashboard, an e-commerce list with filters and a cart, a personal calendar with the details of the selected day, an editable list with a details view and filters, and a food menu. The description of each page lists the parts that have no component yet (OPS-25 to OPS-29).

## 0.3.1 (2026-11-16)

Fixes found when the app Intraweb installed version 0.3.0 and compared 279 screenshots taken before and after (TOR-1223). After this version Intraweb needs no workaround, and the differences that version 0.3.0 recorded as known are gone. Nothing breaks: an app written for 0.3.0 builds unchanged. Two changes can be seen in an app that is not Intraweb; they are first in the list.

### Changed: what an app can see

- DataGrid, rows inside a row (`subRows`): on a screen less than 768 pixels wide, a cell of an item shows only its value, as in Intraweb. Version 0.3.0 showed the name of the column before each value.
- Dark theme, three colors are now Intraweb's, the same as in the light theme: the small bar at the top of a Modal shown as a sheet (`#d0d5dd`, was `#414651`), the dot of a neutral StatusBadge (`#98a2b3`, was `#61646c`) and the ring of a CheckboxControl with `changed` (`#fedf89`, was `#93370d`).

### Fixed

- Field: the space before the mark of an optional field is inside the mark, so the mark is where Intraweb draws it (it was about 0.3 pixels to the right).
- Field: a child that is not the control, for example a `<div>` around the control and a button, no longer receives `id`, `aria-describedby` and `aria-invalid`. Before, the `<div>` got the id of the control too, and a click on the label did not move the focus to the field. Field now finds the control inside by its id (`<Field id="x"><div><TextInput id="x" /></div></Field>`) and links the hint and the error message to it. A function as `children` still works.
- Popover: an element inside the panel with `autoFocus` gets the focus when the panel opens. Before, the focus stayed on the button.
- DataGrid: the field that chooses the number of rows of a page is as wide as its content (74 pixels with the sizes 10, 25, 50 and 100), as in Intraweb. It was 80 pixels. `selectComponent` now receives `className="w-full"` in the place of `"w-20"`.
- DataGrid: the row above the table always has its right part, also when it is empty, as in Intraweb. On a narrow screen the search field above a view (`renderView`) was 8 pixels wider.
- Text size of the page other than 100% (Intraweb offers 90%, 115% and 130%): a line of text has the height it has in Intraweb. Before, a line of `text-sm` was 23 pixels at 115% where Intraweb's is 22.98, and some lines moved by 1 pixel. The components now write a font size the way Intraweb does: alone (`text-sm`) where Intraweb writes it alone, and with a line height (`text-sm/5`) only where Intraweb uses a text style.

### New

- `@toraline.tech/tokens`: 3 level 2 color tokens with the same value in the light and the dark theme: `--bg-handle` (class `bg-handle`), `--data-neutral` (`bg-data-neutral` and the other classes of the data group) and `--border-changed-ring`. They are the 3 colors of the dark theme listed above. A theme of an app can change them. There are now 62 color tokens.
- `@toraline.tech/tokens`: the Tailwind preset writes the line height of `text-xs`, `text-sm`, `text-base` and `text-lg` into the class, as a ratio of the font size (Tailwind's own values). The computed line height of these classes in an app does not change. An app that sets `--text-sm--line-height` in its own `@theme` after the preset still wins.
- DataGrid: the labels `selectedCount`, `pageRange` and `pageOf` can return elements, not only a text. An app that writes them in the pieces Intraweb used gets the exact letters of Intraweb (the README of `@toraline.tech/ui` has the code).

### License

- The library is released under the MIT license (TOR-1200). Both packages have `"license": "MIT"` and the file `LICENSE`. The versions 0.1.0, 0.2.0 and 0.3.0 were published with no license file.

### Documentation

- A width class of the app (`w-24`, `w-auto`) on TextInput, DecimalInput, Select and Textarea wins over the full width of the control. It was already so; the README now states it with an example. In Intraweb before the library the full width won, so an app that moves from Intraweb's own components removes the width classes that did nothing.

## 0.3.0 (2026-11-15)

The DataGrid gets the parts of Intraweb's grid that version 0.2.0 left out (TOR-1209). Nothing breaks: a grid written for 0.2.0 works unchanged.

### New

- DataGrid: the filter of a column (TOR-1210). A column with `filter` has a small button in its header that opens a panel with a list of choices (`type: "options"`, with `defaultValues`) or a text field (`type: "text"`). The state of the grid (`DataGridState`, `defaultState`, `onStateChange`) has the new field `filters`. "Clear filters" puts every filter back to its default. New labels: `filterColumn`, `filterChoices`, `filterSelectAll`, `filterClear`, `filterContains`. New types: `DataGridColumnFilter`, `DataGridOption`, `DataGridFilters`, `DataGridFilterValue`.
- DataGrid: the menu "Columns" (TOR-1211). `columnsMenu` adds a button at the right of the toolbar that opens a list with a checkbox for each column. A column can be `required` (always shown, not in the menu) or `defaultHidden` (hidden until a person turns it on). The app can keep the choice: `hiddenColumns` gives the hidden columns and `onHiddenColumnsChange` reports each change. The README and the playground (`/data/grid-parts`) have an example that saves the choice in `localStorage`. New labels: `columns`, `visibleColumns`, `resetColumns`.
- DataGrid: a cell is edited in place (TOR-1212). A column with `editor` (`"text"`, `"number"`, `"select"`, `"checkbox"`) and `editOnClick` shows the library's TextInput, DecimalInput, Select or CheckboxControl in the cell. The app saves the value in the new prop `onSaveCell`, which returns a promise. The grid shows the pending state ("Saving…") and, when the promise is rejected, the error text, which the app can give with `getSaveErrorMessage`. Enter saves, Escape gives up, leaving the field saves. `canEdit` refuses single records. New labels: `cellLabel`, `editCell`, `saving`, `saveFailed`, `selectPlaceholder`. New types: `DataGridColumnEditor`, `DataGridCellValue`.
- DataGrid: rows inside a row (TOR-1213). `subRows` gives each row an arrow (a button with `aria-expanded`) that shows the items of the record in a small table under the row, with their own columns, buttons and footer. A cell of an item is edited in place with `subRows.onSaveCell`. New labels: `showSubRows`, `hideSubRows`, `subRowsCaption`, `noSubRows`. New type: `DataGridSubRows`. `DataGridProps` and `DataGrid` have a second generic type for the items, with a default, so `DataGridProps<Row>` still works.
- DataGrid: another view in the place of the table (TOR-1214). `renderView` receives the rows after the search and the filters and returns the view, for example a calendar. The search field and the toolbar stay above it, and the filters of the columns move to the toolbar as buttons with the name of their column.
- DataGrid: an example that keeps the state of the grid in the address of the page (TOR-1215). The library still imports no router. The README (`packages/ui/README.md`, "Keeping the state in the address of the page") and the playground (the route `/data/address`) have an adapter of 2 files for Next.js, built on `defaultState` and `onStateChange`. It uses the query parameter names of Intraweb: `busca`, `ordem`, `f-<column>`, `pagina`, `por-pagina`.
- DataGrid: the mode that edits the table (TOR-1216). `onSaveRow` adds the button "Edit table". In the mode every cell of a column with `editor` is a field, and one button saves each changed row as one: the app receives the record and only its changed cells, and returns a promise. The grid shows the pending state, and the error text of a refused row under that row. New labels: `editTable`, `noChanges`, `changedRows`, `cancelEditing`, `saveChanges`, `savingChanges`, `rowError`. New type: `DataGridRowChanges`.

### Changed

- The type `DataGridState` has the new field `filters`. An app that builds a full `DataGridState` object itself must add `filters: {}`. An app that only reads the state of `onStateChange`, or gives a part of it to `defaultState`, changes nothing.
- DataGrid: the row above the table has 2 groups, as in Intraweb: the search field, the toolbar of the screen and "Clear filters" on the left, and the menu "Columns" on the right. The element with `data-slot="toolbar"` is still the outermost one. Without the menu nothing looks different.

## 0.2.0 (2026-11-15)

The components get the shape of the same components of the app Intraweb: variants, sizes, props, measures and states (phase 7, TOR-1123). After this version a screen of Intraweb can import these components from the library and look the same.

### Breaking changes, with what an app must change

- **`Input` is removed. `Field` and `TextInput` replace it.** `Input` was a text field with its own label and error message. Now `Field` has the label, the hint and the error message, and `TextInput` is only the text field, as in Intraweb. To move an app:

  | Before | After |
  |---|---|
  | `import { Input } from "@toraline.tech/ui"` | `import { Field, TextInput } from "@toraline.tech/ui"` |
  | `<Input label="Title" name="title" error={titleError} />` | `<Field label="Title" error={titleError}><TextInput name="title" /></Field>` |
  | `<Input aria-label="Search" name="search" />` (no visible label) | `<TextInput aria-label="Search" name="search" />` |
  | `id="title"` on `Input` | `id="title"` on `Field` or on `TextInput`; one is enough |
  | `className` on `Input` (it went to the element around the label, the field and the message) | `className` on `Field` for that element; `className` on `TextInput` for the `<input>` |
  | `ref`, `name`, `value`, `onChange`, `placeholder`, `disabled`, `type` on `Input` | The same props on `TextInput` |
  | CSS of the app that selects `[data-slot="field"]` | Select the `<input>` with a class the app gives to `TextInput` |
  | The type `InputProps` | `TextInputProps` and `FieldProps` |

  What looks different: the field is 48 pixels high on a small screen and 40 pixels on a screen 1024 pixels wide or more (it was about 50 pixels everywhere). With the focus it shows a border and a ring (it showed an outline). The error icon is a triangle (it was a circle with a cross). A field with an error keeps its red border while it is disabled.

- **Tabs: the props of the selected tab have new names.** `selectedId` is now `value`, `onSelectedIdChange` is now `onChange`, and `defaultSelectedId` is now `defaultValue`. The app renames the 3 props. The behaviour is the same.
- **Tabs: the look is the segmented control of Intraweb.** The row is a quiet rounded track, and the selected tab is a raised white piece. It was a row with a line under the selected tab; that look is now the variant `primary` of TabNav, for tabs that are links to routes. The font size of a tab is 14 pixels (it was 16).
- **Toggle: the size is fixed, and the label is smaller.** The switch is 36 pixels wide and 20 pixels high, and its label has 14 pixels. Before, the switch had its size in `em`: a font size class on Toggle (`className="text-lg"`) made the switch larger. Now such a class changes only the label. A disabled switch has half of its opacity (it was grey).
- **BreadCrumbs: smaller text.** The text has 14 pixels in the weight 500 (it was 16 pixels, bold), and the current page has the same size as the links (it was larger). The app changes nothing.
- **SplitButton: the sizes of Button.** The two buttons are 40 pixels high with text of 14 pixels, as the primary Button in the size `md`. Disabled buttons have half of their opacity (they were grey). The arrow is a thin line. The actions of the menu have the weight 400 (they were bold) and less padding, as the menu of actions of Intraweb. The app changes nothing.
- **ThemeToggle: the look of the secondary Button in the size `md`.** 40 pixels high, text of 14 pixels, no pointer cursor.
- **Button: new sizes.** The heights are now 32 pixels (`sm`), 40 (`md`) and 48 (`lg`), with the paddings of Intraweb. The font size is 14 pixels for `sm` and `md` (it was 16 for `md`) and 16 for `lg` (it was 18). The app changes nothing; a layout that depended on the old heights must be looked at.
- **Button: a disabled button has half of its opacity**, in the colors of its variant, as in Intraweb. It was grey for every variant. An app that gave `disabled:` color classes to a Button can remove them.
- **Button: no pointer cursor.** The pointer over a button is the normal arrow, as in Intraweb and as Tailwind CSS 4 sets it. An app that wants the hand gives `className="cursor-pointer"`.

### New

- Button: the variants `soft` (a quiet background in the brand color) and `ghost` (no background and no border). The list `buttonVariants` now has 5 values: `primary`, `secondary`, `soft`, `danger`, `ghost`.
- Button: the prop `icon`, an icon component shown before the text: `<Button icon={Plus}>`. An icon of the package `lucide-react` works as it is. The library does not depend on `lucide-react`. The type is `IconComponent`.
- Button has no `"use client"` any more, so a Server Component can give it an icon component. Only its `<button>` runs in the browser.
- ButtonLink: a link that looks like a Button, with the same variants, sizes and icon. It renders an `<a>`, or the link component the app gives in `linkComponent`, for example the `Link` of `next/link`. The library does not import Next.js.
- IconButton: a button that shows only an icon, with the variants `ghost`, `secondary`, `soft` and `primary` and the sizes `sm`, `md` and `lg` (32, 40 and 48 pixels). The types require `aria-label`.
- Field: wraps any form control with a label, a hint, an error message with its icon, and the mark of an optional field. It links them to the control for a screen reader: `id`, `aria-describedby` and `aria-invalid`.
- TextInput: a text field with the sizes `md` and `sm`, an icon on the left (`icon`), and the focus, disabled and not valid looks of Intraweb's text field. The list `controlSizes` and the type `ControlSize` are the sizes of every form control.
- TabNav: tabs where each tab is a link to a route, in two looks: `primary` (a line under the current tab) and `secondary` (the segmented control). The app gives the current path (`currentPath`) and its link component (`linkComponent`). The current tab has `aria-current="page"`.
- Tabs: `content` of a tab is optional. An app that shows the content itself gives no content and reads the selected tab from `value`. The type of `value` is the ids of the tabs when they are written as fixed texts.
- `@toraline.tech/tokens`: the token `--text-xs` (the class `text-xs`, 12 pixels), the font size of the hint of Field. `createTheme` accepts `textSizes.xs`. There are now 76 level 2 tokens. A theme that an app built with `createTheme` gets the token by itself.
- Select (phase 8, TOR-1124): a native `<select>` with the box, the sizes `md` and `sm` and the focus, disabled and not valid looks of TextInput, and the arrow of Intraweb's select. It goes inside Field.
- Textarea (phase 8): a native `<textarea>` with the box and the focus, disabled and not valid looks of TextInput. It goes inside Field.
- DecimalInput (phase 8): a TextInput for a number with decimals, with the decimal keyboard of a phone. The functions `parseDecimalInput` (the typed text as a number, with a comma or a point as the decimal mark) and `decimalToInput` (a number as the text of the field) come with it.
- Checkbox and CheckboxControl (phase 8): a checkbox with its label, and only the box (20 pixels) for a list or a table. The box is a real `<input type="checkbox">`. `changed` on CheckboxControl marks a value that is not saved yet.
- StatusBadge (phase 8): a badge with the state of a thing, in the variants `neutral`, `success`, `warning`, `error` and `info`, with an optional dot.
- CountBadge (phase 8): a small pill with a number, in the variants `warning` and `brand`. `label` says what the number means to a screen reader.
- Panel (phase 8): the card that groups content, with an optional title, subtitle and actions.
- EmptyState (phase 8): what a list or a page shows when it has nothing to show: an icon, a title, a text and one action.
- ProgressBar and ProgressRing (phase 8): how much of a whole is done, as a line or as a circle, in the tones `brand`, `success`, `warning` and `danger`. The ring has the sizes `md` and `sm`. A screen reader says the label and the value. StatCard gets the prop `progress`, a progress bar at the bottom of the card.
- StatCard (phase 8): a card with one number, its label, an icon and how the number changed, in the tones `default` and `tinted`.
- `@toraline.tech/tokens` (phase 8): the tokens `--text-2xl` (the class `text-2xl`, 24 pixels) and `--text-3xl` (the class `text-3xl`, 32 pixels), the font sizes of the number of StatCard. `createTheme` accepts `textSizes["2xl"]` and `textSizes["3xl"]`. There are now 78 level 2 tokens. With the preset, the class `text-3xl` is 32 pixels; with Tailwind CSS alone it is 30 pixels. An app that uses `text-3xl` with the preset gets text 2 pixels larger.
- Overlays (phase 9, TOR-1125). An overlay is a part of the screen that opens above the page. They are written by hand, from the overlays of Intraweb, and an app sets up nothing for them.
- `useAnchoredPanel`: a hook that places a floating panel (a menu, a popover, a filter) next to the button that opened it, on the other side when there is no room, and inside the window. `computeAnchoredPosition` is the same rule as a plain function.
- CloseButton: the button with a cross that closes a dialog or a side panel. Its name for a screen reader is `"Close"` unless the app gives `aria-label`.
- Modal: a dialog above the page, in the sizes `md`, `lg`, `xl` and `full`. The focus goes into it, Tab stays inside, Escape closes only the newest overlay, and the focus goes back to the element that opened it.
- Drawer: a panel on the right side of the screen with a footer that stays at the bottom. It leaves the page next to it usable. It has the same 3 focus rules as Modal. While it is open, `<body>` has the attribute `data-drawer-open`.
- DiscardConfirmation: the question before something a person typed is lost. Modal and Drawer show it by themselves when they get the prop `discardConfirmation` with its 4 texts.
- DeleteOverlay: the dialog that asks before something is deleted, with the states `pending`, `error` and `blocked`. Every text of the 2 confirmation dialogs is a prop of the app.
- ActionMenu: a button (3 dots, or a text with an arrow) that opens a menu of actions next to it. The menu and the menu of SplitButton are the same code.
- SplitButton: Escape in its menu no longer reaches a Modal or a Drawer that the SplitButton is in, so the key closes only the menu. Nothing else changed.
- Popover: a button with a floating panel under it. Escape and a press outside close it. It opens above when there is no room below, and stays inside the window.
- Tooltip: a small label next to an element, shown on hover and on keyboard focus. A screen reader says its text as the description of the element. Escape hides it.
- DataTable, with the parts `Tr`, `Th`, `Td`, `ActionsTh` and `DataTableMessage`: a real `<table>` inside a card, with the look of Intraweb's DataTable. The table needs a name (`caption`, `aria-label` or `aria-labelledby`). `Th` and `Td` have `align`; `Tr` has `selected` (the row of the open record, `aria-current="true"`) and `hoverable`; `ActionsTh` is the header of the column of the buttons of each row; `DataTableMessage` is the row of an empty or a loading table. A table wider than its box scrolls sideways and can then be scrolled with the keyboard. `stackOnMobile` shows each row as a block on a screen less than 768 pixels wide (phase 10, TOR-1126).
- DataGrid: a table of records with a search field, a sort by column (`aria-sort`), pages, a selection with a bar of actions, a footer row with totals, groups of rows, a row of extra content, and the states empty, no result and loading. It has the look of Intraweb's DataGrid. The app gives every record; the grid loads no data. Its texts are the prop `labels`, with English defaults. `defaultState` and `onStateChange` let an app keep the search, the sort and the page in the address of the page. `checkboxComponent` and `selectComponent` take the app's checkbox and select; the defaults are the ones of the browser. Not moved from Intraweb yet: the filter of a column, the choice of columns, the editing of cells and the rows inside a row (phase 10, TOR-1126).
- ListItem: one row of a list of records, with an icon, a title, a second line, a value and a status. With `href` it is a link (the app gives its link component in `linkComponent`), with only `onClick` a button, with neither a row that cannot be pressed. The selected item has `aria-current="true"`. It has the look of Intraweb's ListItem (phase 10, TOR-1126).
- DetailPanel: the detail of the selected record, shown next to a list: an `<aside>` named by its title, with a status, a close button (`onClose`, `closeLabel`), the fields of the record as a list of names and values, more content and a footer for the actions. It is 360 pixels wide from a screen 1280 pixels wide. It has the look of Intraweb's DetailPanel (phase 10, TOR-1126).

## 0.1.0 (2026-11-15)

The first version of the new library. Inside Toraline it is called "V2". It is a pre-release: tested in Toraline's own apps, not used for real yet. Version `1.0.0` comes after the full rebrand. It replaces `@toraline/toraline-ui`, and nothing of the old package works unchanged with it.

- `@toraline.tech/tokens`: the design tokens as CSS files, the themes `light` and `dark`, the function `createTheme` that builds the theme of an app, the functions that save the chosen theme in a cookie, and the Tailwind CSS 4 preset. The tokens have the names and the values of the design system of the app Intraweb.
- `@toraline.tech/ui`: the components Button, Input, Toggle, Tabs, BreadCrumbs and SplitButton, the CSS line that makes Tailwind CSS build their classes (`@toraline.tech/ui/tailwind.css`), and the theme provider, hook and toggle (`@toraline.tech/ui/theme`).
- Needs React 19 and Tailwind CSS 4.

### The default look is the look of Intraweb (phase 6, TOR-1122)

Intraweb is an app of Toraline. Since this change the default look of the library is the look of Intraweb, and the tokens and the Tailwind classes have the names Intraweb uses. Nothing was published before this change, so no published version breaks. These points break an app that used the packages from `make pack` before 2026-11-15. The full table old name → new name is in [docs/decisions.md](docs/decisions.md), in the entries of TOR-1131 and TOR-1134.

- **Breaking: the level 2 color tokens have new names.** The 17 color tokens are replaced by 59 tokens in 5 groups, with the names of Intraweb: `--bg-*` (a background), `--text-*` (a text), `--border-*` (a border), `--icon-*` (an icon), `--data-*` (a chart or a progress bar). Examples: `--bg-page`, `--bg-surface`, `--bg-primary`, `--text-primary`, `--text-inverse`, `--border-default`, `--border-focus`.
- **Breaking: the Tailwind classes of the colors have new names, and a token is a class of its group only.** `--bg-primary` is the class `bg-primary` and nothing else; `--text-primary` is `text-primary`; `--border-default` is `border-default`; `--icon-default` is `text-icon`; `--border-focus` is also `outline-focus`. Two class names existed before and now mean something else: `text-primary` is the main text color (it was the brand color; the brand color as text is now `text-brand`), and `bg-surface` is a card or a field (it was the page; the page is now `bg-page`).
- **Breaking: the level 1 colors are the color scales of Intraweb.** `--color-slate-*`, `--color-brand-*`, `--color-pink-*`, `--color-cream-100`, `--color-green-*`, `--color-orange-*`, `--color-red-*`. The first colors of the library are removed. Each scale color is also a Tailwind color (`bg-brand-700`), and replaces the Tailwind color with the same name (`red-600`).
- **Breaking: the light and the dark theme have the values of Intraweb.** The main color is a blue-grey (`#42637c` in the light theme, `#8eaec5` in the dark theme). It was another color.
- **Breaking: one radius token and one shadow token become 4 and 5.** `--radius-md`, `--radius-lg`, `--radius-xl`, `--radius-2xl` (classes `rounded-md` to `rounded-2xl`) and `--shadow-sm`, `--shadow-card`, `--shadow-lg`, `--shadow-xl`, `--shadow-2xl` (classes with the same names). The level 1 radius and shadow sizes are removed.
- **Breaking: the default fonts are Inter (normal text) and Poppins in the weights 400, 500 and 600 (headings and buttons).** They were the fonts of the device. The library downloads no font: the app loads the two fonts, with `next/font` and the variables `--font-inter` and `--font-poppins`, or with font files whose family names are `Inter` and `Poppins`. The guide shows both ways. An app that loads no font shows a font of the device.
- **Breaking: `createTheme`, the keys of `colors`.** A key is now the full name of a token without the two dashes: `"bg-primary"`, not a name without its group. A new name that starts with `bg-`, `text-`, `border-`, `icon-` or `data-` adds a token of that group and one Tailwind class (`"bg-promo"` adds `--bg-promo` and `bg-promo`). Any other new name still adds `--color-<name>`, a color for every CSS property. `createTheme` throws an error for a name with no group that is the end of a class of the library, for example `primary`; the error names the token to write.
- **Breaking: `createTheme`, the field `radius`.** One value now changes `--radius-md`. An object changes each size: `{ md, lg, xl, "2xl" }`.
- **Breaking: `createTailwindTheme`** writes a color of one group as a line of a block `@theme inline`. An app does not read that text, so an app changes nothing.
- **Breaking: the type `ThemeColorName`** is now the name of a color token (`"bg-primary"`). `ThemeTokenName` and `themeTokenNames` have the new names. The object `primitives` has the new level 1 names.
- **Breaking: the look of the 6 components.** Each part has the token of the same part of Intraweb's component. The `danger` Button is red text on a white background with a red border (it was a red background). The `secondary` Button and the field of Input have a grey border. A switch that is on has the main color (it was green). A selected tab has the brand color. Buttons and tabs have the font Poppins in the weight 500. Props and behaviour do not change.
- New: `createTheme` accepts `shadows` (`sm`, `card`, `lg`, `xl`, `2xl`).
- New: the 9 text styles of Intraweb, as classes of the Tailwind preset: `heading-page`, `heading-section`, `heading-card`, `display-number`, `display-number-sm`, `label`, `label-lg`, `label-sm`, `caption-overline`. The same values are the object `textStyles`.
- New: the class `font-sans` for `--font-body`, the name Intraweb uses.
- New: the list `colorTokenNames` and the type `ColorTokenName`.
- Known: some pairs of Intraweb's colors have a contrast below the accessibility limits, for example the border of a field (1.24 in the light theme; the limit for the border of a control is 3). The values were not changed. The table is in `packages/tokens/README.md`.

What an app that used the earlier packages must change:

1. Rename the token classes and the CSS variables in its own code, with the table of `docs/decisions.md`.
2. Rename the keys of `colors` in its `theme.config.ts` to full token names.
3. Load Inter and Poppins (guide 1, steps 4 and 5), or set its own fonts through `createTheme`.
4. Put `bg-page text-primary` on `<body>`.
- The components are styled with Tailwind CSS 4 classes that read the tokens. The CSS file of an app has 3 lines: `@import "tailwindcss";`, `@import "@toraline.tech/tokens/css/tailwind.css";` and `@import "@toraline.tech/ui/tailwind.css";`. A Tailwind class that an app gives in `className` replaces the class of the library for the same CSS property.

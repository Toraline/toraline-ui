# @toraline.tech/ui

**English** | [Português](https://github.com/Toraline/toraline-ui/blob/main/packages/ui/README.pt-BR.md)

The styled React components of the Toraline component library.

| What | Import from | State |
|---|---|---|
| The parts that control the theme: a provider, a hook and a toggle button | `@toraline.tech/ui/theme` | Built in phase 2 |
| The components | `@toraline.tech/ui` | Built from phase 3 (TOR-997) on. Phase 7 (TOR-1123) gave them the variants, sizes and props of the same components of the app Intraweb, and replaced `Input` with `Field` and `TextInput`. Phases 8 to 10 added the form controls, the feedback components, the overlays and the data components. Each component has its section below |
| The line that makes Tailwind CSS build the classes of everything above | `@toraline.tech/ui/tailwind.css` | One CSS file, imported once by the app |

The components are styled with Tailwind CSS 4 classes that read the tokens of [`@toraline.tech/tokens`](../tokens/README.md). The package has no CSS of its own for a component. So the app must use Tailwind CSS 4.

The default look is the look of the app Intraweb, an app of Toraline: its colors, its fonts (Inter for normal text, Poppins for headings and buttons), its radius sizes and its shadows. The tokens and the Tailwind classes have the names Intraweb uses. The library downloads no font: the app loads Inter and Poppins. Guide 1 of [`docs/guide.md`](../../docs/guide.md) shows how.

The catalog is online: https://toraline-ui.vercel.app/ It shows every component of this package, in every theme, with the table of its props.

The rules every component follows are in [Rules every component follows](#rules-every-component-follows).

A theme is a set of colors, fonts, corner sizes and shadows. The page selects a theme with the attribute `data-theme` on `<html>`. The themes and their values are in [`@toraline.tech/tokens`](../tokens/README.md).

## Installation

The package is on npm. What changed in each version: [CHANGELOG.md](../../CHANGELOG.md).

```bash
npm install @toraline.tech/ui @toraline.tech/tokens
```

- Install both packages, in the same version. `@toraline.tech/ui` needs exactly its own version of `@toraline.tech/tokens`.
- The library is at version `0.x`: props and tokens may still change between versions.
- The app needs React 19 (`react` and `react-dom`) and Tailwind CSS 4 (`tailwindcss`).
- The package has ES modules only (files read with `import`), with type files for TypeScript.

To try a change of the library that is not released yet, an app can install the package files that `make pack` writes. The steps are at the start of guide 1 in [`docs/guide.md`](../../docs/guide.md).

## How to use the theme in a Next.js app

1. Import the CSS once, in the global CSS file (`app/globals.css`):

   ```css
   @import "tailwindcss";
   @import "@toraline.tech/tokens/css/tailwind.css";
   @import "@toraline.tech/ui/tailwind.css";
   ```

   All 3 lines are needed. The second line makes each token a Tailwind class, for example `bg-primary`. The third line tells Tailwind to read the built files of this package, so it builds the CSS of the classes that the components use. Tailwind does not read the folder `node_modules` by itself. Without the third line the components have no style.

2. In the root layout (`app/layout.tsx`), read the saved theme on the server, write it on `<html>`, and give it to the provider:

   ```tsx
   import { cookies } from "next/headers";
   import type { ReactNode } from "react";
   import { THEME_COOKIE_NAME, resolveTheme } from "@toraline.tech/tokens";
   import { ThemeProvider } from "@toraline.tech/ui/theme";
   import "./globals.css";

   const themes = ["light", "dark"];

   export default async function RootLayout({ children }: { children: ReactNode }) {
     const cookieStore = await cookies();
     const theme = resolveTheme(cookieStore.get(THEME_COOKIE_NAME)?.value, themes);

     return (
       <html lang="en" data-theme={theme}>
         <body>
           <ThemeProvider themes={themes} initialTheme={theme}>
             {children}
           </ThemeProvider>
         </body>
       </html>
     );
   }
   ```

3. Put the toggle anywhere inside the provider:

   ```tsx
   import { ThemeToggle } from "@toraline.tech/ui/theme";

   export default function Page() {
     return <ThemeToggle />;
   }
   ```

The server writes `data-theme` in the HTML it sends, so the page never shows the wrong theme first. This working example is the app [`apps/playground`](../../apps/playground/README.md).

Reading a cookie in the root layout makes Next.js render every page at request time (dynamic rendering). An app that needs pages built once (static rendering) does not read the cookie on the server. It puts the script of `createThemeScript` from `@toraline.tech/tokens` inside `<head>`, and gives no `initialTheme` to the provider.

## The parts

All three come from `@toraline.tech/ui/theme`. They are Client Components: they run in the browser.

### `ThemeProvider`

Holds the current theme, writes it on `<html data-theme="...">`, and saves the person's choice in the cookie `toraline-theme` for 1 year.

| Prop | Required | Meaning |
|---|---|---|
| `children` | Yes | The app |
| `themes` | No | The theme names of the app, in the order the toggle goes through them. When missing: `["light", "dark"]` |
| `defaultTheme` | No | The theme of a person who has not chosen yet. When missing: the first of `themes` |
| `initialTheme` | No | The theme the server already wrote on `<html>` |
| `cookieName` | No | The name of the cookie. When missing: `"toraline-theme"` |

### `useTheme()`

Returns `{ theme, themes, setTheme }`. `theme` is the current theme name. `setTheme("dark")` shows that theme and saves the choice. It throws an error for a name that is not in `themes`. `useTheme` works only inside `ThemeProvider`.

### `ThemeToggle`

A button. Each press shows the next theme of `themes`. After the last theme it goes back to the first.

- It is a real `<button type="button">`, so it works with the Tab, Enter and Space keys.
- It shows the current theme as text: `Theme: dark`.
- A screen reader says the current theme and what a press does: `Theme: dark. Switch to light.` The prop `formatLabel={(theme, nextTheme) => "..."}` changes this text. Keep the text the button shows (`Theme: dark`) in it: a person who controls the device with the voice says the text they see.
- `children` replaces the text that is shown, for example with an icon.
- It has the look of the secondary Button in the size `md`.
- `className` adds classes, as described in [Styling on top](#styling-on-top). The button also accepts every other prop of `<button>`.

## The components

All of them come from `@toraline.tech/ui`. They need the 3 CSS lines of step 1 above. The page `/components` of [`apps/playground`](../../apps/playground/README.md) shows each one with every variant and state.

### `Button`

```tsx
import { Plus } from "lucide-react";
import { Button } from "@toraline.tech/ui";

<Button variant="secondary" size="sm" icon={Plus} onClick={addOrder}>
  New order
</Button>
```

| Prop | Values | Meaning |
|---|---|---|
| `variant` | `"primary"` (default), `"secondary"`, `"soft"`, `"danger"`, `"ghost"` | The look. `primary`: the main action. `secondary`: another action, with a border. `soft`: an action with a quiet background in the brand color. `danger`: an action that deletes. `ghost`: an action with no background and no border |
| `size` | `"sm"`, `"md"` (default), `"lg"` | The size. The button is at least 32 pixels high for `sm`, 40 for `md` and 48 for `lg` |
| `icon` | An icon component | An icon shown before the text. See [Icons](#icons). It is decoration: a screen reader skips it |
| `loading` | `true`, `false` (default) | `true` while the action is running. The button shows a spinner (a small turning circle) in the place of the icon, and a press does nothing |
| `disabled` | The HTML attribute | The button cannot get focus and cannot be pressed. It has half of its opacity |
| `type` | `"button"` (default), `"submit"`, `"reset"` | The HTML attribute. The default is `"button"`, so a button inside a form does not send the form by accident |

- The variants, the sizes, the paddings and the font (Poppins, weight 500) are the ones of the Button of the app Intraweb. The state `loading` is the library's own: Intraweb has none.
- Main native element: the `<button>`. Every other prop and `ref` go to it. `className` goes to it too. The spinner inside it has `data-slot="spinner"`.
- Keyboard: Tab moves the focus to it, Enter and Space press it.
- Screen reader: a loading button has `aria-busy="true"` and `aria-disabled="true"`. It keeps the keyboard focus, so a person who pressed it with the keyboard does not lose their place.
- The lists `buttonVariants` and `buttonSizes` and the types `ButtonProps`, `ButtonVariant` and `ButtonSize` are exported.
- It has no `"use client"`: a Server Component can render it and give it an icon component. Only its `<button>`, which stops the press of a loading button, runs in the browser. A function such as `onClick` still needs a Client Component, as every function does.

### `ButtonLink`

A link that looks like a Button. Use it when a press goes to another page.

```tsx
import Link from "next/link";
import { ButtonLink } from "@toraline.tech/ui";

<ButtonLink linkComponent={Link} href="/orders/new" variant="secondary">
  New order
</ButtonLink>
```

| Prop | Values | Meaning |
|---|---|---|
| `href` | An address | Where the link goes. It is the prop of the link component |
| `linkComponent` | A component. When missing: `"a"` | The component that renders the link. It receives `href`, `className`, `children` and every other prop. A Next.js app gives the `Link` of `next/link`, so a press does not load the whole page again. The library does not import Next.js |
| `variant` | The variants of Button. `"primary"` is the default | The look |
| `size` | The sizes of Button. `"md"` is the default | The size |
| `icon` | An icon component | An icon shown before the text. See [Icons](#icons) |

- It has the same classes as Button: both read them from one file.
- Main native element: the `<a>`, or the link component of the app. `className`, every other prop and `ref` go to it. With `linkComponent={Link}`, TypeScript accepts the props of that `Link`, for example `prefetch`.
- Keyboard: Tab moves the focus to it, Enter follows it.
- Screen reader: it is read as a link, not as a button.
- It has no state `disabled` and no state `loading`: a link cannot be disabled. A page that must not offer the link does not render it.
- The type `ButtonLinkProps` is exported.
- It has no `"use client"`: it also renders in a Server Component.
- Intraweb's own `ButtonLink` imports `next/link`. To move to this one, Intraweb adds `linkComponent={Link}`, or keeps a file of 5 lines that does it once: `export const ButtonLink = (props) => <UiButtonLink linkComponent={Link} {...props} />`.

### `IconButton`

A button that shows only an icon.

```tsx
import { Trash2 } from "lucide-react";
import { IconButton } from "@toraline.tech/ui";

<IconButton icon={Trash2} aria-label="Delete the order" onClick={deleteOrder} />
```

| Prop | Values | Meaning |
|---|---|---|
| `icon` | An icon component. Required | The icon. See [Icons](#icons) |
| `aria-label` | Text. Required | The name of the button for a screen reader. The button has no visible text, so TypeScript refuses an IconButton with no `aria-label` |
| `variant` | `"ghost"` (default), `"secondary"`, `"soft"`, `"primary"` | The look. `ghost`: no background and no border. `secondary`: a border. `soft`: a quiet background in the brand color. `primary`: the main action |
| `size` | `"sm"`, `"md"` (default), `"lg"` | A square of 32, 40 or 48 pixels, with an icon of 16, 20 or 24 pixels |
| `disabled` | The HTML attribute | The button cannot get focus and cannot be pressed. It has half of its opacity |
| `type` | `"button"` (default), `"submit"`, `"reset"` | The HTML attribute |
| `dot` | Text | Shows a dot of 8 pixels at the top right corner of the icon that says something is new, for example `dot="3 unread"` on a bell. The text is added to the name for a screen reader: `Notifications, 3 unread`. The dot is in the brand color with a ring in the color of the surface; on a `primary` button it is in the surface color, so it shows on the brand color. When missing: no dot |

- The variants, the sizes and the colors are the ones of the IconButton of the app Intraweb.
- Main native element: the `<button>`. `className`, every other prop and `ref` go to it. It has no `children`.
- Keyboard: Tab moves the focus to it, Enter and Space press it.
- Screen reader: it says the text of `aria-label`. The icon has `aria-hidden="true"`.
- The dot (`data-slot="dot"`) has `aria-hidden="true"`: a screen reader says the name with the text of `dot` instead. It works with every variant and size, and it has half of its opacity on a disabled button.
- The lists `iconButtonVariants` and `iconButtonSizes` and the types `IconButtonProps`, `IconButtonVariant` and `IconButtonSize` are exported.
- It has no `"use client"`: it also renders in a Server Component.

### `FloatingActionButton`

The round button for the main action of a main page of a mobile-first app, for example "+" to add something. It floats at the bottom right of the window, above `BottomNav` when there is one.

```tsx
import { Plus } from "lucide-react";
import Link from "next/link";
import { FloatingActionButton } from "@toraline.tech/ui";

<FloatingActionButton icon={Plus} aria-label="Add an item" href="/items/new" linkComponent={Link} aboveBottomNav />
```

| Prop | Values | Meaning |
|---|---|---|
| `icon` | An icon component. Required | The icon, 24 pixels. See [Icons](#icons). It is decoration: a screen reader skips it |
| `aria-label` | Text. Required | The name of the button for a screen reader. The button has no visible text |
| `href` | An address | With it, the button is a link |
| `onClick` | A function | Called on a press |
| `linkComponent` | A component. Default `"a"` | The component that renders the link. A Next.js app gives the `Link` of `next/link` |
| `aboveBottomNav` | `true`, `false` (default) | `true`: the button is 72 pixels above the safe area of the phone, over the 56 pixels of BottomNav. `false`: 16 pixels above it |
| `disabled` | The HTML attribute | Only for a button: it cannot get focus and cannot be pressed, and it has half of its opacity |

- A circle of 56 pixels in the brand color (`bg-primary`, `text-inverse`), with the shadow `shadow-lg`, and `shadow-sm` while it is pressed. The focus ring of the library is round.
- It is `fixed`, 16 pixels from the right edge of the window (from the left edge in a right-to-left page), above the safe area of the phone (`env(safe-area-inset-bottom)`).
- Main native element: the `<button type="button">`, or the link with `href`. `className`, every other prop and `ref` go to it. The inner part has `data-slot="icon"`.
- The mouse pointer is a hand over the button, and the not-allowed pointer over a disabled one.
- Keyboard: Tab moves the focus to it; Enter presses it, and Space too for a button.
- The type `FloatingActionButtonProps` is exported. It has no `"use client"`: a link renders in a Server Component; a button with `onClick` needs a Client Component around it.

### Icons

The library has no icon set and does not depend on one. A component with the prop `icon` receives a React component that draws one icon as an `<svg>`:

```tsx
import { Plus } from "lucide-react";

<Button icon={Plus}>New order</Button>
```

- The type is `IconComponent`, exported from `@toraline.tech/ui`: a component that accepts `className` and `aria-hidden`. Every icon of the package `lucide-react`, the icons the app Intraweb uses, has this shape. So does a small component of the app that returns an `<svg {...props}>`.
- The library gives the icon its size (a class such as `size-4`, 16 pixels) and `aria-hidden="true"`. The icon is drawn with `currentColor`, so it has the color of the text.
- Give the component, not an element: `icon={Plus}`, not `icon={<Plus />}`.
- The icons the library draws itself (the error icon of Field, the arrow of SplitButton) are small `<svg>` elements inside the components.

### `Field`

A field of a form: a label, one control, and under it a hint or an error message, all linked for a screen reader.

```tsx
import { Field, TextInput } from "@toraline.tech/ui";

<Field label="Client name" hint="As it is written on the invoice." error={nameError}>
  <TextInput name="name" />
</Field>
```

| Prop | Values | Meaning |
|---|---|---|
| `label` | Text or elements. Required | The visible name of the field, shown above the control. A click on it moves the focus to the control |
| `children` | One element, or a function. Required | The control: `<TextInput />`, a native `<select>`, a `<textarea>`, or an element with the control inside it. See "How a control gets linked" below |
| `hint` | Text or elements | A short help text, shown under the control while the field has no error |
| `error` | Text or elements | The error message, shown under the control with an icon, in the place of the hint |
| `optional` | `true`, `false` (default) | `true` for a field that a person may leave empty. The label then shows a mark |
| `optionalText` | Text. When missing: `"(optional)"` | The text of the mark. An app in another language gives it: `optionalText="(opcional)"` |
| `id` | Text | The id of the control. When missing: the id the control already has, or one that the component makes |

How a control gets linked:

1. When the control is the direct child, Field gives it 3 props: `id`, `aria-describedby` and `aria-invalid`. Every control of the library and every native control accepts them. The control keeps its own `aria-describedby` (Field adds to it) and its own `aria-invalid`. A component of the app as the direct child (for example an editor) receives the same 3 props, and gives them to its control.
2. When the control is inside another element, write the same id on Field and on the control: `<Field id="amount" label="Amount"><div>R$ <TextInput id="amount" /></div></Field>`. Field looks inside the native elements for the element with that id, and gives `aria-describedby` and `aria-invalid` to it. The element around the control gets nothing. Since version 0.3.1; before it, the `<div>` got the id too, and a click on the label did not reach the control.
3. Or give a function. It receives the 3 props: `<Field label="Amount">{(controlProps) => <div>R$ <TextInput {...controlProps} /></div>}</Field>`. Use it when the control has no id of its own, or when it is inside a component that Field cannot look into.
4. The id of the hint is the id of the control followed by `-hint`, and the id of the error message is the id followed by `-error`.

Which child is "the control": a component, or one of the native elements `<input>`, `<select>`, `<textarea>`, `<button>`, `<meter>`, `<output>` and `<progress>`. Any other native element (`<div>`, `<span>`), a fragment and a text are "an element around the control". When no element inside has the id of Field, nothing is linked: the label then points to no element.

- The parts and their looks are the ones of the Field of the app Intraweb. Intraweb's usage, `<Field id="name" label="Nome"><TextInput id="name" /></Field>`, works unchanged. Two things differ: the text of the mark is English unless the app gives `optionalText`, and Field now writes `aria-describedby` and `aria-invalid` on the control, which Intraweb's screens wrote by hand.
- Main native element: the outermost `<div>`. `className`, every other prop and `ref` go to it. `id` is the exception: it is the id of the control. The inner parts have the attribute `data-slot` with the values `label`, `optional`, `hint`, `error` and `error-icon`.
- Screen reader: the label is a `<label>` linked to the control with `for` and `id`. The hint or the error message that is shown is read with the control. With an error the control has `aria-invalid="true"`.
- The hint and the mark have the color `text-tertiary`. On a card (`bg-surface`) its contrast is 4.97 (light theme) and 5.18 (dark theme). On the page background (`bg-page`) of the light theme it is 4.48, below the limit of 4.5: a value of Intraweb, recorded in [`docs/decisions.md`](../../docs/decisions.md).
- The types `FieldProps` and `FieldControlProps` are exported.
- It has no `"use client"`: it also renders in a Server Component. A function as `children` is then written in a Server Component too.

### `TextInput`

A text field: one line of text. It has no label of its own: put it inside [`Field`](#field).

```tsx
import { Search } from "lucide-react";
import { Field, TextInput } from "@toraline.tech/ui";

<Field label="Client name" error={nameError}>
  <TextInput name="name" />
</Field>

<TextInput aria-label="Search an order" type="search" icon={Search} size="sm" />
```

| Prop | Values | Meaning |
|---|---|---|
| `size` | `"md"` (default), `"sm"` | `md`: 48 pixels high with text of 16 pixels on a small screen, and 40 pixels with text of 14 pixels from the breakpoint `lg` of Tailwind CSS (a screen 1024 pixels wide or more). `sm`: 32 pixels, for a table or a row of filters. It replaces the HTML attribute `size` |
| `icon` | An icon component | An icon shown inside the field, on the left. See [Icons](#icons) |
| `type` | `"text"` (default), and every other type of `<input>` | The HTML attribute |
| `aria-invalid` | `true` | The field has the red border of a field that is not valid. Field sets it when it has an error |
| `disabled` | The HTML attribute | The field cannot get focus and cannot be changed. It has a quiet background and a quiet text |

- The sizes and the looks are the ones of the `TextInput` of the app Intraweb. The focus look is Intraweb's: the border in the focus color and a ring of 3 pixels, with no outline. A phone makes the page larger when a field with text smaller than 16 pixels gets the focus, which is why `md` has text of 16 pixels on a small screen.
- Main native element: the `<input>`. `className`, every other prop (`name`, `value`, `defaultValue`, `onChange`, `placeholder`, `required`, `readOnly`) and `ref` go to it. With an icon, the `<input>` is inside a `<div data-slot="wrapper">` as wide as its container, and `className` still goes to the `<input>`, as in Intraweb. A width class of the app (`w-24`, `w-auto`) replaces the full width of the `<input>`.
- Screen reader: inside Field, the label, the hint and the error message are linked to it. Alone, it needs `aria-label`.
- A read-only field (`readOnly`) has no look of its own.
- The list `controlSizes` and the types `TextInputProps` and `ControlSize` are exported. Every form control of the library has these sizes.
- It has no `"use client"`: it also renders in a Server Component. With `onChange`, the file of the app that gives the function is a Client Component.

### `Toggle`

A switch: a control that is on or off. It is not `ThemeToggle`, the button that changes the theme.

```tsx
import { Toggle } from "@toraline.tech/ui";

<Toggle label="Send e-mails" checked={sendEmails} onChange={(event) => setSendEmails(event.target.checked)} />
```

| Prop | Values | Meaning |
|---|---|---|
| `label` | Text or elements | The visible name of the switch, shown next to it. It says what the switch controls and does not change with the state. A switch with no `label` needs `aria-label` |
| `checked` and `onChange` | The HTML attribute and the React event | The app holds the state: `checked` is `true` when the switch is on |
| `defaultChecked` | `true`, `false` | The state the switch starts in, when the app does not hold the state |
| `disabled` | The HTML attribute | The switch cannot get focus and cannot be changed. The track has half of its opacity |

- Main native element: an `<input type="checkbox" role="switch">`. Every other prop (`name`, `value`, `id`) and `ref` go to it.
- `className` goes to the outermost element, a `<label>` that holds the switch and its text. The inner parts have the attribute `data-slot` with the values `input`, `track`, `thumb`, `check` and `label`. The switch is 36 pixels wide and 20 pixels high, the height of the checkbox of the app Intraweb, and its label has the small text size.
- Keyboard: Tab moves the focus to it, Space changes it. A click on the label also changes it.
- Screen reader: the role `switch` with the state of the checkbox, read as "on" or "off".
- A person who cannot see colors still sees the state: the circle is on the left when off, and on the right with a check mark when on.
- It has no `"use client"`: it also renders in a Server Component. With `onChange`, the file of the app that gives the function is a Client Component.

### `TabNav`

Tabs where each tab is a link to a route of the app. Use it to move between pages. To change the content inside one page, use [`Tabs`](#tabs).

```tsx
"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { TabNav } from "@toraline.tech/ui";

const items = [
  { href: "/sales", label: "Overview", exact: true },
  { href: "/sales/orders", label: "Orders" },
  { href: "/sales/clients", label: "Clients" },
];

export function SalesTabs() {
  return <TabNav items={items} currentPath={usePathname()} linkComponent={Link} aria-label="Sales" />;
}
```

| Prop | Values | Meaning |
|---|---|---|
| `items` | A list of `{ href, label, exact }`. Required | The tabs, in the order they are shown. `href` is the address of the route. `label` is the text. `exact` is optional, see below |
| `currentPath` | Text. Required | The path of the page the person is on, for example `"/sales/orders/12"`. A Next.js app gives the result of `usePathname()` |
| `aria-label` | Text. Required | The name of the group of tabs for a screen reader |
| `variant` | `"primary"` (default), `"secondary"` | The look. `primary`: a row with a line under it, and a line in the brand color under the current tab. `secondary`: the segmented look, where the current tab is a raised white piece |
| `linkComponent` | A component. When missing: `"a"` | The component that renders each link. It receives `href`, `className`, `aria-current` and `children`. A Next.js app gives the `Link` of `next/link` |

- Which tab is the current one: the tab whose `href` is `currentPath`, or the start of it followed by `/`. So the tab `/sales/orders` is the current one on `/sales/orders/12`. A tab with `exact: true` is the current one only on its own route; give it to a first tab whose route is the start of the others (`/sales`).
- The two looks and their classes are the ones of the `TabNav` of the app Intraweb. Intraweb's `TabNav` reads the path itself with `usePathname` of Next.js. The library does not import Next.js, so the app gives `currentPath` and `linkComponent`, and the name is `aria-label` (Intraweb: `label`).
- Main native element: the `<nav>`. `className`, every other prop and `ref` go to it. Each link has `data-slot="link"`. With no item, the component renders nothing.
- Keyboard: Tab goes through the links, Enter follows one.
- Screen reader: a navigation region with links. The link of the current page has `aria-current="page"`. The tabs do not have the roles `tablist` and `tab`: those are for tabs that change the content inside one page.
- Many tabs: `primary` scrolls sideways on a narrow screen, with its right edge faded out, and goes to a second line from the breakpoint `md` of Tailwind CSS (768 pixels). `secondary` scrolls sideways.
- The list `tabNavVariants` and the types `TabNavProps`, `TabNavItem` and `TabNavVariant` are exported.
- It has no `"use client"`. The file of the app that calls `usePathname()` is a Client Component.

### `Tabs`

A row of tabs that changes the content inside one page. It has the segmented look: the selected tab is a raised white piece. To move between pages, use [`TabNav`](#tabnav).

```tsx
import { Tabs } from "@toraline.tech/ui";

// Uncontrolled: the component holds the state and shows the content.
<Tabs
  aria-label="Orders by kind"
  defaultValue="open"
  tabs={[
    { id: "all", label: "All", content: <AllOrders /> },
    { id: "open", label: "Open", content: <OpenOrders /> },
  ]}
/>

// Controlled: the app holds the state, and here it also shows the content.
<Tabs
  aria-label="Mode of the editor"
  value={mode}
  onChange={setMode}
  tabs={[
    { id: "write", label: "Write" },
    { id: "preview", label: "Preview" },
  ]}
/>
```

| Prop | Values | Meaning |
|---|---|---|
| `tabs` | A list of `{ id, label, content }`. Required | The tabs, in the order they are shown. `id` is a name no other tab has. `label` is the text of the tab. `content` is optional: what the component shows under the row while the tab is selected |
| `value` and `onChange` | The `id` of a tab, and a function that receives an `id` | Controlled: the app holds the state |
| `defaultValue` | The `id` of a tab | Uncontrolled: the component holds the state, and this tab is selected at the start. When missing: the first tab |
| `aria-label` or `aria-labelledby` | Text, or the id of an element | The name of the row of tabs for a screen reader |

- The look is the one of the `SegmentedTabs` of the app Intraweb. To move from it: `label` becomes `aria-label`, `items` becomes `tabs`, and the `key` of an item becomes `id`. `value` and `onChange` keep their names.
- When the `id`s are written as fixed texts (`as const`), TypeScript knows them: `onChange` receives `"write" | "preview"`, not any text.
- Main native element: the outermost `<div>`. `className`, every other prop and `ref` go to it. The inner parts have the attribute `data-slot` with the values `list`, `tab` and `panel`.
- Keyboard: Tab moves the focus to the selected tab, and Tab again moves it to the content. The Left and Right arrow keys move to the tab before or after and select it; after the last tab comes the first. Home selects the first tab, End the last.
- Screen reader: the row has the role `tablist`, each tab the role `tab`, and the content the role `tabpanel`. The selected tab has `aria-selected="true"`, the others `"false"`. The content takes its name from the selected tab.
- Only the content of the selected tab is on the page. A selected tab with no `content` has no `tabpanel`.
- Many tabs: the row scrolls sideways when it is wider than its container.
- The types `TabsProps` and `TabItem` are exported.
- It is a Client Component, because it holds state.

### `BreadCrumbs`

Breadcrumbs are the path from the first page of the app to the current page, as a row of links.

```tsx
import { BreadCrumbs } from "@toraline.tech/ui";

<BreadCrumbs
  crumbs={[
    { label: "Clients", href: "/clients" },
    { label: "Fernando Dias", href: "/clients/12" },
  ]}
/>
```

| Prop | Values | Meaning |
|---|---|---|
| `crumbs` | A list of `{ label, href }` | The steps of the path, in order. The last step is the current page: it is shown as text in the main text color, and its `href` is not used. A step with no `href` is also text |
| `linkComponent` | A component. When missing: `"a"` | The component that renders each link. It receives `href`, `className` and `children`. A Next.js app gives the `Link` of `next/link`, so a press does not load the whole page again |
| `aria-label` | Text. When missing: `"Breadcrumb"` | The name of the region for a screen reader |

- Main native element: the `<nav>`. `className`, every other prop and `ref` go to it. The inner parts have the attribute `data-slot` with the values `list`, `item`, `link`, `text`, `separator` and `current`.
- Keyboard: Tab goes through the links. The current page is not a link and does not get focus.
- Screen reader: a navigation region with an ordered list. The current page has `aria-current="page"`. The `/` between steps has `aria-hidden="true"`, so it is not read.
- It has no `"use client"`: it also renders in a Server Component.

### `SplitButton`

A main button for the main action, and next to it a small button that opens a menu with more actions.

```tsx
"use client";
import { SplitButton } from "@toraline.tech/ui";

<SplitButton
  onClick={downloadAll}
  menuPlacement="top"
  items={[
    { label: "Download the invoice", onSelect: downloadInvoice },
    { label: "Send by e-mail", onSelect: sendByEmail },
  ]}
>
  Download all
</SplitButton>
```

| Prop | Values | Meaning |
|---|---|---|
| `children` | Text or elements | The text of the main button |
| `onClick` | A function | The main action |
| `items` | A list of `{ label, onSelect, icon }` | The actions of the menu. `onSelect` is called when a person chooses the action. `icon` is optional and is shown before the text |
| `menuPlacement` | `"bottom"` (default), `"top"` | Where the menu opens: under the buttons, or above them (upwards) |
| `menuLabel` | Text. When missing: `"More options"` | The name a screen reader says for the button that opens the menu, and for the menu |
| `disabled` | The HTML attribute | Disables both buttons. They have half of their opacity |

- The two buttons have the look of the primary Button in the size `md`: 40 pixels high. The menu has the look of the menu of actions of the app Intraweb.
- Main native element: the main `<button>`. Every other prop and `ref` go to it.
- `className` goes to the outermost element, a `<div>` that holds the two buttons and the menu. The inner parts have the attribute `data-slot` with the values `main`, `trigger`, `arrow`, `menu`, `item` and `item-icon`.
- Keyboard, on the button that opens the menu: Enter, Space and Down arrow open the menu with the focus on the first action. Up arrow opens it with the focus on the last action.
- Keyboard, in the menu: the Up and Down arrows move between actions, and go around. Home goes to the first action, End to the last. A letter goes to the next action that starts with it. Enter and Space choose the action, close the menu and give the focus back to the button that opened the menu. Escape closes the menu and gives the focus back. Tab closes the menu and moves the focus to the next element of the page.
- A press outside the component also closes the menu.
- Screen reader: the button that opens the menu has `aria-haspopup="menu"` and `aria-expanded` (`"true"` while the menu is open). The menu has the role `menu`, and each action the role `menuitem`.
- The menu sits above the page content and does not push it down. Limit: the menu does not move by itself when there is no room on the chosen side. The app chooses the side with `menuPlacement`.
- The list `splitButtonMenuPlacements` and the types `SplitButtonProps`, `SplitButtonItem` and `SplitButtonMenuPlacement` are exported.
- It is a Client Component, because it holds state. The actions are functions, so the file of the app that uses it is a Client Component too.

### `Steps`

The steps of a task that has a few pages: the ones before, the open one and the next ones. It is only to read.

```tsx
import { Steps } from "@toraline.tech/ui";

<Steps labels={["Cart", "Address", "Payment", "Review"]} currentStep={2} aria-label="Steps of the order" />
```

| Prop | Values | Meaning |
|---|---|---|
| `labels` | A list of texts | The names of the steps, in order. Made for 2 to 5 short names |
| `currentStep` | A number | The number of the open step. The first step is 1. One more than the last step shows every step as done |
| `aria-label` | Text | The name of the list for a screen reader. Required |

- Each step has a line of 4 pixels with round ends, and its name 8 pixels under it. The line has the primary color for the open step and the ones before it, and the color of the default border for the next ones. The name of the open step is semibold.
- The columns have the same width, 8 pixels apart. When a word does not fit, its column gets wider and the others narrower. No word is cut.
- No step is a link or a button, and nothing gets the focus. The app has its own buttons to go back and forward.
- Screen reader: an ordered list with its name. The open step has `aria-current="step"`.
- Main native element: the `<ol>`. `className`, every other prop and `ref` go to it. The inner parts have `data-slot`: `step`, `line`.
- The type `StepsProps` is exported. It has no `"use client"`.

## Styling on top

Every component accepts `className`. The classes go on the outermost element of the component, after the classes of the library.

1. **A Tailwind class of the app replaces the class of the library that sets the same CSS property.** Example: `<Button className="rounded-full">` has `rounded-full` and no longer has the library's `rounded-md`. The library `tailwind-merge` does this, inside every component. It works for a token class against a token class (`bg-surface` replaces `bg-primary`), and for a standard Tailwind class against a token class (`bg-red-500` replaces `bg-primary`). A class replaces only a class for the same CSS property: `text-brand` (a text color) does not remove `text-sm` (a font size), `border-brand` (a border color) does not remove `border` (a border width), and `bg-promo` does not remove the text color.
2. **A class replaces only a class with the same Tailwind variant.** A Tailwind variant is the part of a Tailwind class before the `:`, which says when the class applies. It is not a variant of a component. `bg-red-500` replaces `bg-primary`. It does not replace `hover:bg-primary-hover` or `disabled:bg-subtle`. To change the look of a state, give a class with the Tailwind variant of that state: `hover:bg-red-600`, `disabled:bg-red-200`.
3. **CSS of the app that is in no cascade layer wins too.** A cascade layer is a named group of CSS rules with a fixed priority. The Tailwind classes are in the layer `utilities`, and CSS in no layer has a higher priority than every layer. A class of the app that is inside `@layer components` or `@layer base` does not win.
4. **An inner part** of a component has the attribute `data-slot`, for example `data-slot="label"` on the `<label>` of Field. An app can select it in its own CSS: `.search [data-slot="label"] { text-transform: uppercase; }`.

## Rules every component follows

These rules were decided in TOR-1009, and the rules about styles in TOR-1205. The reasons are in [`docs/decisions.md`](../../docs/decisions.md). The folder [`src/template/`](src/template/README.md) is a small component that follows all of them: copy it to start a new component.

### Files

| File | Content |
|---|---|
| `src/<name>/<Name>.tsx` | The component |
| `src/<name>/<Name>.test.tsx` | Its tests |
| `src/<name>/index.ts` | What the folder exports |
| `src/index.ts` | Exports the component and its types from `@toraline.tech/ui` |

### Variants, sizes and states

A variant is one of the looks of a component, for example `primary` or `danger`.

The sizes have the names and the heights of Intraweb. A button (Button, ButtonLink, IconButton) is `sm`, `md` or `lg`: 32, 40 or 48 pixels high. A form control (TextInput) is `md` or `sm`, from the list `controlSizes`: `md` is 48 pixels on a small screen and 40 pixels from the breakpoint `lg`, and `sm` is 32 pixels. The default is `md`. A component that sits next to a button has the height of a button size: the two buttons of SplitButton and ThemeToggle are 40 pixels high.

1. The variants are one list in the component's file, and the type comes from the list: `export const buttonVariants = ["primary", "secondary"] as const`. Sizes work the same way (`buttonSizes`). The lists are exported, so a test or a catalog can show every value. When the component's file starts with `"use client"`, the lists are in a second file with no `"use client"`, `src/<name>/<name>-options.ts`. Next.js does not let a Server Component read a value that a `"use client"` file exports; it can only render its components.
2. The classes of each variant and of each size are one object in the component's file, with one text of Tailwind classes for each value: `const variantClass: Record<ButtonVariant, string> = { primary: "bg-primary text-inverse", ... }`. The type makes the build fail when a value has no classes. The objects are not exported.
3. The component also writes the variant and the size on its element as the attributes `data-variant` and `data-size`, so a test or the CSS of an app can select them.
4. A state (disabled, loading, error, selected, current, on, open) is written once, as the HTML or ARIA attribute that a screen reader reads: `disabled`, `aria-busy`, `aria-invalid`, `aria-selected`, `aria-current`, `checked`, `aria-expanded`. ARIA attributes are HTML attributes that describe an element to a screen reader. The class of the state has the Tailwind variant that selects the same attribute: `disabled:opacity-50`, `aria-invalid:border-invalid`, `aria-selected:bg-surface`, `aria-[current=page]:text-brand`, `peer-checked:bg-primary`. The look and what a screen reader says cannot differ, because both come from one attribute. The component does not choose the classes of a state in its code. One exception: a loading Button leaves out the class of the pointer over it (`hover:`), so that a color the app gave stays while it loads.

### Props

1. The props type is the props of the native HTML element plus the component's own props: `ComponentProps<"button"> & { variant?: ButtonVariant }`. Each own prop has a short comment.
2. A prop has the name HTML or React already uses when one exists: `disabled`, `checked`, `href`, `onChange`.
3. An icon is the prop `icon`, of the type `IconComponent` (`src/shared/icon.ts`): a component the app gives, never an element and never an icon set of the library. See [Icons](#icons).
4. `className` is joined after the library's classes with the helper `classNames(baseClass, sizeClass[size], variantClass[variant], className)` from `src/shared/class-names.ts`, and goes on the outermost element. One exception: the `className` of TextInput goes to its `<input>`, also when an icon puts the `<input>` inside a wrapper. The helper removes a class of the library when a later class sets the same CSS property.
   - The width of a form control is an example. TextInput, DecimalInput, Select and Textarea are as wide as their container (`w-full`). A width class of the app wins: `<Select className="w-24" />` is 96 pixels wide, and `<TextInput className="w-auto" />` is as wide as the browser makes a field with no width. To keep the full width, give no width class. This differs from Intraweb before the library, on purpose: there the full width of the control always won, and a width class did nothing (Intraweb wrote `w-auto!` to make one win). An app that moves from Intraweb's own components removes the width classes that did nothing, or the fields change their width. The decision: entry of TOR-1223 of [`docs/decisions.md`](../../docs/decisions.md), item 12.
5. Every other prop goes to the main native element: the `<button>`, the `<input>`. The component's section in this file names that element.
6. `ref` is a normal prop, as React 19 allows, and points to the main native element. No component uses `forwardRef`.
7. A relative import names the file with `.js`: `import { classNames } from "../shared/class-names.js"`, `export { Button } from "./button/index.js"`. The built type files keep the import as written, and TypeScript in an app that uses the Node module rules needs the full file name. `make check` fails when a built type file has a relative import without `.js`.
8. A file starts with `"use client"` only when the component uses React state, an effect, or an event handler of its own. `"use client"` tells Next.js that the file runs in the browser. A component without it can also render in a Server Component. A component that has the prop `icon` must not have `"use client"`: Next.js does not let a Server Component give an icon component to a Client Component. When such a component needs code that runs in the browser, that code is a second file with `"use client"`, as `src/button/ButtonElement.tsx`.
9. A component that renders a link (ButtonLink, TabNav, BreadCrumbs) has the prop `linkComponent`, with the default `"a"`. The library never imports Next.js.
10. A form control is linked to its label, hint and error message by [`Field`](#field), which gives it `id`, `aria-describedby` and `aria-invalid`. A control only has to pass these to its native element. Its box has the classes of `controlClassNames` (`src/shared/control.ts`).

### Behaviour and accessibility

1. A component uses the native HTML element that already has the behaviour: `<button>`, `<input>`, `<label>`, `<a>`, `<nav>`. The browser then gives the keyboard and the screen reader support.
2. Behaviour that HTML does not have (arrow keys between tabs, a menu) is written by hand in the component, following the pattern of the WAI-ARIA Authoring Practices Guide (https://www.w3.org/WAI/ARIA/apg/patterns/). The package uses no library of primitives. A library of primitives is a set of components with behaviour and no styles, for example Base UI, Radix or React Aria.
3. When a later component needs behaviour that is hard to write correctly (a dialog that keeps the focus inside, a select, a combobox, a tooltip or a menu that must move to stay on screen), the library to use is Base UI (`@base-ui/react`). The overlays of phase 9 (dialog, side panel, menu, popover, tooltip) are written by hand all the same, from Intraweb's code: the entry of TOR-1156 of `docs/decisions.md` has the comparison and the reasons.
4. Every element that can get focus shows the focus ring: the classes of `focusRingClass` from `src/shared/focus-ring.ts` (`focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus`). `outline-focus` is the class of the token `--border-focus`. One exception: a form control (TextInput) shows the focus look of Intraweb's controls, the border in the focus color and a ring of 3 pixels (`focus:border-focus focus:ring-3 focus:ring-info focus:outline-none`), from `src/shared/control.ts`.
5. An icon that is only decoration has `aria-hidden="true"`. An icon is drawn with `currentColor`, so it has the color of the text.
6. A class of a movement or a transition has the Tailwind variant `motion-safe:`, so a person who asked the device for less motion gets none.

### Styles

1. A component is styled only with Tailwind CSS 4 classes, written in its `.tsx` file. The package has no CSS file for a component. Its only CSS file is `css/tailwind.css`, which tells the Tailwind of an app to read the built files.
2. A class name is written in full, as one text: `"bg-primary"`. Tailwind reads the files as text, so it does not find a name that the code builds from parts (`"bg-" + color`).
3. A color is always a token class of its group: a background is `bg-<name>` (`bg-primary`, `bg-surface`), a text color is `text-<name>` (`text-primary`, `text-tertiary`), a border color is `border-<name>` (`border-default`), the focus outline is `outline-focus`, and the color of an icon is `text-icon`, `text-icon-strong` or `text-icon-brand`. `border-current`, `bg-current`, `border-transparent` and `bg-transparent` are allowed. A level 1 color (`bg-brand-700`), a standard Tailwind color (`bg-red-500`) and a raw color (`bg-[#f00]`) are never used.
   - When the app Intraweb has the same component, each part has the token that Intraweb's component uses. The choices for the first 6 components are in the entry of TOR-1131 of [`docs/decisions.md`](../../docs/decisions.md).
4. A font size is `text-xs`, `text-sm`, `text-base` or `text-lg` (and `text-2xl` and `text-3xl` for the large number of StatCard), written as Intraweb writes it. Where Intraweb writes the size alone, the class is the size alone: `text-xs`, `text-sm`, `text-base`, `text-lg`. Its line height is then a ratio of the font size (16, 20, 24 and 28 pixels at a text size of 100%), which the preset of the tokens writes into the class. Where Intraweb uses a text style, whose line height is a length, the class has the line height as a spacing step: `text-xs/4` (16 pixels, the text style `label-sm`), `text-sm/5` (20 pixels, `label`), `text-base/6` (24 pixels, `heading-card`), `text-lg/7` (28 pixels, `heading-section`). The two forms are the same line at a text size of 100% and differ by a part of a pixel at 90%, 115% and 130%, so a component uses the form that Intraweb's component has (entry of TOR-1223 of [`docs/decisions.md`](../../docs/decisions.md), item 5). A font is `font-body` (normal text), `font-heading` (a heading, a button, a tab) or `font-mono`. `font-heading` is Poppins, which the apps load in the weights 400, 500 and 600, so its weight is `font-normal`, `font-medium` or `font-semibold`, never `font-bold`. The text of a tab and of a link that looks like one is `font-heading text-sm/5 font-medium`: the values of Intraweb's text style `label`. The text of a button is `font-heading font-medium` with `text-sm` or `text-base`, as in Intraweb's Button. The radius is `rounded-md` for a button or a field and `rounded-lg` for a menu; `rounded-xl` and `rounded-2xl` are for a card and a drawer. Two shapes are not tokens: a full circle or pill (`rounded-full`), and the track of the segmented look (`rounded-[10px]`, the value of Intraweb). The shadow is one of `shadow-sm`, `shadow-card`, `shadow-lg`, `shadow-xl` and `shadow-2xl`; a menu has `shadow-lg`.
5. A padding, a margin and a gap are a standard Tailwind spacing class (`px-4`, `gap-2`), which is a multiple of the token `--spacing`.
6. These are written as plain values, because they do not change with the theme: the width of a border or an outline (`border`, `border-2`, `outline-2`), a font weight (`font-bold`), a width in pixels that is not a step of the spacing scale (`border-[1.5px]`), a size in `em` or `%`, a duration, and a `z-index` (`z-10`). A length in `rem` is never used.
7. When two classes of one element set the same property in different states, the state that must win has the Tailwind variant that Tailwind writes later in the CSS. The order Tailwind uses: no Tailwind variant, `hover:`, `focus:`, `focus-visible:`, `disabled:`, then `aria-*:`, then a breakpoint (`md:`, `lg:`). When that order is not the one needed, the class names both conditions: `disabled:hover:border-default`.
8. An element that another class must select gets a marker class with the name of the component: `group/toggle`, `group/split-button`. `peer` needs no name.
9. An inner element has the attribute `data-slot` with the name of the part, so an app can select it.
10. Text on its background has a contrast of 4.5 or more in both themes. Each pair of text token and background token that a component uses is in the contrast test of `packages/tokens/src/tokens.test.ts`.

The test `src/tailwind.test.tsx` renders every component, and checks that Tailwind builds CSS for every class, rules 1, 3, 4 and 6 (no `rem`), the order of rule 7, and the Tailwind variant `motion-safe:`. The test `src/shared/class-names.test.ts` checks that a class of the app replaces the class of the library.

### What every component's test covers

The tests use Vitest, Testing Library and `@testing-library/user-event`, which presses keys the way a person does.

1. It renders, with the right role and accessible name. The accessible name is the text a screen reader says for the element.
2. Each variant and each size, from the exported lists.
3. Each state, read from the attribute a screen reader reads.
4. `className` from the app is on the outermost element, after the library's classes, and it replaces the library's class for the same CSS property.
5. Another native attribute reaches the main native element, and `ref` points to it.
6. The keyboard: every key the component answers to.
7. A component with no `"use client"` renders on the server (`renderToString`).

### After the code

1. The component is on a page of `apps/playground`, with every variant and state.
2. This file has the component's props and one short example.

## The form controls and the feedback components of phase 8

These components were added in phase 8 (TOR-1124). They come from `@toraline.tech/ui`, need the 3 CSS lines of [How to use the theme in a Next.js app](#how-to-use-the-theme-in-a-nextjs-app), and follow the [rules every component follows](#rules-every-component-follows). Each one has the parts, the classes and the measures of the same component of the app Intraweb. The page `/forms-feedback` of [`apps/playground`](../../apps/playground/README.md) shows each one with every variant and state.

### `Select`

A select: a control where a person chooses one value of a list. It has no label of its own: put it inside [`Field`](#field).

```tsx
import { Field, Select } from "@toraline.tech/ui";
import type { SelectOption } from "@toraline.tech/ui";

<Field label="Kind of contract" error={kindError}>
  <Select name="kind" defaultValue="monthly">
    <option value="monthly">Monthly</option>
    <option value="hourly">By the hour</option>
  </Select>
</Field>

<Select aria-label="State" size="sm" className="w-auto" value={state} onChange={changeState}>
  <option value="open">Open</option>
  <option value="closed">Closed</option>
</Select>

const tagOptions: SelectOption[] = [
  { value: "", label: "All tags" },
  { value: "1", label: "Home" },
  { value: "2", label: "Work", disabled: true },
];

<Field label="Tag" className="max-w-xs">
  <Select name="tag" value={tag} onChange={changeTag} options={tagOptions} />
</Field>
```

| Prop | Values | Meaning |
|---|---|---|
| `size` | `"md"` (default), `"sm"` | The sizes of every form control (`controlSizes`): `md` is 48 pixels high on a small screen and 40 pixels from the breakpoint `lg`, `sm` is 32 pixels. It replaces the HTML attribute `size` |
| `children` | `<option>` and `<optgroup>` elements | The choices |
| `options` | `SelectOption[]`: items `{ value, label, disabled? }` | The choices as a list: one `<option>` for each item, in the order of the list, read when `children` is missing. A first item with the value `""` is the text shown before a person chooses. An item with `disabled: true` is shown but cannot be picked |
| `aria-invalid` | `true` | The select has the red border of a field that is not valid. Field sets it when it has an error |
| `disabled` | The HTML attribute | The select cannot get the focus and cannot be changed. It has a quiet background and a quiet text |

- It is a native `<select>`: the browser shows the list of choices and handles the keyboard. The library hides the arrow of the browser and shows its own, 12 pixels from the right edge.
- The choices are `<option>` children or the list `options`. `children` wins when both are given. `<Field label="Tag"><Select options={tagOptions} /></Field>` is a labelled select in one piece: it replaces the component `SelectField` that the portfolio monorepo and the boilerplate had, with `label` on Field and `options` on Select; `className` goes on Field to size the whole field, or on Select to size the control alone.
- The box, the sizes and the focus, disabled and not valid looks are the ones of TextInput (`controlClassNames`), as in Intraweb.
- The arrow is an image inside a class, as in Intraweb. An image in a class cannot read a token, so its line is the grey `#667085` in every theme.
- Main native element: the `<select>`. `className`, every other prop (`name`, `value`, `defaultValue`, `onChange`, `required`) and `ref` go to it. A width class of the app (`w-auto`, `w-40`) replaces the full width.
- Screen reader: inside Field, the label, the hint and the error message are linked to it. Alone, it needs `aria-label`.
- The types `SelectProps` and `SelectOption` are exported. It has no `"use client"`.

### `Textarea`

A text field with more than one line. It has no label of its own: put it inside [`Field`](#field).

```tsx
import { Field, Textarea } from "@toraline.tech/ui";

<Field label="Notes" optional hint="200 characters at most.">
  <Textarea name="notes" rows={3} maxLength={200} />
</Field>
```

| Prop | Values | Meaning |
|---|---|---|
| `rows` | The HTML attribute | The height, in lines of text. When missing: 2, the value of the browser |
| `aria-invalid` | `true` | The textarea has the red border of a field that is not valid. Field sets it when it has an error |
| `disabled` | The HTML attribute | The textarea cannot get the focus and cannot be changed. It has a quiet background and a quiet text |

- It is a native `<textarea>` with the box and the focus, disabled and not valid looks of TextInput, as in Intraweb. It has one size and no prop `size`: text of 16 pixels on a small screen and 14 pixels from the breakpoint `lg`.
- Main native element: the `<textarea>`. `className`, every other prop (`name`, `value`, `defaultValue`, `onChange`, `placeholder`, `maxLength`, `readOnly`) and `ref` go to it. A width class of the app (`w-40`) replaces the full width.
- A person can change its size with the corner the browser shows. `className="resize-none"` removes it.
- Screen reader: inside Field, the label, the hint and the error message are linked to it. Alone, it needs `aria-label`.
- The type `TextareaProps` is exported. It has no `"use client"`.

### `DecimalInput`

A text field for a number with decimals: a price, a quantity, a rate. It has no label of its own: put it inside [`Field`](#field).

```tsx
"use client";
import { useState } from "react";
import { DecimalInput, Field, parseDecimalInput } from "@toraline.tech/ui";

const [priceText, setPriceText] = useState("");
const price = parseDecimalInput(priceText); // a number, null for an empty text, NaN for a text that is not a number
const priceError = price !== null && Number.isNaN(price) ? "Type a number, for example 12,50." : undefined;

<Field label="Price" error={priceError}>
  <DecimalInput name="price" value={priceText} onChange={(event) => setPriceText(event.target.value)} />
</Field>
```

| Prop | Values | Meaning |
|---|---|---|
| `size` | `"md"` (default), `"sm"` | The sizes of every form control, as in [`TextInput`](#textinput) |
| `icon` | An icon component | An icon shown inside the field, on the left. See [Icons](#icons) |
| `inputMode` | `"decimal"` (default), and the other values of the HTML attribute | The keyboard a phone shows. `decimal`: the digits and the decimal mark |
| `aria-invalid`, `disabled` | As in TextInput | The looks of a field that is not valid and of a disabled field |

- It is a [`TextInput`](#textinput) with `type="text"` and `inputMode="decimal"`, as in Intraweb. The types refuse the prop `type`. It is not `type="number"`: in some languages a browser refuses a comma in such a field, and the mouse wheel changes its value.
- Its value is the text the person typed. The field does not change the text and does not refuse a character. The app reads the number, and shows its own error message through Field.
- `parseDecimalInput(text)` reads the text as a number, the way Intraweb does. With a comma in the text, the comma is the decimal mark and every point is a mark between thousands: `"1.234,5"` is `1234.5`. With no comma, a point is the decimal mark: `"2.5"` is `2.5`. An empty text is `null`. A text that is not a number is `NaN`.
- `decimalToInput(value)` writes a number as the text of the field, with a comma: `0.4` is `"0,4"`. `null` and `undefined` are the empty text.
- The two functions follow the way a number is written in Brazil, the language of Intraweb. An English number with a comma between thousands (`"1,234.5"`) is not read correctly.
- Main native element: the `<input>`. `className`, every other prop and `ref` go to it, as in TextInput. A width class of the app (`w-24`) replaces the full width.
- The type `DecimalInputProps` is exported. It has no `"use client"`.

### `FileUpload`

A form control that takes one file: the person chooses it or drops it on the area. It has no label of its own: put it inside [`Field`](#field).

```tsx
"use client";

import { Field, FileUpload } from "@toraline.tech/ui";

<Field label="Photo ID" hint="PDF, JPG or PNG, up to 10 MB." error={uploadError}>
  <FileUpload
    accept=".pdf,image/jpeg,image/png"
    fileName={file?.name}
    loading={isUploading}
    progress={progress}
    onFileSelect={(chosen) => checkAndSend(chosen)}
  />
</Field>
```

| Prop | Values | Meaning |
|---|---|---|
| `onFileSelect` | `(file: File) => void`. Required | Called with the file the person chose or dropped. The app checks its size and type, and sends it |
| `fileName` | Text | The name of the current file. When missing: the area is empty |
| `fileMeta` | Text or elements | A second line about the current file, for example its size |
| `loading` | `true`, `false` (default) | `true` while the file is being sent. A press or a dropped file does nothing, and the area keeps the keyboard focus |
| `progress` | A number from 0 to 100 | How much was sent, as a progress bar. When missing while `loading`: a turning circle |
| `actions` | Elements | Controls under the area, for example "Try again". A press on them does not choose a file |
| `labels` | `{ choose, replace, uploading }` | The texts. Each missing one is in English: "Choose a file or drop it here", "Choose another file", "Uploading" |
| `accept` | The HTML attribute | The types of file the person can choose. It does not stop a dropped file of another type, so the app checks it too |
| `disabled` | The HTML attribute | No file can be chosen. The area has half of its opacity |

- A failed upload is the `error` of `Field`: the border gets red and the message shows under the area.
- It is a real `<input type="file">`. After each choice it is empty again, so the same file can be chosen twice. The file is only in `onFileSelect`: a form that is sent does not have it.
- `required`: the browser does not send the form while there is no `fileName`, and sends it when there is one. A screen reader says that the file is required in both cases. The form does not wait for `loading`: the app turns off its submit button while the file is sent.
- Keyboard: Tab moves the focus to it, Enter and Space open the files of the device.
- Screen reader: the label of `Field` is its name. What the area shows is its description, followed by the hint or the error message. With no `Field`, give `aria-label`.
- Main native element: the `<input>`. `className` goes to the outermost element. Every other prop and `ref` go to the `<input>`. The inner parts have `data-slot`: `area`, `content`, `input`, `upload-icon`, `spinner`, `choose`, `file-name`, `file-meta`, `replace`, `uploading`, `actions`.
- The types `FileUploadProps` and `FileUploadLabels` are exported. It has `"use client"`.

### `Checkbox` and `CheckboxControl`

`Checkbox` is a checkbox with its label. `CheckboxControl` is only the box, for a list or a table that has its own label.

```tsx
import { Checkbox, CheckboxControl } from "@toraline.tech/ui";

<Checkbox label="Send the invoice by e-mail" name="send" checked={send} onChange={changeSend} />

<CheckboxControl id="task-12" checked={done} onChange={changeDone} />
<label htmlFor="task-12">Buy the flowers</label>

<CheckboxControl aria-label="Select the order 12" />
```

| Prop | Component | Values | Meaning |
|---|---|---|---|
| `label` | `Checkbox` | Text or elements, required | The visible name, shown after the box. A press on it changes the box |
| `changed` | `CheckboxControl` | `true`, `false` (default) | `true` for a value a person changed that is not saved yet, for example in a table that is edited in place. The box has an orange border and ring |
| `checked`, `defaultChecked`, `onChange` | Both | The HTML attributes, as React uses them | `checked` with `onChange` controls the box from the app. `defaultChecked` sets only how it starts |
| `disabled` | Both | The HTML attribute | The box cannot get the focus and cannot be changed. It has half of its opacity |

- The box is a real `<input type="checkbox">`, drawn by the library: 20 pixels, a corner of 6 pixels, a border of 1.5 pixels. Checked, it has the color of the main action and a check mark. The Tab key moves the focus to it, the Space key changes it, and a screen reader says "checked" or "not checked".
- The keyboard focus shows the focus ring of the library (the outline), not the ring of a text field.
- `Checkbox`: the outermost element is the `<label>`, and `className` goes to it. `CheckboxControl`: the outermost element is a `<span>` with the size of the box, and `className` goes to it. In both, every other prop (`name`, `value`, `id`, `required`) and `ref` go to the `<input>`.
- `CheckboxControl` has no name of its own. Give it `aria-label`, or the `id` that a `<label>` of the app points to. Inside [`Field`](#field) it gets the label, the hint and the error message of the Field.
- A checkbox has no look for "not valid" and no state "partly checked" (indeterminate): Intraweb has neither.
- A box with `changed` has the attribute `data-changed="true"`.
- The types `CheckboxProps` and `CheckboxControlProps` are exported. Neither has `"use client"`.

### `RadioCard`

One option of a list where only one can be chosen, as a card with a title and a short text. Put the cards of one list inside [`FieldGroup`](#fieldgroup).

```tsx
import { FieldGroup, RadioCard } from "@toraline.tech/ui";

<FieldGroup legend="How do you want to get it?" error={deliveryError}>
  <RadioCard name="delivery" value="ship" label="Delivery" hint="We send it to your address" />
  <RadioCard name="delivery" value="pickup" label="Pick up" hint="At the shop" />
</FieldGroup>
```

| Prop | Values | Meaning |
|---|---|---|
| `label` | Text or elements. Required | The title of the option, and its name for a screen reader |
| `hint` | Text or elements | A short text under the title. A screen reader reads it after the name |
| `name`, `value` | The HTML attributes | Give the same `name` to every card of one list: the browser then keeps only one selected |
| `checked`, `defaultChecked`, `onChange` | The HTML attributes, as React uses them | `checked` with `onChange` controls the card from the app. `defaultChecked` sets only how it starts |
| `disabled` | The HTML attribute | The card cannot get the focus and cannot be selected. It has half of its opacity |

- It is a real `<input type="radio">` inside a `<label>`: a press on any part of the card selects it. Tab goes to the selected card of the list, and the arrow keys select the next or the previous one.
- The card has the width of the place it is in, the corner of a field (`rounded-md`) and a padding of 16 pixels. Selected, it has a border of 2 pixels, the background `bg-subtle` and a thick circle. The texts do not move.
- Main native element: the `<input>`. Every other prop and `ref` go to it. `className` goes to the outermost element, the `<label>`. The inner parts have the attribute `data-slot` with the values `input`, `label` and `hint`.
- The type `RadioCardProps` is exported. It has no `"use client"`.

### `ChoiceChip`

One option of a short list, as a chip, for example an option that filters a list. Put the chips inside [`FieldGroup`](#fieldgroup).

```tsx
import { ChoiceChip, FieldGroup } from "@toraline.tech/ui";

<FieldGroup legend="Kind" layout="wrap">
  <ChoiceChip type="checkbox" name="kind" value="plants" label="Plants" />
  <ChoiceChip type="checkbox" name="kind" value="flowers" label="Flowers" />
</FieldGroup>

<FieldGroup legend="Items in stock" layout="wrap">
  <ChoiceChip type="radio" name="stock" value="all" label="All" defaultChecked />
  <ChoiceChip type="radio" name="stock" value="in" label="In stock" />
</FieldGroup>
```

| Prop | Values | Meaning |
|---|---|---|
| `type` | `"radio"`, `"checkbox"`. Required | `"radio"`: only one chip of the group can be chosen. `"checkbox"`: any number can |
| `label` | Text or elements. Required | The text of the chip, and its name for a screen reader |
| `name`, `value` | The HTML attributes | With `"radio"`, give the same `name` to every chip of the group |
| `checked`, `defaultChecked`, `onChange` | The HTML attributes, as React uses them | `checked` with `onChange` controls the chip from the app. `defaultChecked` sets only how it starts |
| `disabled` | The HTML attribute | The chip cannot get the focus and cannot be changed. It has half of its opacity |

- It is a real `<input>` that covers the chip and cannot be seen, inside a `<label>`. The keyboard works as for the native control: Space changes a checkbox, and the arrow keys choose another radio button.
- The chip is 44 pixels high, with the text on one line. A text that does not fit is cut with "...".
- Main native element: the `<input>`. Every other prop and `ref` go to it. `className` goes to the outermost element, the `<label>`. The inner parts have the attribute `data-slot` with the values `input` and `label`.
- The list `choiceChipTypes` and the types `ChoiceChipProps` and `ChoiceChipType` are exported. It has no `"use client"`.

### `FieldGroup`

A group of options that answer one question: its name, the options, and under them a hint or an error message. [`Field`](#field) is for one control; FieldGroup is for a list of radio buttons or checkboxes.

```tsx
import { FieldGroup, RadioCard } from "@toraline.tech/ui";

<FieldGroup legend="How do you want to get it?" error={deliveryError}>
  <RadioCard name="delivery" value="ship" label="Delivery" hint="We send it to your address" />
  <RadioCard name="delivery" value="pickup" label="Pick up" hint="At the shop" />
</FieldGroup>
```

| Prop | Values | Meaning |
|---|---|---|
| `legend` | Text or elements. Required | The name of the group. A screen reader says it before the first option |
| `hideLegend` | `true`, `false` (default) | `true` when the name is already visible in another place, for example the title of a [`Sheet`](#sheet): only a screen reader gets it |
| `hint` | Text or elements | A short help text, shown under the options while the group has no error |
| `error` | Text or elements | The error message, shown under the options with an icon, in the place of the hint |
| `layout` | `"stack"` (default), `"wrap"`, `"scroll"` | `"stack"`: one option under the other. `"wrap"`: side by side, and on the next line when they do not fit. `"scroll"`: on one line that scrolls sideways, and the page does not. The line opens at the first chosen option |
| `children` | Elements. Required | The options, with 8 pixels between them |

- Main native element: a `<fieldset>`. `className`, every other prop and `ref` go to it. `disabled` disables every option. The inner parts have the attribute `data-slot` with the values `legend`, `options`, `hint`, `error` and `error-icon`.
- The hint has the color of the hint of [`Field`](#field), with the same contrast.
- Screen reader: the name is a `<legend>`, and the hint or the error message that is shown is read with it (`aria-describedby`).
- The list `fieldGroupLayouts` and the types `FieldGroupProps` and `FieldGroupLayout` are exported. It has no `"use client"`: only the line of `layout="scroll"` runs in the browser.

### `StatusBadge`

A badge that shows the state of a thing: a short text on a pill in the color of its meaning.

```tsx
import { StatusBadge } from "@toraline.tech/ui";

<StatusBadge label="Paid" variant="success" dot />
```

| Prop | Values | Meaning |
|---|---|---|
| `label` | Text or elements, required | The text of the badge |
| `variant` | `"neutral"` (default), `"success"`, `"warning"`, `"error"`, `"info"` | The look. `neutral`: a state with no meaning of good or bad. `success`: done or good. `warning`: needs attention. `error`: failed or bad. `info`: a fact |
| `dot` | `true`, `false` (default) | `true` shows a dot of 6 pixels in the stronger color of the variant, before the text |

- The text is 12 pixels in the weight 500 of the heading font, and stays on one line.
- The text must say the state by itself. The color and the dot are decoration; a screen reader skips the dot.
- Main native element: the `<span>`. `className`, every other prop and `ref` go to it. It has `data-variant`. The dot has `data-slot="dot"`.
- The list `statusBadgeVariants` and the types `StatusBadgeProps` and `StatusBadgeVariant` are exported. It has no `"use client"`.

### `CountBadge`

A small pill with a number: how many things wait, for example next to the text of a tab or a link of a menu.

```tsx
import { CountBadge } from "@toraline.tech/ui";

<CountBadge count={pendingOrders} label={`${pendingOrders} pending orders`} />
<CountBadge count={12} label="12 messages not read" variant="brand" />
```

| Prop | Values | Meaning |
|---|---|---|
| `count` | A number, required | The number the badge shows |
| `label` | Text, required | What the number means, with the number in it (`"3 pending orders"`). It is not shown. A screen reader reads it in the place of the number |
| `variant` | `"warning"` (default), `"brand"` | The look. `warning`: things that need attention. `brand`: a plain count, in the color of the main action |

- The badge is 20 pixels high and at least 20 pixels wide: one digit is a circle, and a longer number makes it wider. The text is 12 pixels in the weight 500 of the heading font, with digits of the same width.
- Screen reader: the number that is shown has `aria-hidden="true"`, and `label` is on the page as text that is not shown (`sr-only`). Intraweb writes `label` as `aria-label` on the `<span>`; a screen reader does not always read `aria-label` on an element with no role.
- The app writes `label`, in its own language. The library does not format the number: `count={1234}` shows `1234`.
- Main native element: the outermost `<span>`. `className`, every other prop and `ref` go to it. It has `data-variant`. The inner parts have `data-slot="count"` and `data-slot="label"`.
- The list `countBadgeVariants` and the types `CountBadgeProps` and `CountBadgeVariant` are exported. It has no `"use client"`.

### `IconWithCount`

An icon with a number at its top right corner, for example the items in a cart. An item of [`BottomNav`](#bottomnav) has it already, with `count`.

```tsx
import { ShoppingCart } from "lucide-react";
import { IconWithCount } from "@toraline.tech/ui";

<a href="/cart" className="flex items-center gap-3">
  <IconWithCount icon={ShoppingCart} count={3} behind="page" />
  <span aria-hidden="true">Cart</span>
  <span className="sr-only">Cart, 3 items</span>
</a>
```

| Prop | Values | Meaning |
|---|---|---|
| `icon` | A component, required | The icon: a component that draws an `<svg>` with the color of the text, for example an icon of `lucide-react` |
| `count` | A number, required | The number at the corner of the icon. With `0`, only the icon shows |
| `behind` | `"surface"` (default), `"page"`, `"inverse"` | What is behind the icon: the ring around the number has this color. `surface`: a card or a bar. `page`: the page. `inverse`: a dark pill |

- The icon is 24 pixels. The number is a pill 16 pixels high and at least 16 pixels wide, in the accent color, with a ring of 2 pixels. It starts 4 pixels above the icon and ends 7 pixels after it. A longer number grows to the left, over the icon.
- The number takes no space in the layout. Leave 12 pixels between the icon and the text next to it (`gap-3`).
- Screen reader: it is decoration, with `aria-hidden="true"`. The app writes the count in the name of the link, as in the example: "Cart, 3 items" in one hidden text, and the visible word with `aria-hidden="true"`.
- The library does not format or limit the number: `count={128}` shows `128`.
- Main native element: the outermost `<span>`. `className`, every other prop and `ref` go to it. The inner parts have `data-slot="count"` and `data-slot="digits"`.
- The list `iconWithCountBackgrounds` and the types `IconWithCountProps` and `IconWithCountBackground` are exported. It has no `"use client"`.

### `ItemTag`

A small label that says one thing about an item, for example its price, or "Main" on a photo. Its right end is pointed, as a paper label.

```tsx
import { ItemTag } from "@toraline.tech/ui";

<ItemTag variant="accent">Made to order</ItemTag>

<div className="relative">
  <img src={photo} alt="A plant in a clay pot" />
  <ItemTag className="absolute bottom-2 left-0">Main</ItemTag>
</div>
```

| Prop | Values | Meaning |
|---|---|---|
| `children` | Text or elements. Required | The text of the label |
| `variant` | `"surface"` (default), `"accent"`, `"primary"` | The colors: `bg-surface`, `bg-accent-subtle`, or `bg-primary` with the text `text-inverse` |
| `pointed` | `true` (default), `false` | `false`: the right end is straight |

- It is 32 pixels high, with the text of 14 pixels on one line. A text that does not fit is cut with "...", and the point stays.
- It has no position of its own: the app places it. With `variant="surface"` it is for a photo or a colored background: on a card it has the color of the card.
- It is only text, not a button or a link. For the state of an item use `StatusBadge`, and for a tag with a color of its own use `TagBadge`.
- Main native element: the `<span>`. `className`, every other prop and `ref` go to it. It has `data-slot="item-tag"`, and the text has `data-slot="text"`.
- The list `itemTagVariants` and the types `ItemTagProps` and `ItemTagVariant` are exported. It has no `"use client"`.

### `Panel`

A card that groups content: the box with a shadow that holds one part of a page.

```tsx
import { Button, Panel } from "@toraline.tech/ui";

<Panel
  id="contract"
  title="Contract"
  subtitle="What the client pays for each month"
  actions={<Button variant="secondary" size="sm">Edit</Button>}
>
  <p>Monthly contract, signed in March.</p>
</Panel>
```

| Prop | Values | Meaning |
|---|---|---|
| `title` | Text or elements | The title of the card: a heading of level 2 (`<h2>`) at its top |
| `subtitle` | Text or elements | A quiet line under the title. It is shown only when the card has a title |
| `actions` | Elements | Buttons or links at the top right of the card. In a narrow card they go under the title |
| `children` | Elements | The content of the card |
| `id` | The HTML attribute | Makes the card the target of a link (`href="#contract"`). The card stops 24 pixels under the top of the window |

- The card has the background `bg-surface`, the shadow `shadow-card`, a corner of 12 pixels and a padding of 16 pixels. From the breakpoint `md` of Tailwind CSS (a screen 768 pixels wide or more) the corner is 16 pixels and the padding 24 pixels. Its parts are 16 pixels apart.
- With no title and no actions the card has no header.
- The title is always an `<h2>`, as in Intraweb. A page whose cards are under a heading of another level gives no `title` and writes its own heading in `children`.
- Main native element: the `<section>`. `className`, every other prop and `ref` go to it. The prop `title` replaces the HTML attribute `title` (a tooltip). The inner parts have `data-slot`: `header`, `titles`, `title`, `subtitle`, `actions`.
- The type `PanelProps` is exported. It has no `"use client"`.

### `EmptyState`

What a list, a table or a page shows when it has nothing to show: an icon, a title, a short text and one action.

```tsx
import { Plus, Users } from "lucide-react";
import { Button, EmptyState } from "@toraline.tech/ui";

<EmptyState title="No client yet" icon={Users} action={<Button icon={Plus}>New client</Button>}>
  Add the first client to start a contract.
</EmptyState>
```

| Prop | Values | Meaning |
|---|---|---|
| `title` | Text or elements, required | What is missing, in a few words: a heading of level 2 (`<h2>`) |
| `icon` | An icon component | The icon in the circle above the title. See [Icons](#icons). When missing: an empty tray, drawn by the library. It is decoration: a screen reader skips it |
| `children` | Text or elements | The text under the title: why the place is empty, or what will be shown here. At most 448 pixels wide |
| `action` | An element | The next step, under the text: one button or link |

- It has the look of a card: the background `bg-surface`, the shadow `shadow-card`, and everything in the middle. The corner and the side padding are larger from the breakpoint `md` of Tailwind CSS.
- The same component shows "could not load": the app gives another icon, title and text, and an action that tries again.
- Every text is given by the app. The library has no default title.
- Main native element: the `<section>`. `className`, every other prop and `ref` go to it. The prop `title` replaces the HTML attribute `title`. The inner parts have `data-slot`: `icon`, `title`, `description`, `action`.
- The type `EmptyStateProps` is exported. It has no `"use client"`, so a Server Component can give it an icon component.

### `StatCard`

A card with one number: a label, the number, and how it changed since an earlier period.

```tsx
import { ShoppingCart } from "lucide-react";
import { StatCard } from "@toraline.tech/ui";

<StatCard
  label="Sales of the month"
  value="R$ 12.400"
  icon={ShoppingCart}
  tone="tinted"
  trend={{ direction: "up", value: "12%", comparison: "vs. last month" }}
/>
```

| Prop | Values | Meaning |
|---|---|---|
| `label` | Text or elements, required | What the number is: a heading of level 3 (`<h3>`) |
| `value` | Text, a number or elements, required | The number, already written as the app wants it shown |
| `icon` | An icon component | An icon in a box of 40 pixels before the label. See [Icons](#icons). It is decoration: a screen reader skips it |
| `tone` | `"default"` (default), `"tinted"` | `default`: a white card. `tinted`: the quiet brand color, for the number that matters most |
| `trend` | An object, see below | How the number changed, shown under the number |
| `progress` | `{ value, max, label, tone }` | A [`ProgressBar`](#progressbar-and-progressring) at the bottom of the card, for a number that goes towards a goal. The keys are the props of ProgressBar with the same names; `label` is shown above the bar |

The object of `trend` (the type `StatCardTrend`):

| Key | Values | Meaning |
|---|---|---|
| `direction` | `"up"`, `"down"`, required | `up`: the number grew. `down`: it fell. It gives the arrow and the sign before the value: `+` or `−` |
| `value` | Text, required | How much it changed, with no sign: `"12%"`, `"3 h"` |
| `comparison` | Text | What it is compared with: `"vs. last month"` |
| `upIsGood` | `true` (default), `false` | `true` when a number that grows is good (sales), `false` when it is bad (costs). It gives the color: green for good, red for bad |

- The number is 24 pixels, and 32 pixels from the breakpoint `md` of Tailwind CSS, in the weight 600 of the heading font, with digits of the same width.
- The app writes every text and formats every number. The card adds only the sign of the change.
- The color of the change says good or bad. The sign says the direction, so the color is not the only way to read it. A screen reader reads the sign, the value and the comparison.
- Main native element: the `<section>`. `className`, every other prop and `ref` go to it. It has `data-tone`. The inner parts have `data-slot`: `header`, `icon`, `label`, `value`, `trend`, `trend-value` (with `data-direction` and `data-meaning`), `trend-icon`, `trend-comparison`.
- The list `statCardTones` and the types `StatCardProps`, `StatCardTone`, `StatCardTrend` and `StatCardProgress` are exported. It has no `"use client"`.

### `ProgressBar` and `ProgressRing`

How much of a whole is done: as a filled part of a line (`ProgressBar`) or of a circle (`ProgressRing`).

```tsx
import { ProgressBar, ProgressRing } from "@toraline.tech/ui";

<ProgressBar label="Hours of the month" value={30} max={40} valueText="30 of 40 h" />
<ProgressBar label="Goal" value={82} tone="success" hideLabel />
<ProgressBar label="Places" value={4} max={5} segmented />

<ProgressRing label="Ideal stock" value={1} max={4} tone="warning" />
<ProgressRing label="Ideal stock" value={1} max={4} size="sm" />
```

| Prop | Component | Values | Meaning |
|---|---|---|---|
| `value` | Both | A number, required | How much is done, from 0 to `max`. A value outside is shown as 0 or as `max` |
| `max` | Both | A number. Default: `100` | The value that means "all done" |
| `label` | Both | Text, required | What it measures. ProgressBar shows it above the bar. ProgressRing does not show it. In both it is the name a screen reader says |
| `tone` | Both | `"brand"` (default), `"success"`, `"warning"`, `"danger"` | The color of the filled part. `brand`: a plain measure. `success`: good. `warning`: needs attention. `danger`: bad |
| `valueText` | `ProgressBar` | Text. Default: the percentage, `"75%"` | The text of the value, shown on the right of the label and read by a screen reader |
| `hideLabel` | `ProgressBar` | `true`, `false` (default) | `true` shows only the bar. A screen reader still says the label and the value |
| `segmented` | `ProgressBar` | `true`, `false` (default) | `true`: the bar has one part for each unit of `max`, and the text is the two numbers (`"4/5"`) when `valueText` is missing |
| `size` | `ProgressRing` | `"md"` (default), `"sm"` | `md`: 64 pixels, with the percentage in the middle. `sm`: 40 pixels, with no text, for a row of a list or a table |

- Screen reader: the track of ProgressBar and the outermost element of ProgressRing have `role="progressbar"`, `aria-label` (the label), `aria-valuemin="0"`, `aria-valuemax`, `aria-valuenow` (the value, kept between 0 and `max`) and `aria-valuetext` (the percentage, or `valueText`). A screen reader says, for example, "Hours of the month, 75%". The drawing of the ring and the percentage in its middle have `aria-hidden="true"`.
- The percentage is a whole number: `value / max`, rounded. A `max` of 0 or less shows 0%.
- The bar is 8 pixels high and as wide as its container. The app writes `label` and `valueText`, in its own language.
- With `segmented` the parts are 10 pixels high, all with the same width: 4 pixels apart up to 12 units, and 2 pixels up to 30. With more units, or when `max` is not a whole number, the bar is one line in the same colors. A part is filled when its unit is complete. In the tone `brand` a filled part has the color of the main action, and an empty one the color of the default border.
- With `segmented` a `value` over `max` fills every part, and the text shows the real number (`"6/5"`). `aria-valuenow` stays at `max`.
- The filled part does not move by itself: there is no animation. Neither component shows "loading with no known end".
- Contrast: in the light theme the filled part of the tones `success` and `warning` has a contrast below 3 on the track and on a card (the values are in [`docs/decisions.md`](../../docs/decisions.md)). The value is always there as text for a screen reader; for a person who sees, use these tones with the label shown, or the ring `md`.
- `ProgressBar`: the outermost element is a `<div>` that holds the row of the label and the track. `className`, every other prop and `ref` go to it. It has `data-tone`; the inner parts have `data-slot`: `header`, `label`, `value`, `track`, `fill`, and with `segmented` one `part` for each unit, with `data-filled`.
- `ProgressRing`: the outermost element is the `<div role="progressbar">`. `className`, every other prop and `ref` go to it. It has `data-size` and `data-tone`; the inner parts have `data-slot`: `drawing`, `track`, `fill`, `percent`.
- The lists `progressTones` and `progressRingSizes` and the types `ProgressBarProps`, `ProgressRingProps`, `ProgressTone` and `ProgressRingSize` are exported. Neither has `"use client"`.

## The overlays

An overlay is a part of the screen that opens above the page: a dialog, a side panel, a menu, a popover, a tooltip. They come from `@toraline.tech/ui`, as the other components, and were built in phase 9 (TOR-1125) from the overlays of the app Intraweb. They are written by hand, with no library of primitives: the reasons are in the entry of TOR-1156 of [`docs/decisions.md`](../../docs/decisions.md). An app sets up nothing for them. The page `/overlays` of [`apps/playground`](../../apps/playground/README.md) shows each one.

### `useAnchoredPanel`

A hook (a function a component calls) for a floating panel that belongs to a button: a menu, a popover, a filter. `ActionMenu` and `Popover` use it. An app uses it for a panel of its own.

```tsx
"use client";
import { useAnchoredPanel } from "@toraline.tech/ui";

export function ColumnFilter() {
  const { open, toggle, triggerRef, panelRef, panelStyle, placed, handleEscape } = useAnchoredPanel({
    align: "left",
  });
  return (
    <>
      <button ref={triggerRef} aria-expanded={open} onClick={toggle}>
        Filter
      </button>
      {open ? (
        <div
          ref={panelRef}
          style={panelStyle}
          className={placed ? "fixed z-50" : "invisible fixed z-50"}
          onKeyDown={handleEscape}
        >
          ...
        </div>
      ) : null}
    </>
  );
}
```

| Option | Values | Meaning |
|---|---|---|
| `side` | `"bottom"` (default), `"top"` | The side of the button where the panel opens |
| `align` | `"right"` (default), `"left"`, `"center"` | Which edges of the button and the panel line up |
| `gap` | A number of pixels. When missing: 4 | The space between the button and the panel |
| `strategy` | `"fixed"` (default), `"absolute"` | `fixed`: the panel has `position: fixed`, for a panel rendered in `<body>` with `createPortal`. `absolute`: the panel has `position: absolute` inside a positioned element |

It returns `open`, `toggle`, `show`, `close({ restoreFocus })`, `triggerRef` (for the button), `panelRef` and `panelStyle` (for the panel), `placed` (`false` until the panel is measured: hide the panel with the class `invisible` until then, or with `opacity-0` when an element inside the panel has `autoFocus`, because an element that is `invisible` cannot get the focus), `side` (the side the panel is on) and `handleEscape` (for `onKeyDown` of the panel).

- The panel opens on the side asked for. When it does not fit there, it opens on the other side, unless that side has less room.
- The panel keeps 8 pixels to the left and right edges of the window.
- The panel is placed again when the page scrolls, when the window changes its size and when the panel changes its size.
- A press outside the panel and the button closes the panel. Escape closes it, gives the focus back to the button, and does not reach a Modal or a Drawer that is open under it.
- The function `computeAnchoredPosition` computes the position from 3 rectangles, with no browser. It also has the sides `"right"` and `"left"`, which Tooltip uses.

### `CloseButton`

```tsx
import { CloseButton } from "@toraline.tech/ui";

<CloseButton aria-label="Fechar" onClick={close} />
```

| Prop | Values | Meaning |
|---|---|---|
| `aria-label` | Text. When missing: `"Close"` | The name of the button for a screen reader |
| `onClick` | A function | What the press does |
| `variant`, `size`, `disabled` | The props of [`IconButton`](#iconbutton) | When missing: `ghost` and `md` (40 pixels) |

- It is an `IconButton` whose icon is a cross, drawn by the library. Every other prop and `ref` go to its `<button>`.
- It has no `"use client"`. The press is a function, so the file of the app that gives `onClick` is a Client Component.

### `Modal`

```tsx
"use client";
import { useState } from "react";
import { Button, Modal } from "@toraline.tech/ui";

export function NewClient() {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setIsOpen(true)}>New client</Button>
      {isOpen ? (
        <Modal title="New client" size="md" closeLabel="Close" onClose={() => setIsOpen(false)}>
          ...
        </Modal>
      ) : null}
    </>
  );
}
```

A dialog above the page, for a task that needs the whole attention. The app renders the Modal while it is open and stops rendering it in `onClose`, or it keeps the Modal in its tree and shows it with the prop `open`.

| Prop | Values | Meaning |
|---|---|---|
| `open` | `true` (default), `false` | `false`: the Modal renders nothing, moves no focus and does not lock the scroll of the page. `true`: the dialog is shown |
| `title` | Text or elements. Required | The title of the dialog. It is also its name for a screen reader |
| `onClose` | A function. Required | Called when a person closes the dialog: the button with the cross, the Escape key, or a click on the dark layer |
| `children` | Elements | The content |
| `actions` | Elements | Buttons or links next to the title, before the button that closes |
| `size` | `"md"`, `"lg"` (default), `"xl"`, `"full"` | The widest the dialog gets: 512, 672, 896 and 1152 pixels |
| `closeLabel` | Text. When missing: `"Close"` | The name of the button that closes, for a screen reader |
| `discardConfirmation` | `{ title, description, discardLabel, keepEditingLabel }` | The 4 texts of the question before unsaved changes are lost. When missing: the dialog never asks. See [`DiscardConfirmation`](#discardconfirmation) |
| `fallbackFocus` | A ref to an element | Where the focus goes when the dialog closes and the element that opened it left the page, for example the button of a deleted row. When missing: no element gets the focus in that case |

- Focus: when the dialog opens, the focus goes to the element inside it that has the attribute `data-overlay-autofocus`, or to the dialog itself. When it closes, the focus goes back to the element that had it before, for example the button that opened it. When that element is no longer on the page, the focus goes to the element of `fallbackFocus`.
- Keyboard: Tab and Shift+Tab stay inside the dialog; after the last element comes the first. Escape closes the dialog. With several overlays open, Escape closes only the newest one.
- Pointer: a click on the dark layer closes the dialog. A press that starts inside the dialog and ends on the dark layer (a person selects text) does not. The page behind does not scroll.
- Screen reader: the dialog has `role="dialog"`, `aria-modal="true"` and `aria-labelledby` with the id of its title.
- On a screen less than 768 pixels wide the dialog is a sheet at the bottom of the screen, at most 92% of its height.
- Main element: the `<div role="dialog">`. `className`, every other prop and `ref` go to it. This is an exception to "className goes on the outermost element": the outermost element is the dark layer. The parts have `data-slot`: `backdrop`, `handle`, `header`, `title`, `actions`, `body`.
- The dialog is rendered in `<body>` (a portal), so it renders nothing on the server.
- With `open={false}` nothing is rendered, on the server and in the browser: `<Modal open={isOpen} title="New client" onClose={() => setIsOpen(false)}>` is the same as rendering the Modal only while `isOpen` is true.
- The list `modalSizes` and the types `ModalProps` and `ModalSize` are exported.
- It is a Client Component. `onClose` is a function, so the file of the app that renders a Modal is a Client Component too. `title`, `actions` and `children` can be elements that a Server Component made.

### `Sheet`

```tsx
"use client";
import { useState } from "react";
import { Button, Sheet } from "@toraline.tech/ui";

export function ItemOptions() {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <Button variant="secondary" onClick={() => setIsOpen(true)}>Options</Button>
      {isOpen ? (
        <Sheet title="Item options" onClose={() => setIsOpen(false)}>
          ...
        </Sheet>
      ) : null}
    </>
  );
}
```

A panel that rises from the bottom of a phone, for menus, options and short forms. From 768 pixels (the breakpoint `md`) it is a dialog in the middle of the screen, 512 pixels wide at most; on a phone it is as wide as the screen. The app renders the Sheet while it is open, or keeps it in its tree and shows it with the prop `open`, as with Modal.

| Prop | Values | Meaning |
|---|---|---|
| `open` | `true` (default), `false` | `false`: the Sheet renders nothing, moves no focus and does not lock the scroll of the page |
| `title` | Text or elements. Required | The title of the sheet. It is also its name for a screen reader |
| `hideTitle` | `true`, `false` (default) | `true`: the title is not shown, and a screen reader still reads it. For a sheet whose content starts with what it is about, for example the options of an item. The close button then floats at the top right, over the first row of the content, so the first row leaves about 48 pixels free at its right |
| `onClose` | A function. Required | Called when a person closes the sheet: the button with the cross, the Escape key, a press on the dark layer, or a swipe down on the handle |
| `children` | Elements | The content. It has no padding at the sides, so the rows of a menu touch the edges of the sheet |
| `actions` | Elements | Buttons or links next to the title, before the button that closes |
| `footer` | Elements | Stays at the bottom of the sheet, outside the part that scrolls, for example the buttons of a short form |
| `closeLabel` | Text. When missing: `"Close"` | The name of the button that closes, for a screen reader |
| `fallbackFocus` | A ref to an element | Where the focus goes when the sheet closes and the element that opened it left the page |

- Focus: when the sheet opens, the focus goes to the element inside it that has the attribute `data-overlay-autofocus`, or to the sheet itself. When it closes, the focus goes back to the element that had it before, or to `fallbackFocus` when that element left the page.
- Keyboard: Tab and Shift+Tab stay inside the sheet. Escape closes it. With several overlays open, Escape closes only the newest one.
- Pointer and touch: a press on the dark layer closes the sheet. On a phone, a swipe down on the handle closes it when it moves the sheet 80 pixels or more, or when it is fast; a shorter, slow swipe puts the sheet back. The page behind does not scroll.
- Motion: the sheet slides up when it opens only when the person has not asked the system for reduced motion (`motion-safe:`).
- The sheet is at most 92% of the height of the screen: the header and the footer stay in place and the body scrolls. The body, or the footer when there is one, leaves room for the safe area at the bottom of a phone (`env(safe-area-inset-bottom)`).
- Screen reader: the sheet has `role="dialog"`, `aria-modal="true"` and `aria-labelledby` with the id of its title. The handle is decoration: the button with the cross is the way to close it with a screen reader.
- Main element: the `<div role="dialog">`. `className`, every other prop and `ref` go to it. The parts have `data-slot`: `backdrop`, `handle`, `header`, `title`, `actions`, `body`, `footer`.
- Sheet or Modal: Modal is also a sheet on a phone, for a task that needs the whole attention (a form with several fields). Sheet is for a menu or a short choice: it is in the middle of a desktop screen, it closes with a swipe, and its body has no padding at the sides.
- The sheet is rendered in `<body>` (a portal), so it renders nothing on the server.
- The type `SheetProps` is exported.
- It is a Client Component. `onClose` is a function, so the file of the app that renders a Sheet is a Client Component too.

### `Drawer`

```tsx
"use client";
import { Button, Drawer } from "@toraline.tech/ui";

{isOpen ? (
  <Drawer
    title="Order 12"
    onClose={close}
    footer={
      <Button type="submit" form="order-form">
        Save
      </Button>
    }
  >
    <form id="order-form">...</form>
  </Drawer>
) : null}
```

A panel on one side of the screen (the right by default, or the left) that leaves the page next to it visible and usable, for example the details of the row a person chose in a list. The app renders the Drawer while it is open, and stops rendering it in `onClose`.

| Prop | Values | Meaning |
|---|---|---|
| `title` | Text or elements. Required | The title of the panel. It is also its name for a screen reader |
| `onClose` | A function. Required | Called when a person closes the panel: the button with the cross or the Escape key |
| `children` | Elements | The content. It scrolls; the header and the footer stay in place |
| `footer` | Elements | Stays at the bottom of the panel, outside the part that scrolls. Its content is lined up to the right |
| `actions` | Elements | Buttons or links next to the title, before the button that closes |
| `wide` | `true`, `false` (default) | `true`: the panel is 896 pixels wide at most, for a form with a table. `false`: 512 pixels |
| `side` | `"right"` (default), `"left"` | The side of the window the panel opens from. From 768 pixels the round corners are on the side that faces the page. The side is the same in a right-to-left page |
| `closeLabel` | Text. When missing: `"Close"` | The name of the button that closes, for a screen reader |
| `discardConfirmation` | `{ title, description, discardLabel, keepEditingLabel }` | The 4 texts of the question before unsaved changes are lost. When missing: the panel never asks. See [`DiscardConfirmation`](#discardconfirmation) |

- Focus: when the panel opens, the focus goes to the element inside it that has the attribute `data-overlay-autofocus`, or to the panel itself. When it closes, the focus goes back to the element that had it before.
- Keyboard: Tab and Shift+Tab stay inside the panel while the focus is in it; after the last element (in the footer) comes the first. Escape closes the panel. With several overlays open, Escape closes only the newest one.
- Pointer: the panel has no dark layer. A person can still click the page next to it, and the focus then stays where they clicked.
- Screen reader: the panel has `role="dialog"`, `aria-modal="false"` (`"true"` on a phone) and `aria-labelledby` with the id of its title.
- Content with nothing to stop at (only text) is in the Tab order itself, so a person who uses the keyboard can scroll it.
- While the panel is open, `<body>` has the attribute `data-drawer-open` with the value `narrow` or `wide`, and the attribute `data-drawer-side` with the value `right` or `left`. The library adds no style for it. An app that wants the page to make room writes its own rule, as Intraweb does: `body[data-drawer-open="narrow"] main { padding-right: 34rem; }`.
- On a screen less than 768 pixels wide the panel is 56 pixels narrower than the screen, on both sides: the page stays visible on the other side, behind a dark layer (`bg-overlay`). A tap on the layer closes the panel, and asks first with `discardConfirmation`. There the page behind cannot be used, so the panel behaves as a [`Modal`](#modal): `aria-modal="true"`, and the focus stays inside. From 768 pixels it is as before: no layer, and the page next to it stays usable.
- The list `drawerSides` and the types `DrawerProps` and `DrawerSide` are exported.
- Main element: the `<div role="dialog">`, which is also the outermost element. `className`, every other prop and `ref` go to it. The parts have `data-slot`: `header`, `title`, `actions`, `body`, `footer`.
- The panel is rendered in `<body>` (a portal), so it renders nothing on the server.
- It is a Client Component. `onClose` is a function, so the file of the app that renders a Drawer is a Client Component too.

### `DiscardConfirmation`

```tsx
const discardTexts = {
  title: "Discard the changes?",
  description: "You typed something that is not saved yet. If you leave now, these changes are lost.",
  discardLabel: "Discard",
  keepEditingLabel: "Keep editing",
};

// Modal and Drawer show the question by themselves:
<Drawer title="Order 12" discardConfirmation={discardTexts} onClose={close}>
  <form>...</form>
</Drawer>

// An app shows it itself for another case:
{isAsking ? <DiscardConfirmation {...discardTexts} onDiscard={leave} onKeepEditing={stay} /> : null}
```

The question a person gets before something they typed is lost. The library has no text of its own: the 4 texts are required props.

| Prop | Values | Meaning |
|---|---|---|
| `title` | Text or elements. Required | The question. It is the name of the dialog for a screen reader |
| `description` | Text or elements. Required | What happens. A screen reader says it after the title |
| `discardLabel` | Text or elements. Required | The text of the button that loses the changes |
| `keepEditingLabel` | Text or elements. Required | The text of the button that goes back to the form |
| `onDiscard` | A function. Required | Called when the person chooses to lose the changes |
| `onKeepEditing` | A function. Required | Called when the person chooses to go on editing, with the button or with Escape |

- Focus: the focus goes to the button that keeps editing, the safe choice. When the question closes, the focus goes back to the element that had it before.
- Keyboard: Tab and Shift+Tab stay inside the question. Escape means "keep editing".
- Pointer: a click on the dark layer does nothing. The person must choose.
- Screen reader: `role="alertdialog"`, `aria-modal="true"`, `aria-labelledby` (the title) and `aria-describedby` (the description).
- `className`, every other prop and `ref` go to the `<div role="alertdialog">`. The parts have `data-slot`: `backdrop`, `title`, `description`, `buttons`.
- In a Modal or a Drawer with `discardConfirmation`:
  - A person who typed in a field inside it (an `input` or `change` event) and did not send the form (a `submit` event) is asked before it closes: the button with the cross, Escape, or the dark layer of the Modal.
  - A click on the page next to a Drawer is stopped and asks first. After "discard", the same click is done again.
  - The browser asks before the page is left or loaded again.
  - A field with the attribute `data-overlay-ignore-dirty`, or inside an element with it, does not count as a change, for example a search field.
- The type `DiscardConfirmationTexts` is the 4 texts, for a file of the app that holds them once.
- It is a Client Component, and renders nothing on the server.

### `DeleteOverlay`

```tsx
{isOpen ? (
  <DeleteOverlay
    title="Delete"
    cancelLabel="Cancel"
    deleteLabel="Delete"
    pendingLabel="Deleting…"
    closeLabel="Close"
    consequence="Its prices are deleted too."
    pending={isDeleting}
    error={deleteError}
    onDelete={deleteProduct}
    onClose={close}
  >
    Delete the product "Brownie"? This cannot be undone.
  </DeleteOverlay>
) : null}
```

The dialog that asks before something is deleted. It is a [`Modal`](#modal) in the size `md`. The library has no text of its own, and it does not delete: the app does, and gives `pending`, `error` and `blocked`.

| Prop | Values | Meaning |
|---|---|---|
| `title` | Text or elements. Required | The title of the dialog |
| `children` | Text or elements. Required | The question, with the name of what is deleted |
| `cancelLabel` | Text or elements. Required | The text of the button that goes back |
| `deleteLabel` | Text or elements. Required | The text of the button that deletes |
| `closeLabel` | Text. Required | The name of the button with the cross, and the text of the button of the `blocked` view |
| `onDelete` | A function. Required | Called when the person presses the button that deletes |
| `onClose` | A function. Required | Called when the person cancels: the button, the cross, Escape or the dark layer |
| `consequence` | Text or elements | What else is deleted with it, in a quiet color |
| `pending` | `true`, `false` (default) | `true` while the delete runs: the button that deletes is in the state `loading` of Button |
| `pendingLabel` | Text or elements | The text of the button that deletes while `pending` is `true`. When missing: `deleteLabel` |
| `error` | Text or elements | The message when the delete failed. It has `role="alert"` |
| `blocked` | Elements | Give it when the record cannot be deleted: the explanation. It replaces the question and the 2 buttons, and one button with the text of `closeLabel` closes the dialog |
| `blockedTitle` | Text or elements | The title while `blocked` is given. When missing: `title` |

- Focus and keyboard: the rules of Modal. The focus goes to the button that cancels, the safe choice.
- `className`, every other prop and `ref` go to the dialog, as in Modal. The parts have `data-slot`: `content`, `question`, `consequence`, `error`, `buttons`.
- It is a Client Component, and renders nothing on the server.

### `ActionMenu`

```tsx
"use client";
import { Pencil, Trash2 } from "lucide-react";
import { ActionMenu } from "@toraline.tech/ui";

<ActionMenu
  aria-label="Actions of Ana"
  items={[
    { key: "edit", label: "Edit", icon: Pencil, onSelect: editClient },
    { key: "delete", label: "Delete", icon: Trash2, onSelect: askToDelete, disabled: hasOrders, hint: "Ana has open orders." },
  ]}
/>

<ActionMenu aria-label="Actions of the list" trigger="button" items={items}>
  Actions
</ActionMenu>
```

A button that opens a menu of actions, for example the actions of one row of a table.

| Prop | Values | Meaning |
|---|---|---|
| `items` | A list of `{ key, label, onSelect, icon, disabled, hint }`. Required | The actions. `key` is different for each action. `icon` is an icon component, shown before the text. `disabled: true` shows an action that cannot be chosen, and `hint` says why |
| `aria-label` | Text. Required | The name of the button and of the menu for a screen reader, for example `"Actions of Ana"` |
| `trigger` | `"icon"` (default), `"button"` | The button that opens the menu. `icon`: a small button with 3 dots. `button`: a small secondary button with a text and an arrow |
| `children` | Text or elements | The text of the button, for the trigger `button`. Start `aria-label` with this text, so a person who controls the device with the voice can say what they see |
| `disabled` | The HTML attribute | Disables the button |
| `sheetTitle` | Text | The visible title of the Sheet on a phone, for example `"Collection options"`. When missing, the title of the Sheet is `aria-label`, read by a screen reader and not shown |

- The menu opens under the button, with the right edges lined up. It opens above when there is no room below, and keeps 8 pixels to the left and right edges of the window. It follows the button when the page scrolls. It is rendered in `<body>` (a portal), so a table or a Drawer that scrolls does not cut it.
- Keyboard, on the button: Enter, Space and Down arrow open the menu with the focus on the first action. Up arrow opens it with the focus on the last action.
- Keyboard, in the menu: the Up and Down arrows move between actions, and go around. Home goes to the first action, End to the last. A letter goes to the next action that starts with it. Enter and Space choose the action, close the menu and give the focus back to the button. Escape closes the menu and gives the focus back. Tab closes the menu and moves the focus to the element after the button.
- A press outside the menu closes it.
- On a phone, a press on the button (or the Down or Up arrow) opens a [`Sheet`](#sheet) instead of the menu. The width is read at the press: under 768 pixels, the Sheet; from 768 pixels, the menu. The page is the same on the server and in the browser. The Sheet has one row per action, a [`ListItem`](#listitem) of the size `"sm"` (48 pixels high) with no chevron, its icon in a box of 32 pixels. A disabled action is a button with `aria-disabled="true"` that does nothing: it has half of its opacity, can get the focus and shows its `hint` as its second line. Without `sheetTitle`, the list starts 48 pixels lower, under the close button. A press on a row closes the Sheet, gives the focus back to the button and calls `onSelect`. The Sheet is a dialog: Tab stays inside it, Escape and a press on the dark layer close it. The rows are plain buttons, not a `role="menu"`. On a phone the button has `aria-haspopup="dialog"`; the server renders `"menu"`, and the browser corrects it after it starts.
- An action with `disabled: true` has `aria-disabled="true"` and half of its opacity. It can get the focus with the arrow keys, so a screen reader says it and its `hint`. Choosing it does nothing.
- Inside a Modal or a Drawer: Escape closes only the menu, and a click on an action is not a click "behind" the overlay.
- Screen reader: the button has `aria-haspopup="menu"` and `aria-expanded`. The menu has the role `menu` and the name of `aria-label`, and each action the role `menuitem`.
- With no action in `items`, the component renders nothing.
- Main native element: the `<button>` that opens the menu. `className`, every other prop and `ref` go to it. The parts have `data-slot`: `trigger`, `arrow`, `menu`, `item`, and in the Sheet `sheet`, `sheet-list`, `sheet-item`.
- The menu is the same code as the menu of SplitButton (`src/shared/menu/Menu.tsx`): the same look and the same keys.
- The list `actionMenuTriggers` and the types `ActionMenuProps`, `ActionMenuItem` and `ActionMenuTrigger` are exported.
- It is a Client Component. The actions are functions and the icons are components, so the file of the app that gives `items` is a Client Component too.

### `Popover`

```tsx
import { Popover } from "@toraline.tech/ui";

<Popover label="Columns" align="right" panelClassName="w-64">
  <ColumnList />
</Popover>

// With a button that closes the panel ("children" is a function, so this file is a Client Component):
<Popover label="Filters">
  {(close) => <FilterForm onApply={close} />}
</Popover>
```

A button with a floating panel under it, for example the list of columns of a table or its filters.

| Prop | Values | Meaning |
|---|---|---|
| `label` | Text or elements. Required | The text of the button that opens the panel |
| `children` | Elements, or a function `(close) => elements`. Required | The content of the panel. The function form receives `close`, for a panel with a button that closes it |
| `align` | `"left"` (default), `"right"` | Which edges of the button and the panel line up |
| `panelClassName` | Classes | Classes for the panel, for example its width. They come after the library's classes |
| `aria-label` | Text | The name of the button when `label` is not plain text |
| `disabled` | The HTML attribute | Disables the button |

- The button is a secondary Button in the size `md`.
- Pointer: a press on the button opens the panel, and a second press closes it. A press outside the button and the panel closes it.
- Keyboard: Enter and Space on the button open and close the panel. The panel comes right after the button in the page, so Tab goes from the button into it. Escape, with the focus on the button or inside the panel, closes the panel and gives the focus to the button. Escape does not reach a Modal or a Drawer that the Popover is in.
- Focus when the panel opens: an element inside the panel with `autoFocus` gets the focus, for example a search field: `<Popover label="Choose an item"><TextInput autoFocus aria-label="Search" /></Popover>`. Without one, the focus stays on the button. Since version 0.3.1; before it, `autoFocus` inside the panel did nothing.
- The panel opens 8 pixels under the button. It opens above when there is no room below, and keeps 8 pixels to the left and right edges of the window.
- Screen reader: the button has `aria-expanded`, and `aria-controls` with the id of the panel while it is open.
- Main native element: the `<button>`. Every other prop and `ref` go to it. `className` goes to the outermost element, a `<div>` that holds the button and the panel. The parts have `data-slot`: `trigger`, `panel`.
- The list `popoverAligns` and the types `PopoverProps` and `PopoverAlign` are exported.
- It is a Client Component. A Server Component can render it when `label` and `children` are text or elements. `children` as a function, and `onClick`, need a Client Component file in the app.

### `Tooltip`

```tsx
import { Settings } from "lucide-react";
import { IconButton, Tooltip } from "@toraline.tech/ui";

<Tooltip label="Settings of the shop" side="top">
  <IconButton icon={Settings} aria-label="Settings" />
</Tooltip>
```

A small label next to an element, shown while the pointer is over the element and while it has the keyboard focus.

| Prop | Values | Meaning |
|---|---|---|
| `label` | Text or elements. Required | The text of the tooltip |
| `children` | One element that can get the focus. Required | The element the tooltip belongs to, for example a button or a link |
| `side` | `"right"` (default), `"top"` | The side of the element where the tooltip is shown: 12 pixels to its right, or 8 pixels above it, centered |

- Shown by CSS: while the pointer is over the element or over the tooltip, and while the element has the keyboard focus (`:focus-visible`). A click with the mouse does not keep it shown after the pointer leaves.
- Screen reader: the tooltip has `role="tooltip"`, and the element gets `aria-describedby` with its id. So the text is said after the name of the element, also while the tooltip is hidden. When the element has an `aria-label` with exactly the text of `label`, it is not linked, so the text is not said twice.
- Keyboard: Escape hides the tooltip until the pointer or the focus leaves the element and comes back. That press of Escape does not close a Modal or a Drawer that the element is in.
- Pointer: the pointer can move from the element onto the tooltip without hiding it.
- When the side has no room in the window, the tooltip is shown on the opposite side (`left`, `bottom`). When its centered place would leave the window, it is moved along the element to keep 8 pixels to the edge.
- The tooltip stays inside the `<span>` around the element. An element around it that hides what leaves it (`overflow: hidden`) cuts the tooltip.
- `className`, every other prop and `ref` go to the outermost element, a `<span>` with `inline-flex`. The tooltip has `data-slot="tooltip"`, and the `<span>` has `data-side` with the side the tooltip is on.
- A tooltip is not a replacement for a name: an element with only an icon still needs `aria-label`. Do not put a link or a button inside `label`.
- The list `tooltipSides` and the types `TooltipProps` and `TooltipSide` are exported.
- It is a Client Component. A Server Component can render it: `label` and `children` are text and elements.

## The data components (phase 10)

They come from `@toraline.tech/ui`, as the components above, and follow the same rules. The route `/data` of [`apps/playground`](../../apps/playground/README.md) shows them.

### `DataTable`, `Tr`, `Th`, `Td`, `ActionsTh`, `DataTableMessage`

A table of data inside a card. It is a real `<table>`: the app writes `<thead>`, `<tbody>` and `<tfoot>` itself, with the parts of the library inside.

```tsx
import { Pencil } from "lucide-react";
import { ActionsTh, DataTable, DataTableMessage, IconButton, Td, Th, Tr } from "@toraline.tech/ui";

<DataTable caption="Orders">
  <thead>
    <tr>
      <Th>Client</Th>
      <Th align="right">Total</Th>
      <ActionsTh />
    </tr>
  </thead>
  <tbody>
    {orders.length === 0 ? <DataTableMessage colSpan={3}>No orders yet.</DataTableMessage> : null}
    {orders.map((order) => (
      <Tr key={order.id} hoverable selected={order.id === openOrderId}>
        <Td>{order.client}</Td>
        <Td align="right">{order.total}</Td>
        <Td className="w-12" align="right">
          <IconButton icon={Pencil} size="sm" aria-label={`Edit the order of ${order.client}`} />
        </Td>
      </Tr>
    ))}
  </tbody>
</DataTable>
```

| Part | Prop | Values | Meaning |
|---|---|---|---|
| `DataTable` | `caption` | Text or elements | The name of the table. A screen reader says it; it is not shown. The table needs `caption`, `aria-label` or `aria-labelledby`: TypeScript refuses a table with none of them |
| `DataTable` | `stackOnMobile` | `true`, `false` (default) | `true`: on a screen less than 768 pixels wide, each row is a block, and each cell is one line with the name of its column on the left. Each `Td` then needs the attribute `data-label` with the name of its column. A cell with no `data-label` (the cell of the buttons) is a line of its own |
| `Tr` | `selected` | `true`, `false` (default) | The row of the record that is open, for example in a panel next to the table. The row gets `aria-current="true"`, the background `bg-selected` and a line in the brand color on its left |
| `Tr` | `hoverable` | `true`, `false` (default) | The row has a quiet background while the pointer is over it |
| `Th` | `align` | `"left"`, `"center"`, `"right"` | The side the content is aligned to. When missing: the left |
| `Th` | `scope` | `"col"` (default), `"row"`, `"colgroup"`, `"rowgroup"` | The HTML attribute: what the header cell names |
| `Td` | `align` | `"left"`, `"center"`, `"right"` | The side the content is aligned to. `right` is for numbers: it also gives every digit the same width (`tabular-nums`), so the numbers of a column line up |
| `ActionsTh` | `label` | Text. Default `"Actions"` | The name of the column of the buttons of each row. Only a screen reader says it |
| `DataTableMessage` | `colSpan` | A number. Required | The number of columns of the table. The part is one row with one message as wide as the table: a table with no rows, or a table whose rows are loading |

- The classes are the ones of the DataTable of the app Intraweb (`components/ui/data-table.tsx`). The look was compared with Intraweb's in both themes.
- Main native element: the `<table>`. Every other prop and `ref` go to it. `className` goes to the box around the table (`data-slot="box"`), which is the card.
- Each part (`Tr`, `Th`, `Td`) gives `className`, every other prop and `ref` to its own element. A plain `<tr>` works too. `DataTableMessage` gives them to its `<td>`.
- A table wider than its box scrolls sideways. While it is wider, the box can get the keyboard focus (`tabindex="0"`), so the arrow keys scroll it, and it has `role="group"` and the name of the table. A table that fits adds no stop for the Tab key.
- A table whose rows are loading: give `aria-busy="true"` to `DataTable` and the text in a `DataTableMessage`.
- A footer row is a `<tfoot>` with classes of the app, for example `<tr className="bg-subtle font-medium">` and `<Td className="border-t text-strong">`.
- The list `tableCellAlignments` and the types `DataTableProps`, `TrProps`, `ThProps`, `TdProps`, `ActionsThProps`, `DataTableMessageProps` and `TableCellAlignment` are exported.
- They have no `"use client"`: they also render in a Server Component. Only the box around the table runs in the browser, to measure its width.

### `DataGrid`

A table of records with a search field, a sort and a filter by column, pages, a selection with actions for the selected rows, a footer row with totals, and groups of rows. The app gives every record; the grid searches, filters, sorts and cuts them into pages in the browser. It loads no data. Each feature is turned on by its prop or by a field of a column.

```tsx
"use client";

import { DataGrid } from "@toraline.tech/ui";
import type { DataGridColumn } from "@toraline.tech/ui";

const columns: DataGridColumn<Product>[] = [
  {
    id: "name",
    header: "Product",
    cell: (product) => product.name,
    sortValue: (product) => product.name,
    searchValue: (product) => product.name,
  },
  {
    id: "stock",
    header: "Stock",
    align: "right",
    cell: (product) => product.stock,
    sortValue: (product) => product.stock,
    footer: (rows) => rows.reduce((sum, product) => sum + product.stock, 0),
  },
];

<DataGrid
  caption="Products"
  columns={columns}
  rows={products}
  getRowKey={(product) => product.id}
  getRowLabel={(product) => product.name}
  search={{ placeholder: "Search the products" }}
  pageSize={25}
  rowActions={(product) => <IconButton icon={Pencil} size="sm" aria-label={`Edit ${product.name}`} />}
/>
```

| Prop | Values | Meaning |
|---|---|---|
| `caption` | Text. Required | The name of the table. A screen reader says it; it is not shown |
| `columns` | A list of columns. Required | See the table of a column below |
| `rows` | A list of records. Required | Every record, not one page of them |
| `getRowKey` | A function. Required | A value no other record has, for example its id |
| `getRowLabel` | A function. Required | The name of the record for a screen reader, for example in the name of its checkbox |
| `search` | `{ placeholder }` | Turns on the search field. It looks in the columns with `searchValue`, with no difference for capital letters and accents |
| `toolbar` | Elements | The filters and the buttons of the screen, shown above the table, after the search field |
| `pageSize` | A number | Turns on the pages: the number of rows of a page until the person chooses another |
| `pageSizeOptions` | A list of numbers. Default `10, 25, 50, 100` | The numbers a person can choose. `pageSize` is added when it is not in the list |
| `selection` | `{ actions: (rows, clear) => elements }` | Turns on a checkbox in each row and one in the header, which selects every row the search found. While a row is selected, a bar shows the number of selected rows and what `actions` returns. `clear()` clears the selection |
| `onSaveCell` | A function `(row, columnId, value) => Promise` | Saves one cell of a column with `editOnClick`. See [Editing a cell in place](#editing-a-cell-in-place) |
| `onSaveRow` | A function `(row, changes) => Promise` | Turns on the mode "Edit table", and saves one changed row. See [The mode that edits the table](#the-mode-that-edits-the-table) |
| `getSaveErrorMessage` | A function `(error) => text` | The text for an error that `onSaveCell` or `onSaveRow` was rejected with. When missing: the message of an `Error`, or `labels.saveFailed` |
| `columnsMenu` | `true`, `false` (default) | Turns on the menu "Columns", where a person hides and shows the columns. See [The menu of the columns](#the-menu-of-the-columns) |
| `hiddenColumns` | A list of column ids | The hidden columns, when the app keeps the choice. When missing: the grid keeps it, and starts with the columns that have `defaultHidden` hidden |
| `onHiddenColumnsChange` | A function | Called with the list of the hidden column ids after a person changes the columns in the menu |
| `rowActions` | A function | The buttons of the last column of a row |
| `isRowSelected` | A function | `true` for the record that is open, for example in a panel next to the grid. Its row gets `aria-current="true"` |
| `renderExpanded` | A function | Content shown in a row of its own under the row of a record. `null`: no extra row |
| `rowProps` | A function | Props for the `<tr>` of a row, for example the handlers of a drag |
| `renderView` | A function `(rows) => elements` | Shows another view in the place of the table. See [Another view in the place of the table](#another-view-in-the-place-of-the-table) |
| `subRows` | An object | The items inside each row, shown by an arrow. See [Rows inside a row](#rows-inside-a-row) |
| `groups` | A list of `{ key, title, rows, actions, headerProps }` | Shows the rows in blocks, each with a header row: its title, the number of its rows and its buttons. With groups there is no search, no sort, no filter, no selection and no pages |
| `emptyMessage` | Text or elements. Default `"No records."` | The message when `rows` is empty |
| `loading` | `true`, `false` (default) | `true` while the records load: the table has `aria-busy="true"` and shows the text of `labels.loading` in the place of the rows |
| `defaultState` | `{ search, sort, filters, page, pageSize }`, each one optional | What the grid starts with, for example read from the address of the page. `sort` is `{ columnId, descending }` or `null`. `filters` is described in [The filter of a column](#the-filter-of-a-column) |
| `onStateChange` | A function | Called with the full state after a person changes the search text, the sort, a filter, the page or the page size, for example to write them in the address of the page |
| `locale` | A language, for example `"pt-BR"` | The language that orders the texts of a sort. When missing: the language of the browser |
| `labels` | An object | The texts of the grid. Each one that is missing has its English default. See below |
| `checkboxComponent` | A component | The checkbox of a row and of the header. When missing: the `CheckboxControl` of this library |
| `selectComponent` | A component | The field of the page size. When missing: the `Select` of this library |
| `className` | Classes | They go to the element around the whole grid (`data-slot="data-grid"`) |

A column (`DataGridColumn<Row>`):

| Field | Values | Meaning |
|---|---|---|
| `id` | Text. Required | A name no other column has |
| `header` | Text. Required | The text of the header cell, and the name of the column in a row shown as a block |
| `cell` | A function. Required | What the cell shows for a record |
| `align` | `"left"`, `"center"`, `"right"` | The side the content is aligned to. `right` is for numbers |
| `sortValue` | A function that returns a text, a number or `null` | Turns on the sort by this column. A press on the header sorts ascending, a second press descending, a third press removes the sort. A record with `null` is always at the end. A text with a number is ordered by the number (`P9` before `P10`) |
| `searchValue` | A function that returns a text | The text of this column that the search looks in |
| `footer` | A function that receives the rows after the search and the filters | The content of the footer cell. The footer row is shown when a column has `footer` |
| `required` | `true`, `false` (default) | `true`: the column is always shown, and it is not in the menu "Columns" |
| `defaultHidden` | `true`, `false` (default) | `true`: the column is hidden until a person turns it on in the menu "Columns" |
| `editor` | `{ type, value }`, and `options` for a select | The field that edits a cell of this column: `"text"`, `"number"`, `"select"` or `"checkbox"`. It is used by a cell edited by a press (`editOnClick`) and by the mode "Edit table" (`onSaveRow`) |
| `editOnClick` | `true`, `false` (default) | `true`: a press on a cell of this column edits it in place. It needs `editor` and the prop `onSaveCell` of the grid |
| `canEdit` | A function | `false` for a record whose cell cannot be edited, for example an archived record |
| `filter` | `{ type: "options", options, value, defaultValues }` or `{ type: "text", value }` | Turns on the filter of this column. See [The filter of a column](#the-filter-of-a-column) |

The texts (`labels`), with their defaults: `actions` (`"Actions"`), `clearFilters` (`"Clear filters"`), `noResults` (`"No results with these filters."`), `loading` (`"Loading…"`), `total` (`"Total"`), `bulkActions` (`"Bulk actions"`), `selectedCount(count)` (`"3 selected"`), `clearSelection` (`"Clear selection"`), `selectAll` (`"Select all"`), `selectRow(rowLabel)` (`"Select Coffee"`), `pagination` (`"Pagination"`), `pageRange(firstRow, lastRow, rowCount)` (`"Showing 1–10 of 34"`), `rowsPerPage` (`"Per page"`), `pageOf(page, pageCount)` (`"1 of 4"`), `previousPage` (`"Previous page"`), `nextPage` (`"Next page"`), `filterColumn(columnHeader, isActive)` (`"Filter Status"`, `"Filter Status (filter on)"`), `filterChoices(columnHeader)` (`"Show Status"`), `filterSelectAll` (`"Select all"`), `filterClear` (`"Clear"`), `filterContains` (`"Contains…"`), `cellLabel(columnHeader, rowLabel)` (`"Price — Coffee"`), `editCell(cellLabel)` (`"Edit Price — Coffee:"`), `saving` (`"Saving…"`), `saveFailed` (`"Could not save."`), `selectPlaceholder` (`"Select…"`), `editTable` (`"Edit table"`), `noChanges` (`"No changes"`), `changedRows(count)` (`"2 rows changed"`), `cancelEditing` (`"Cancel"`), `saveChanges(count)` (`"Save changes (2)"`), `savingChanges` (`"Saving…"`), `rowError(rowLabel, errorMessage)` (`"Coffee: The price is not valid."`), `showSubRows(subRowsLabel, rowLabel, count)` (`"Show options of Milk (3)"`), `hideSubRows(subRowsLabel, rowLabel, count)` (`"Hide options of Milk (3)"`), `subRowsCaption(subRowsLabel, rowLabel)` (`"options of Milk"`), `noSubRows` (`"No items."`), `columns` (`"Columns"`), `visibleColumns` (`"Visible columns"`), `resetColumns` (`"Back to default"`).

Three of them, `selectedCount`, `pageRange` and `pageOf`, can return elements in the place of a text (since version 0.3.1). A browser draws one text and the same text given in pieces with a difference of less than 0.1 pixel in its width, which changes the edges of some letters. Intraweb writes these 3 texts in pieces. An app that must look exactly as Intraweb did gives the same pieces:

```tsx
const labels = {
  selectedCount: (count: number) => <>{count} {count === 1 ? "selecionado" : "selecionados"}</>,
  pageRange: (firstRow: number, lastRow: number, rowCount: number) => (
    <>
      Mostrando {firstRow}–{lastRow} de{" "}
      {rowCount}
    </>
  ),
  pageOf: (page: number, pageCount: number) => <>{page} de {pageCount}</>,
};
```

- The classes are the ones of the DataGrid of the app Intraweb (`components/ui/data-grid/`). The table, the header with a sort, the pages and the bar of the selected rows were compared with Intraweb's in both themes.
- The table is a [`DataTable`](#datatable-tr-th-td-actionsth-datatablemessage) with `stackOnMobile`: on a screen less than 768 pixels wide, each row is a block. A table wider than its box scrolls sideways.
- Keyboard: every control is a native element. Tab goes through the search field, the sort buttons, the checkboxes, the buttons of the rows and the page controls; Enter and Space press a button; Space checks a checkbox.
- Screen reader: the header cell of a column with `sortValue` has `aria-sort` (`none`, `ascending`, `descending`). The bar of the selected rows is a region with the name of `labels.bulkActions`, and its count is a status. The page controls are a navigation region. The checkbox of the header is "mixed" while only some rows are selected.
- `checkboxComponent` receives `checked`, `disabled`, `onChange`, `aria-label` and `ref` (type `DataGridCheckboxProps`). It must give `ref` to its `<input>`. `selectComponent` receives `size="sm"`, `className="w-full"`, `value`, `onChange` and `<option>` children (type `DataGridSelectProps`). The class makes the field as wide as its content: about 74 pixels with the sizes 10, 25, 50 and 100, the width Intraweb shows (since version 0.3.1; before it the class was `w-20`, 80 pixels). When they are missing, the grid uses the `CheckboxControl` and the `Select` of the library.
- Not in the library, and still only in Intraweb: a cell edited with several choices (the editor `multiselect`). No screen of Intraweb uses it.
- The list `dataGridPageSizes` and the types `DataGridProps`, `DataGridColumn`, `DataGridColumnEditor`, `DataGridCellValue`, `DataGridRowChanges`, `DataGridColumnFilter`, `DataGridOption`, `DataGridFilters`, `DataGridFilterValue`, `DataGridGroup`, `DataGridSubRows`, `DataGridSort`, `DataGridState`, `DataGridLabels`, `DataGridCheckboxProps` and `DataGridSelectProps` are exported.
- It is a Client Component, because it holds state. Its columns have functions, so the file of the app that uses it is a Client Component too. A Server Component page gives the records to that file.

#### The filter of a column

A column with `filter` has a small button in its header. A press opens a panel with a list of choices or a text field. Each change filters the rows at once.

```tsx
const columns: DataGridColumn<Product>[] = [
  {
    id: "name",
    header: "Product",
    cell: (product) => product.name,
    // A text field: the rows whose name has the text.
    filter: { type: "text", value: (product) => product.name },
  },
  {
    id: "status",
    header: "Status",
    cell: (product) => (product.active ? "Active" : "Inactive"),
    // A list of choices. "Active" is checked until a person changes the filter.
    filter: {
      type: "options",
      options: [
        { value: "active", label: "Active" },
        { value: "inactive", label: "Inactive" },
      ],
      value: (product) => (product.active ? "active" : "inactive"),
      defaultValues: ["active"],
    },
  },
];
```

| Field of `filter` | Values | Meaning |
|---|---|---|
| `type` | `"options"`, `"text"`. Required | A list of choices with a checkbox each, or a text field |
| `value` | A function. Required | For `"text"`: the text of a record that the filter looks in, with no difference for capital letters and accents. For `"options"`: the value of a record, or a list of values; with a list, one checked value is enough |
| `options` | A list of `{ value, label }`. Required for `"options"` | The choices, in the order they are shown |
| `defaultValues` | A list of values. Only for `"options"` | The choices that are checked until a person changes the filter, for example only the active records |

- With no choice checked, a list of choices filters nothing.
- The state of the grid has the filters: `state.filters` is an object with one entry for each column whose filter a person changed. The key is the `id` of the column. The value is the list of the checked values, or the text. A column that is not in the object has its default. An empty list means that a person unchecked the defaults. `defaultState.filters` has the same shape.
- "Clear filters" is shown while the search field has a text or `state.filters` has an entry. It empties the search field and puts every filter back to its default. The defaults of a column do not count as a change.
- The button of the header has the brand colors and `data-active` while its filter hides rows, and its name ends with the text of `labels.filterColumn(header, true)`.
- Keyboard: Enter or Space on the button opens the panel, and the focus goes to its first control. Tab and Shift+Tab stay inside the panel. Space checks a choice. Escape closes the panel and gives the focus back to the button; it does not reach a Modal or a Drawer under it. A press outside closes the panel.
- Screen reader: the button has `aria-haspopup="dialog"` and `aria-expanded`. The panel is a dialog named "Filter" and the header of the column. It does not block the page.
- The panel is rendered in `<body>` with [`useAnchoredPanel`](#useanchoredpanel), as the menu of ActionMenu is: the box of the table scrolls and would cut a panel inside it. Its choices are the library's `Checkbox` and its text field is `TextInput`.
- A grid with `groups` shows no filter.

#### The menu of the columns

`columnsMenu` adds the button "Columns" at the right of the toolbar. It opens a list with a checkbox for each column that is not `required`. A column with `defaultHidden` starts hidden.

```tsx
const columns: DataGridColumn<Product>[] = [
  { id: "name", header: "Product", required: true, cell: (product) => product.name },
  { id: "category", header: "Category", cell: (product) => product.category },
  { id: "supplier", header: "Supplier", defaultHidden: true, cell: (product) => product.supplier },
];

<DataGrid columnsMenu columns={columns} /* ... */ />
```

- The menu is the library's [`Popover`](#popover) with a `Checkbox` for each column. Keyboard: Enter or Space on the button opens it, Tab goes to the checkboxes, Space changes one, Escape closes it and gives the focus back to the button.
- The button "Back to default" is shown after a change. It goes back to the columns the screen starts with, and the focus goes to the first checkbox.
- A hidden column has no header, no cell and no footer cell. Its filter and its sort do not apply while it is hidden: a person could not see them or turn them off.
- With no column to choose (every column `required`), the button is not shown.
- Without `columnsMenu`, `defaultHidden` and `hiddenColumns` still hide columns; an app can then show its own control.

The grid does not save the choice. An app that wants to remember it gives `hiddenColumns` and saves what `onHiddenColumnsChange` gives. This example keeps it in the storage of the browser (`localStorage`). It is the file `apps/playground/app/data/grid-parts/SavedColumnsGrid.tsx` of this repository:

```tsx
"use client";

import { useMemo, useSyncExternalStore } from "react";
import { DataGrid } from "@toraline.tech/ui";

const CHANGE_EVENT = "my-app:hidden-columns-change";

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}

function readHiddenColumns(saved: string | null): string[] | undefined {
  if (saved === null) {
    return undefined;
  }
  try {
    const parsed: unknown = JSON.parse(saved);
    const isListOfTexts = Array.isArray(parsed) && parsed.every((item) => typeof item === "string");
    return isListOfTexts ? (parsed as string[]) : undefined;
  } catch {
    return undefined;
  }
}

export function useSavedHiddenColumns(storageKey: string, defaultHiddenColumns: readonly string[]) {
  // On the server and until the browser takes over the page: null, so the grid shows its default columns.
  const saved = useSyncExternalStore(
    subscribe,
    () => window.localStorage.getItem(storageKey),
    () => null,
  );
  const hiddenColumns = useMemo(() => readHiddenColumns(saved), [saved]);

  function saveHiddenColumns(nextHiddenColumns: string[]) {
    // Back to the default: nothing is kept, so a column added later follows its "defaultHidden".
    if (nextHiddenColumns.join("\n") === defaultHiddenColumns.join("\n")) {
      window.localStorage.removeItem(storageKey);
    } else {
      window.localStorage.setItem(storageKey, JSON.stringify(nextHiddenColumns));
    }
    window.dispatchEvent(new Event(CHANGE_EVENT));
  }

  return [hiddenColumns, saveHiddenColumns] as const;
}

const defaultHiddenColumns = columns.filter((column) => column.defaultHidden).map((column) => column.id);

export function ProductsGrid({ products }: { products: Product[] }) {
  const [hiddenColumns, saveHiddenColumns] = useSavedHiddenColumns("my-app:columns:products", defaultHiddenColumns);
  return (
    <DataGrid
      /* caption, columns, rows, getRowKey, getRowLabel */
      columnsMenu
      hiddenColumns={hiddenColumns}
      onHiddenColumnsChange={saveHiddenColumns}
    />
  );
}
```

#### Editing a cell in place

A column with `editor` and `editOnClick` is edited in the grid. The grid shows the field and the states; the app saves the value in `onSaveCell`.

```tsx
const columns: DataGridColumn<Product>[] = [
  {
    id: "name",
    header: "Product",
    cell: (product) => product.name,
    editor: { type: "text", value: (product) => product.name },
    editOnClick: canEdit,
  },
  {
    id: "price",
    header: "Price",
    align: "right",
    cell: (product) => formatMoney(product.price),
    // The value is the text a person typed. The app reads the number when it saves.
    editor: { type: "number", value: (product) => decimalToInput(product.price) },
    editOnClick: canEdit,
    canEdit: (product) => !product.archived,
  },
  {
    id: "status",
    header: "Status",
    cell: (product) => (product.active ? "Active" : "Inactive"),
    editor: {
      type: "select",
      value: (product) => (product.active ? "active" : "inactive"),
      options: [
        { value: "active", label: "Active" },
        { value: "inactive", label: "Inactive" },
      ],
    },
    editOnClick: canEdit,
  },
];

<DataGrid
  /* caption, columns, rows, getRowKey, getRowLabel */
  onSaveCell={async (product, columnId, value) => {
    // A promise that is rejected leaves the field open with the error text.
    await api.updateProduct(product.id, { [columnId]: value });
  }}
  getSaveErrorMessage={(error) => apiErrorText(error)}
/>
```

| `editor.type` | The field | The value given to `onSaveCell` |
|---|---|---|
| `"text"` | [`TextInput`](#textinput), size `sm` | The text |
| `"number"` | [`DecimalInput`](#decimalinput), size `sm`, aligned to the right | The text a person typed, with a comma or a point. The app reads the number, for example with `parseDecimalInput` |
| `"select"` | [`Select`](#select), size `sm`, with the choices of `options` | The `value` of the choice |
| `"checkbox"` | [`CheckboxControl`](#checkbox-and-checkboxcontrol) | `true` or `false` |

- At rest the cell is a button with the content of the cell. The pointer over it, or the keyboard focus, shows a quiet background and a pencil. A press, Enter or Space shows the field, with the focus.
- A text and a number are saved with Enter, and when the focus leaves the field. A select is saved when a choice is made. A checkbox is always shown and is saved when it is changed.
- Escape gives up the change and gives the focus back to the cell. It does not reach a Modal or a Drawer under the grid.
- A value that did not change is not saved.
- A field whose value differs from the saved one has an orange border and a quiet orange background, and `data-changed="true"`.
- Pending: while the promise of `onSaveCell` is not settled, the field is disabled, the cell has `aria-busy="true"`, and the text of `labels.saving` is shown under the field as a status.
- Saved: the field closes. After Enter, the focus goes back to the button of the cell. The app gives the new records in `rows`, so the cell shows the new value.
- Error: when the promise is rejected, the field stays open with the value a person typed. The error text is under it, as an alert, and is the description of the field (`aria-describedby`, with `aria-invalid="true"`). After Enter, the field has the focus again. The text is what `getSaveErrorMessage(error)` returns; without that prop it is the message of the `Error`, or `labels.saveFailed`.
- Screen reader: the button of a cell is named "Edit", the column, the record and the content of the cell (`labels.editCell`, `labels.cellLabel`). The field is named by the column and the record.
- `editOnClick` is a true or false value, so an app gives the permission of the person there (`editOnClick: canEdit`). `canEdit(row)` refuses single records.
- A select whose record has a value that is not one of the choices shows the text of `labels.selectPlaceholder`, so the first choice does not look like the value.
- Not built: a field with several choices (Intraweb's `multiselect`, which no screen of Intraweb uses).

#### The mode that edits the table

`onSaveRow` adds the button "Edit table" at the right of the toolbar. A press turns every cell of a column with `editor` into a field. A person changes the cells of as many rows as they want, and one button saves each changed row as one.

```tsx
const columns: DataGridColumn<Category>[] = [
  {
    id: "name",
    header: "Category",
    cell: (category) => category.name,
    editor: { type: "text", value: (category) => category.name },
  },
  {
    id: "isActive",
    header: "Active",
    cell: (category) => (category.isActive ? "Yes" : "No"),
    editor: { type: "checkbox", value: (category) => category.isActive },
  },
];

<DataGrid
  /* caption, columns, rows, getRowKey, getRowLabel */
  onSaveRow={async (category, changes) => {
    // "changes" has only the cells a person changed, by the id of the column: { name: "Drinks" }.
    // A promise that is rejected keeps the row changed, with the error text under it.
    await api.updateCategory(category.id, changes);
  }}
  getSaveErrorMessage={(error) => apiErrorText(error)}
/>
```

- The button "Edit table" is shown when the grid has `onSaveRow` and a column has `editor`. It is disabled while `rows` is empty. It is not shown above [another view](#another-view-in-the-place-of-the-table).
- In the mode, the toolbar shows a status ("No changes", "2 rows changed"), the button "Cancel" and the button "Save changes (2)", which is disabled while no row is changed. The menu of the columns is hidden.
- The fields are the ones of [a cell edited in place](#editing-a-cell-in-place), all shown at once. `editOnClick` is not needed. `canEdit(row)` refuses single records.
- A changed field has the orange border and `data-changed="true"`. A row with a changed cell has a quiet orange background and `data-changed="true"`. A value that is the saved one again is not a change.
- "Save changes" calls `onSaveRow(row, changes)` once for each changed row, one after the other. `changes` (type `DataGridRowChanges`) has only the changed cells of the row.
- Pending: while the app saves, the fields and the 2 buttons are disabled, the button says "Saving…", and the table has `aria-busy="true"`.
- Saved: when every row is saved, the mode ends and the focus goes to the button "Edit table". The app gives the new records in `rows`.
- Error: a row whose promise is rejected stays changed, with its values. The error text is in a row of its own under it, as an alert: the label of the record and the text of `getSaveErrorMessage(error)` (without that prop: the message of the `Error`, or `labels.saveFailed`). The rows that were saved are no longer changed. The button counts the rows that are left and has the focus.
- "Cancel" gives up every change and ends the mode. The focus goes to the button "Edit table".
- In the mode a row has no buttons (`rowActions`), no checkbox (`selection`), no extra content (`renderExpanded`), no arrow (`subRows`) and no props of the app (`rowProps`, for example a drag). The buttons of a group are hidden. The search, the filters, the sort and the pages still work, and the changes of a row that is not shown are kept.
- Keyboard: Enter or Space on "Edit table" starts the mode, and the focus goes to the first field. Tab goes from field to field and then to the buttons. Enter in a field does nothing: only the button saves.
- An app can have both: a column with `editOnClick` is edited by a press outside the mode, and is a field in the mode.

#### Rows inside a row

`subRows` gives each row an arrow before its first cell. A press shows the items of the record in a small table, in a row of its own right under the row.

```tsx
<DataGrid
  caption="Groups of complements"
  columns={groupColumns}
  rows={groups}
  getRowKey={(group) => group.id}
  getRowLabel={(group) => group.name}
  subRows={{
    label: "options",
    getRows: (group) => group.options,
    columns: optionColumns,
    getRowKey: (option) => option.id,
    getRowLabel: (option) => option.name,
    onSaveCell: (group, option, columnId, value) => api.updateOption(group.id, option.id, { [columnId]: value }),
    rowActions: (group, option) => <IconButton icon={Trash2} size="sm" aria-label={`Remove ${option.name}`} />,
    footer: (group) => <AddOptionForm group={group} />,
    emptyMessage: "No option in this group.",
  }}
/>
```

| Field of `subRows` | Values | Meaning |
|---|---|---|
| `label` | Text. Required | The name of the items in the plural, for example `"options"`. It is in the name of the arrow and of the inner table |
| `getRows` | A function. Required | The items of a record |
| `columns` | A list of columns. Required | The columns of the inner table. Of a column, `id`, `header`, `cell`, `align`, `editor`, `editOnClick` and `canEdit` are used |
| `getRowKey` | A function. Required | A value no other item of the record has |
| `getRowLabel` | A function. Required | The name of the item for a screen reader |
| `onSaveCell` | A function `(row, subRow, columnId, value) => Promise` | Saves one cell of an item. It works as [the editing of a cell](#editing-a-cell-in-place), with the same states and the same error text |
| `rowActions` | A function `(row, subRow) => elements` | The buttons of the last column of an item |
| `footer` | A function `(row) => elements` | Content under the items, for example a field that adds an item |
| `emptyMessage` | Text or elements. Default `labels.noSubRows` | The message of a record with no item |

- The arrow is a button with `aria-expanded`, and `aria-controls` while the items are shown. Its name is `labels.showSubRows` or `labels.hideSubRows`, with the number of items. Enter and Space press it, and it keeps the focus.
- Several rows can be open at the same time. The grid keeps which rows are open.
- The inner table is named by `labels.subRowsCaption`. When it is wider than its box it scrolls sideways, and the box can get the keyboard focus.
- On a screen less than 768 pixels wide each item is a block and each of its cells shows only its value, with no name of its column, as in Intraweb. The header of the inner table is then hidden from the eye; a screen reader still reads it. (Version 0.3.0 showed the name of the column before each value.)
- The items have no search, no sort, no filter and no menu of the columns.
- The generic type of the grid has a second part for the items: `DataGridProps<Row, SubRow>`. TypeScript reads it from `subRows`.

#### Another view in the place of the table

`renderView` shows what the app returns in the place of the table, for example a calendar or cards. It receives the rows after the search, the filters and the sort, for every page.

```tsx
const [view, setView] = useState<"list" | "calendar">("list");

<DataGrid
  /* caption, columns, rows, getRowKey, getRowLabel */
  search={{ placeholder: "Search the events" }}
  toolbar={<ViewSwitch value={view} onChange={setView} />}
  renderView={view === "calendar" ? (events) => <EventCalendar events={events} /> : undefined}
/>
```

- The app keeps which view is shown: it gives `renderView` for the other view, and `undefined` for the table. The grid keeps the search and the filters, so they stay when the view changes, and they apply to both.
- The search field, the `toolbar` and "Clear filters" stay above the view.
- A view has no header cells. So the filter of each column that is shown moves to the toolbar, as a button 32 pixels high with the filter icon and the name of the column. Its panel, its keyboard and its name are the ones of [the filter of a column](#the-filter-of-a-column).
- With a view there is no selection, no pages and no menu of the columns. `loading` and `emptyMessage` belong to the table: the view shows its own text for no rows.
- The view is inside an element with `data-slot="view"`.

#### Keeping the state in the address of the page

The grid does not read or write the address of the page, and the library does not import Next.js. The app does it with 2 props: `defaultState` is what the grid starts with, and `onStateChange` is called with the full state after each change. The adapter below keeps the search, the sort, the filters, the page and the page size in the query parameters of the address, with the navigation of Next.js. After a reload, or when a person opens a saved link, the grid is the same.

The example is the route `/data/address` of the playground of this repository (`apps/playground/app/data/address/`). The parameter names are the ones of the app Intraweb, so its saved addresses keep working:

| Parameter | Example | Meaning |
|---|---|---|
| `busca` | `busca=cake` | The text of the search field |
| `ordem` | `ordem=name`, `ordem=-name` | The `id` of the sorted column. `-` in front means descending |
| `f-<column id>` | `f-status=active,paused` | The checked choices of the filter of that column, with commas; or the text of a text filter |
| `f-<column id>` | `f-status=` | Empty: a person unchecked the default choices of the column |
| `pagina` | `pagina=3` | The page. Not written for the first page |
| `por-pagina` | `por-pagina=50` | The rows of a page. Not written for the page size of the screen |

A value that is the default is not written, so the address of a grid that nobody changed has no parameter.

File 1, `grid-address.ts`: the state as query parameters, and back. It knows no router, so it also works with another router.

```ts
const SEARCH = "busca";
const SORT = "ordem";
const FILTER_PREFIX = "f-";
const PAGE = "pagina";
const PAGE_SIZE = "por-pagina";

/** What reads one query parameter: URLSearchParams, and the result of useSearchParams of Next.js. */
type QueryReader = { get: (name: string) => string | null };

function readSort(text: string | null): DataGridSort {
  if (text === null || text === "") {
    return null;
  }
  return text.startsWith("-") ? { columnId: text.slice(1), descending: true } : { columnId: text, descending: false };
}

/** The filters of the address. Only a column that has a filter is read. */
function readFilters<Row>(query: QueryReader, columns: readonly DataGridColumn<Row>[]): DataGridFilters {
  const filters: DataGridFilters = {};
  for (const column of columns) {
    const text = query.get(`${FILTER_PREFIX}${column.id}`);
    if (column.filter === undefined || text === null) {
      continue;
    }
    if (column.filter.type === "options") {
      // An empty text is an empty list: every default choice unchecked.
      filters[column.id] = text === "" ? [] : text.split(",");
    } else if (text !== "") {
      filters[column.id] = text;
    }
  }
  return filters;
}

/**
 * The state that the grid starts with, read from the address: give it to
 * "defaultState". A page size that is not one of "pageSizes" is ignored.
 */
export function readGridState<Row>(
  query: QueryReader,
  columns: readonly DataGridColumn<Row>[],
  pageSizes: readonly number[],
): Partial<DataGridState> {
  const pageSize = Number(query.get(PAGE_SIZE));
  return {
    search: query.get(SEARCH) ?? "",
    sort: readSort(query.get(SORT)),
    filters: readFilters(query, columns),
    page: Math.max(1, Math.floor(Number(query.get(PAGE))) || 1),
    ...(pageSizes.includes(pageSize) ? { pageSize } : {}),
  };
}

/**
 * The query parameters of a state of the grid: what "onStateChange" writes in
 * the address. null means "take this parameter out of the address". A value
 * that is the default (no search, no sort, the first page, the page size of
 * the screen, the default of a filter) is taken out, so the address stays short.
 */
export function gridStateToQuery<Row>(
  state: DataGridState,
  columns: readonly DataGridColumn<Row>[],
  defaultPageSize: number,
): Record<string, string | null> {
  const sortPrefix = state.sort?.descending ? "-" : "";
  const query: Record<string, string | null> = {
    [SEARCH]: state.search === "" ? null : state.search,
    [SORT]: state.sort === null ? null : `${sortPrefix}${state.sort.columnId}`,
    [PAGE]: state.page > 1 ? String(state.page) : null,
    [PAGE_SIZE]: state.pageSize === defaultPageSize ? null : String(state.pageSize),
  };
  for (const column of columns) {
    if (column.filter === undefined) {
      continue;
    }
    const value = state.filters[column.id];
    const text = typeof value === "string" ? value : value?.join(",");
    query[`${FILTER_PREFIX}${column.id}`] = text ?? null;
  }
  return query;
}
```

The file starts with `import type { DataGridColumn, DataGridFilters, DataGridSort, DataGridState } from "@toraline.tech/ui";`.

File 2, `use-grid-address.ts`: the navigation of Next.js.

```ts
"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { dataGridPageSizes } from "@toraline.tech/ui";
import type { DataGridColumn, DataGridState } from "@toraline.tech/ui";
import { gridStateToQuery, readGridState } from "./grid-address";

/** URLSearchParams writes "," ":" "(" ")" and "!" as codes. They are allowed as they are, and the address is easier to read. */
const READABLE: Record<string, string> = { "%2C": ",", "%3A": ":", "%28": "(", "%29": ")", "%21": "!" };

function readableQuery(params: URLSearchParams): string {
  return params.toString().replace(/%2C|%3A|%28|%29|%21/g, (code) => READABLE[code] ?? code);
}

/**
 * Keeps the search, the sort, the filters and the page of a DataGrid in the
 * address of the page, with the navigation of Next.js. It is the adapter
 * between the grid and the router: the library does not import Next.js.
 *
 * - The address is read once, when the grid is first shown: "defaultState".
 * - Each change of the grid replaces the address ("onStateChange"). It adds no
 *   step to the history of the browser, and it does not scroll the page.
 * - The other query parameters of the page are kept.
 * - One grid for each page: the names have no prefix.
 *
 * The component that calls it must be inside <Suspense>, because it reads the
 * query parameters (a rule of useSearchParams in Next.js).
 */
export function useGridAddress<Row>(columns: readonly DataGridColumn<Row>[], defaultPageSize: number) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [defaultState] = useState(() => readGridState(searchParams, columns, dataGridPageSizes));

  function onStateChange(state: DataGridState) {
    const params = new URLSearchParams(searchParams.toString());
    for (const [name, value] of Object.entries(gridStateToQuery(state, columns, defaultPageSize))) {
      if (value === null) {
        params.delete(name);
      } else {
        params.set(name, value);
      }
    }
    const query = readableQuery(params);
    router.replace(query === "" ? pathname : `${pathname}?${query}`, { scroll: false });
  }

  return { defaultState, onStateChange };
}
```

The screen:

```tsx
"use client";

const PAGE_SIZE = 25;

export function ProductsGrid({ products }: { products: Product[] }) {
  const { defaultState, onStateChange } = useGridAddress(columns, PAGE_SIZE);
  return (
    <DataGrid
      /* caption, columns, rows, getRowKey, getRowLabel */
      search={{ placeholder: "Search the products" }}
      pageSize={PAGE_SIZE}
      defaultState={defaultState}
      onStateChange={onStateChange}
    />
  );
}
```

```tsx
// The page, a Server Component. useSearchParams needs <Suspense> around the component that calls it.
<Suspense fallback={<p>Loading…</p>}>
  <ProductsGrid products={products} />
</Suspense>
```

- The address is read once, when the grid is first shown. After that the grid keeps its own state and answers at once; the address follows it.
- Each change replaces the address (`router.replace`), so the "back" button of the browser leaves the page in one step.
- The other query parameters of the page are kept, for example the one that opens a side panel.
- One grid for each page: the names have no prefix.
- The hidden columns are not in the address. They are a choice of the person, not of the link: see [The menu of the columns](#the-menu-of-the-columns).

### `ListItem`

One row of a list of records: an icon, a title and a second line, and a value and a status on the right.

```tsx
import { CalendarDays } from "lucide-react";
import Link from "next/link";
import { ListItem } from "@toraline.tech/ui";

<ul>
  {requests.map((request) => (
    <li key={request.id}>
      <ListItem
        title={request.title}
        meta={request.date}
        value={request.hours}
        icon={CalendarDays}
        href={`/requests/${request.id}`}
        linkComponent={Link}
        selected={request.id === openRequestId}
      />
    </li>
  ))}
</ul>
```

| Prop | Values | Meaning |
|---|---|---|
| `title` | Text or elements. Required | The main text. One line: a long text ends with "…" |
| `meta` | Text or elements | The second line, for example a date. One line: a long text ends with "…" |
| `value` | Text or elements | The value on the right, for example `"8 h"`. Its digits all have the same width |
| `status` | Elements | Shown under the value, usually a badge with the status of the record |
| `icon` | An icon component | An icon shown before the text, in a box of 40 pixels. See [Icons](#icons). It is decoration: a screen reader skips it |
| `selected` | `true`, `false` (default) | The item that is open, for example in a panel next to the list. It gets `aria-current="true"`, the background `bg-selected` and a short line in the brand color on its left |
| `href` | An address | With it, the item is a link |
| `onClick` | A function | Called on a press. With it and no `href`, the item is a `<button>` |
| `linkComponent` | A component. Default `"a"` | The component that renders the link. A Next.js app gives the `Link` of `next/link` |
| `chevron` | `true` (default), `false` | The arrow on the right of a link or a button, which says that the item opens another page. `false` hides it, for example on a button that does something in place. An item that cannot be pressed never has it |
| `trailing` | Elements | What the row shows at its right end, after the value and the chevron: an action, for example a "more" [`IconButton`](#iconbutton) that opens an ActionMenu, or an icon. A row can have the chevron, `trailing`, or both. On a link or a button, `trailing` sits next to it, not inside it, so it can be a button: a press on it does not follow the link |
| `disabled` | `true`, `false` (default) | `true`: a `<button>` that cannot be pressed, for an action that is not available now. It can get the focus, has `aria-disabled="true"`, half of its opacity and no chevron; `href` and `onClick` are ignored. Put the reason in `meta`, so it is shown and read |
| `size` | `"md"` (default), `"sm"` | The height. `md`: at least 64 pixels, the row of a list of records. `sm`: at least 48 pixels, with a box of 32 pixels for the icon, the row of a menu or a settings page |

- The parts and the classes are the ones of the ListItem of the app Intraweb (`components/ui/list-item.tsx`). The item is at least 64 pixels high, or 48 pixels with `size="sm"`.
- With no `href` and no `onClick` the item is a `<div>` that cannot be pressed: it has no arrow on the right and no background under the pointer.
- Main native element: the `<a>`, the `<button>` or the `<div>`. `className`, every other prop and `ref` go to it. The HTML attribute `title` is not accepted: `title` is the main text.
- With `trailing` on a link or a button, the row is a `<div>` (`data-slot="row"`) with two parts side by side: the link or the button, with the icon, the text, the value and the chevron, and then `trailing`. `className` goes to that `<div>`; every other prop and `ref` go to the link or the button.
- The component renders no `<li>`: put each item inside an `<li>` of a list.
- Keyboard: Tab moves the focus to a link or a button; Enter follows the link; Enter and Space press the button. The focus ring is drawn inside the item.
- Screen reader: it reads the title, the second line, the value and the status as the name of the link or the button. The selected item has `aria-current="true"`.
- The inner parts have `data-slot`: `icon`, `text`, `title`, `meta`, `end`, `value`, `chevron`, `trailing`, and `row` for the outer `<div>` of a link or a button with `trailing`, whose link or button then has `main`. The outer `<div>` takes the background of the row on hover and when selected, so the strip of `trailing` matches.
- The list `listItemSizes` and the types `ListItemProps` and `ListItemSize` are exported.
- It has no `"use client"`: it also renders in a Server Component. An item with `onClick` needs a Client Component around it, because a function cannot go from a Server Component to the browser.

### `DocumentRow`

One document: what it is, where it is, who acts next, and what went wrong. It is a row of a list, or a card, and it can take the file of the document.

```tsx
import { IdCard } from "lucide-react";
import Link from "next/link";
import { DocumentRow, StateMessage, StatusBadge } from "@toraline.tech/ui";

<ul>
  <li>
    <DocumentRow
      icon={IdCard}
      title="Photo ID"
      meta="Proves who you are"
      fileName="passport.pdf"
      fileHref="/api/documents/photo-id/file"
      status={<StatusBadge label="Needs fix" variant="error" dot />}
      nextStep="Your turn: send a new one"
      href="/documents/photo-id"
      linkComponent={Link}
      issue={
        <StateMessage
          kind="error"
          announce={false}
          title="Your ID has expired"
          fix="Upload a current passport or driver's license."
        >
          It expired on March 12, 2026.
        </StateMessage>
      }
    />
  </li>
</ul>
```

A card that takes a file. The app keeps the file and gives its name back, or nothing shows after the choice:

```tsx
"use client";
import { useState } from "react";
import { IdCard } from "lucide-react";
import { DocumentRow, StatusBadge } from "@toraline.tech/ui";

export function PhotoId() {
  const [file, setFile] = useState<File>();
  return (
    <ul className="grid gap-4 sm:grid-cols-3">
      <li>
        <DocumentRow
          orientation="vertical"
          icon={IdCard}
          title="Photo ID"
          status={file ? <StatusBadge label="Uploaded" variant="info" dot /> : <StatusBadge label="Needed" dot />}
          accept=".pdf,image/*"
          fileName={file?.name}
          onFileSelect={setFile}
          onFileRemove={() => setFile(undefined)}
        />
      </li>
    </ul>
  );
}
```

| Prop | Values | Meaning |
|---|---|---|
| `title` | Text or elements. Required | The name of the document. A long one goes to the next line |
| `meta` | Text or elements | A second line, for example why the document is needed |
| `orientation` | `"horizontal"` (default), `"vertical"` | `"horizontal"`: a row of a list. `"vertical"`: a card with its own border, as high as the highest one next to it |
| `fileName` | Text | The name of the file the person sent. When missing, there is no file yet |
| `fileHref` | An address | With it and `fileName`, the name of the file is a link that downloads it |
| `downloadLabel` | Text. When missing: `"Download"` | The word a screen reader says before the name of the file in that link |
| `onFileSelect` | `(file: File) => void` | With it, the row takes a file: a button opens the file selector, and a file can be dropped anywhere on the row. The app checks the file and sends it |
| `onFileRemove` | `() => void` | With it, the file has a button with a cross. The app takes `fileName` away, and the button that chooses a file is back. When missing, the file cannot be removed, and with `onFileSelect` a new one replaces it |
| `accept` | Text, for example `".pdf,image/*"` | The types the file selector shows. It is not a check: a dropped file can have another type |
| `loading` | `true`, `false` (default) | `true` while the file is sent. No file can be chosen, dropped or removed |
| `progress` | 0 to 100 | How much was sent. When missing while `loading`: a turning circle |
| `labels` | `{ upload, replace, drop, uploading, remove }` | The texts of the part that takes a file. Each missing one has its English text |
| `status` | Elements. Required | The state of the document, usually a [`StatusBadge`](#statusbadge). It is beside the title. The app has the statuses and their colors |
| `nextStep` | Text or elements | Who acts next, and by when |
| `action` | Elements | Another action, usually a `Button` of the size `sm`. To take a file, use `onFileSelect` |
| `issue` | Elements | What went wrong, usually a [`StateMessage`](#statemessage) with a `title` and a `fix`. It has the whole width: under the row, or in the card before the file |
| `icon` | An icon component | An icon before the text, in a box. In a row the box is as high as the texts; in a card and on a phone it has 40 pixels, and the texts start under it. See [Icons](#icons). It is decoration |
| `href` | An address | With it, the title is a link |
| `onOpen` | `() => void` | With it and no `href`, the title is a button |
| `linkComponent` | A component. When missing: `"a"` | The component that renders the link. A Next.js app gives the `Link` of `next/link` |

- Only the title opens the document. The rest of the row is not pressed, because it can have buttons.
- The link of the file is a plain `<a download>`. A browser can open a file of another site and not save it: that server has to answer with `Content-Disposition: attachment`.
- From the breakpoint `sm` on, the file and the action of a row are at the right. On a phone they are under the text.
- The app decides if a file can be removed. For example, give `onFileRemove` only until the documents are submitted.
- Give `announce={false}` to the message of `issue` when it is there as the page opens, so a list with several problems does not interrupt a screen reader.
- Put each one inside an `<li>`: rows in a list, usually in a [`Card`](#card), and cards in a list that is a grid. For a record with short texts, see [`ListItem`](#listitem). For a file in a form, with a label and a hint, see [`FileUpload`](#fileupload).
- Keyboard: Tab moves the focus to the title when it opens the document, then to the file, to the button that removes or chooses it, to the action and to the controls of the issue. In a card, the issue comes before the file. Enter and Space open the file selector. After a file is chosen or removed, the focus goes to the button that takes the place of the pressed one.
- Screen reader: the names of the two buttons have the document and the file, for example "Upload Photo ID" and "Remove passport.pdf".
- Main native element: the outermost `<div>`. `className`, every other prop and `ref` go to it. The inner parts have `data-slot`: `row`, `main`, `icon`, `heading`, `title`, `details`, `meta`, `next-step`, `end`, `file-area`, `file`, `upload`, `drop`, `uploading`, `issue`.
- The list `documentRowOrientations` and the types `DocumentRowProps`, `DocumentRowOrientation` and `DocumentRowLabels` are exported. It has no `"use client"`; an app that gives `onFileSelect` renders it in a Client Component.

### `DetailPanel`

The detail of the selected record, shown next to a list. It does not cover the page and does not keep the focus inside: the list can still be used.

```tsx
import { Button, DetailPanel } from "@toraline.tech/ui";

<DetailPanel
  title="Vacation of Marina Lopes"
  status={<StatusBadge status="open" />}
  onClose={closePanel}
  fields={[
    { label: "Period", value: "01/11/2026 to 10/11/2026" },
    { label: "Hours", value: "80 h" },
  ]}
  footer={<Button onClick={approve}>Approve</Button>}
/>
```

| Prop | Values | Meaning |
|---|---|---|
| `title` | Text or elements. Required | The title, an `<h2>`. It is the name of the panel for a screen reader |
| `status` | Elements | Shown under the title, usually a badge with the status of the record |
| `onClose` | A function | Called on a press of the close button. Without it, the panel has no close button |
| `closeLabel` | Text. Default `"Close"` | The name of the close button for a screen reader |
| `fields` | A list of `{ label, value }` | The fields of the record, shown as a list of names and values. `label` is a text no other field of the panel has; `value` is text or elements |
| `footer` | Elements | The actions of the record, shown at the bottom, on the right |
| `children` | Elements | More content, shown after the fields |

- The parts and the classes are the ones of the DetailPanel of the app Intraweb (`components/ui/detail-panel.tsx`). The look was compared with Intraweb's in both themes.
- Width: as wide as its container, and 360 pixels from a screen 1280 pixels wide (`xl:w-90 xl:shrink-0`), so it sits next to a list in a row. Give `className` to change it.
- Main native element: the `<aside>`. `className`, every other prop and `ref` go to it. The HTML attribute `title` is not accepted: `title` is the title of the panel.
- Screen reader: the panel is a complementary region with the name of its title. The fields are a description list (`<dl>`).
- Keyboard: Tab moves the focus to the close button and to the buttons of the footer. The content scrolls when the app limits the height of the panel (`className="max-h-96"`); while it scrolls, it can get the keyboard focus, so the arrow keys scroll it.
- While the record loads, the app gives its own text as `children` and `aria-busy="true"`.
- The inner parts have `data-slot`: `header`, `title`, `body`, `fields`, `footer`.
- The types `DetailPanelProps` and `DetailField` are exported.
- It has no `"use client"`: it also renders in a Server Component. A panel with `onClose` needs a Client Component around it, because a function cannot go from a Server Component to the browser.

## The components moved from the apps (OPS-7)

Step 1 of the milestone Desktop UI: the components that the apps of Toraline built on top of the library (Intraweb, the portfolio monorepo and the boilerplate) moved into it, with the look and the behaviour they had in the app. What changed in each one is in `docs/decisions.md`, one entry per ticket.

### `FilterBuilder`

A button "Filters" with a panel to build a filter from conditions on the fields of a list: each condition has a field, an operator and a value. The conditions are joined with AND or OR, can be negated with NOT, and can be put in groups. The app keeps the filter, which is plain data, and filters its records with `applyFilter`.

```tsx
import { useState } from "react";
import { FilterBuilder, applyFilter, emptyFilter } from "@toraline.tech/ui";
import type { FilterField } from "@toraline.tech/ui";

type Product = { name: string; price: number | null; active: boolean };

const fields: FilterField<Product>[] = [
  { id: "name", label: "Name", type: "text", value: (product) => product.name },
  { id: "price", label: "Price", type: "number", value: (product) => product.price },
  { id: "active", label: "Active", type: "boolean", value: (product) => product.active },
];

function Products({ products }: { products: Product[] }) {
  const [filter, setFilter] = useState(emptyFilter());
  const rows = applyFilter(products, filter, fields);
  return (
    <>
      <FilterBuilder fields={fields} value={filter} onChange={setFilter} />
      <ul>{rows.map((product) => <li key={product.name}>{product.name}</li>)}</ul>
    </>
  );
}
```

| Prop | Values | Meaning |
|---|---|---|
| `fields` | A list of `FilterField<T>` | The fields a person can filter by: `id` (short, stable, safe in an address), `label`, `type` (`"text"`, `"number"`, `"enum"`, `"boolean"`, `"list"`), `options` (the choices of an `"enum"`, required for it) and `value(row)`, which reads the value of one record. A new condition starts on the first field. With no field, the buttons that add are disabled |
| `value` | A `FilterGroup` | The filter. Start with `emptyFilter()` |
| `onChange` | A function `(next) => void` | Receives the new filter after each change. The filter given in `value` is not changed |
| `maxDepth` | A number. Default `2` | How many levels of group inside a group a person can add. `0`: only conditions |
| `labels` | An object | The texts of the panel. Each one that is missing has its English default. See below |
| `align` | `"right"` (default), `"left"` | Which edges of the button and the panel line up, as in `Popover` |
| `panelClassName` | Text | Classes for the panel, after the width of the library (704 pixels, never wider than the window less 32 pixels) |
| `disabled` | The HTML attribute | The button cannot be pressed |

- It is a [`Popover`](#popover): a secondary `Button` whose text counts the conditions (`"Filters"`, `"Filters (3)"`), and a panel under it. Enter, Space and a press open the panel; Escape and a press outside close it and give the focus to the button.
- The panel: the root group, and a line at the bottom with a hint (`labels.hint`) and the button "Clear filters", shown only while there is a condition. A group is a `role="group"` named "Filter" (the root) or "Group 2.1" (its place). A group has a checkbox NOT, a select "All the conditions (AND)" / "Any condition (OR)", its conditions and groups, and the buttons "Condition" and "Group". A group inside the filter has a quiet background (`bg-subtle`), a border, and the button "Remove the group". A new group starts with the other join of its parent and one condition.
- A condition has a checkbox NOT, a select of the field, a select of the operator, the control of the value, and a button with a cross that removes it. A change of the field starts the condition again on the new field, and keeps NOT.
- The operators of each kind of field, in `filterOperatorsByType`: text `contains`, `eq` ("is equal to"), `starts`, `empty`; number `eq` ("="), `gt`, `gte`, `lt`, `lte`, `empty`; enum `is`; boolean `is`; list `has` ("contains"), `empty`. The control of the value: a `TextInput` for a text and a list, a `DecimalInput` for a number (a comma or a point as the decimal mark), a `Select` with the `options` for an enum, a `Select` "Yes" / "No" for a boolean, and no control for `empty`.
- A condition whose field is not in `fields` (for example from an old link) shows a warning in `text-warning` with the button that removes it. `applyFilter` ignores it; `filterProblems(filter, fields)` lists such conditions as data (`{ kind: "unknown-field", field }` or `{ kind: "unknown-operator", field, op }`), for the app to write its message.
- `applyFilter(rows, filter, fields)` is the filter of the app Intraweb: a text is matched without accents and case; a number is read with `parseDecimalInput`; a list matches when one of its items is the value; a condition with no value yet, or a number that is not valid, lets every record pass; an empty group too. `matchesFilter`, `countConditions`, `newCondition`, `emptyFilter`, `nodeAt`, `updateNode`, `removeNode`, `appendNode`, `conditionField` and `operatorsOf` are exported for an app that edits or stores the filter itself.
- The texts (`labels`), with their defaults: `button(count)` (`"Filters"`, `"Filters (3)"`), `buttonName(count)` (`"Advanced filters"`, `"Advanced filters, 3 conditions"`), `filter` (`"Filter"`), `group(position)` (`"Group 2.1"`), `not` (`"NOT"`), `negateFilter` (`"Negate the whole filter"`), `negateGroup` (`"Negate the group"`), `negateCondition` (`"Negate the condition"`), `join` (`"Combine the conditions"`), `joinGroup` (`"Combine the conditions of the group"`), `joinAll` (`"All the conditions (AND)"`), `joinAny` (`"Any condition (OR)"`), `removeGroup` (`"Remove the group"`), `removeCondition` (`"Remove the condition"`), `noConditions` (`"No condition. Add one to filter the list."`), `addCondition` (`"Condition"`), `addGroup` (`"Group"`), `field` (`"Field"`), `operator` (`"Operator"`), `value` (`"Value"`), `valuePlaceholder` (`"Value"`), `numberPlaceholder` (`"0"`), `yes` (`"Yes"`), `no` (`"No"`), `unknownField(fieldId)` (`"Unknown field \"color\" (ignored)"`), `operators` (the text of each operator for each kind of field; an app that changes one gives the whole object), `hint` (`"The filter is in the address of the page: save the link to come back to it."`; `null` shows no line) and `clear` (`"Clear filters"`).
- Main native element: the `<button>` that opens the panel. Every other prop and `ref` go to it. `className` goes to the outermost element, which holds the button and the panel. The inner parts have `data-slot`: `trigger` and `panel` (from `Popover`), `content`, `group` (with `data-depth`), `group-header`, `not`, `join`, `remove-group`, `empty`, `condition`, `field`, `operator`, `value`, `remove-condition`, `unknown-field`, `add`, `add-condition`, `add-group`, `footer`, `hint`, `clear`.
- The types `FilterBuilderProps`, `FilterBuilderLabels`, `FilterField`, `FilterFieldType`, `FilterFieldValue`, `FilterOption`, `FilterOperator`, `FilterOperatorLabels`, `FilterCondition`, `FilterGroup`, `FilterNode`, `FilterPath` and `FilterProblem` are exported, and the lists `filterFieldTypes`, `filterOperators` and `filterOperatorsByType`. The component has `"use client"`; the lists, the types and the functions of the filter are in files without it.

### `MonthCalendar`

A month calendar: the grid of the weeks on a screen 768 pixels wide or more, and the list of the days that have an item on a narrower screen. The app holds the month shown.

```tsx
import Link from "next/link";
import { MonthCalendar } from "@toraline.tech/ui";
import type { CalendarItem } from "@toraline.tech/ui";

const items: CalendarItem[] = [
  { key: 1, title: "Halloween party", start: "2026-11-07", time: "18:00", href: "/events/1" },
  { key: 2, title: "Christmas fair", start: "2026-11-28", end: "2026-12-01" },
];

<MonthCalendar
  label="Events"
  items={items}
  month={month}
  onMonthChange={setMonth}
  today="2026-11-07"
  locale="pt-BR"
  linkComponent={Link}
  labels={{ today: "Hoje", previousMonth: "Mês anterior", nextMonth: "Próximo mês" }}
/>
```

| Prop | Values | Meaning |
|---|---|---|
| `label` | Text | The name of what is on the calendar, for a screen reader, for example `"Events"`. It names the component, the table and the list of the phone |
| `items` | A list of `CalendarItem` | What the calendar shows. `key` (the key of React), `title`, `start` (the first day, `"YYYY-MM-DD"`), `end` (the last day, included; empty: one day), `time` (shown before the title on the first day, for example `"18:00"`), `href` (with it, the item is a link), `details` (small elements under the title on the first day and in the list of the phone, for example a `StatusBadge`) |
| `month` | `"YYYY-MM"` | The month shown. The app holds it, for example in the address of the page |
| `onMonthChange` | A function | Called with the new month, `"YYYY-MM"`, when a person presses one of the 3 buttons |
| `today` | `"YYYY-MM-DD"` | Today: marked in the grid and in the list, and the month that the button "Today" asks for. The app gives it, so the server and the browser draw the same calendar |
| `locale` | A locale name, `"en-US"` when missing | The names of the months and of the days, and the first day of the week, for example `"pt-BR"` |
| `firstDayOfWeek` | `0` to `6` | The first column of the grid: `0` is Sunday, `1` is Monday. When missing, the locale decides: Sunday for `"en-US"` and `"pt-BR"`, Monday for `"de-DE"` |
| `labels` | An object, each key optional | The texts: `previousMonth` ("Previous month"), `today` ("Today"), `nextMonth` ("Next month"), `todayNote` ("today", after the date of today in the list of the phone), `continues` ("continues:", said by a screen reader before an item on a day that is not its first day), `empty` ("Nothing this month."), `byDay` (a function that names the list of the phone: `(label) => \`${label} by day\``) |
| `linkComponent` | A component, `"a"` when missing | Renders an item with `href`. It receives `href`, `className` and `children`. A Next.js app gives the `Link` of `next/link` |

- The grid is a `<table>` with a caption, shown from the breakpoint `md` of Tailwind CSS (a screen 768 pixels wide or more). The headers are the days of the week (the short name, with the long name in `abbr`). Each day is a `<time>` named with its full date. Today's cell has `aria-current="date"`, and its number is a filled circle in the main color. A day of the month before or after has the quiet background `bg-subtle`.
- An item of several days is drawn on each of its days. In the grid its corners are square where it continues on the day before or after, so it looks like one bar across the week. On the days after the first one a screen reader hears the text of `labels.continues` before the title.
- On a narrower screen the grid is hidden and an `<ol>` lists only the days that have an item, one card for each day, with the date as a heading of level 3. Today's card has `aria-current="date"` and the word of `labels.todayNote` after the date. With no item in the month the list is the text of `labels.empty`. This list is the one of the app Intraweb; it is redesigned later, in the milestone Mobile UI.
- The 3 buttons are an `IconButton` (the month before), a `Button` (today) and an `IconButton` (the month after), all `secondary` and `sm`. "Today" is disabled while the month of today is shown. The name of the month is a heading of level 2 with `aria-live="polite"`, so a screen reader says the new month after a press.
- The dates are texts (`"YYYY-MM-DD"`), counted in UTC, so a time zone never moves a day. The function `shiftMonth(month, delta)` is exported: `shiftMonth("2026-12", 1)` is `"2027-01"`.
- Known limits. The first day of the week comes from the week information of `Intl.Locale`, which a browser may not have (Firefox on 2026-12-01): that browser gets Sunday. An app that needs Monday in every browser gives `firstDayOfWeek={1}`. The names of the months and of the days come from the Intl data of the place where the component renders; when the server's data and the browser's data differ (for example `"Mo"` and `"Mo."` for German), React reports a hydration mismatch and keeps the browser's text.
- Main native element: the `<section>`, named with `label` and the month. `className`, every other prop and `ref` go to it. The inner parts have `data-slot`: `header`, `title`, `controls`, `grid`, `weekday`, `day`, `day-number`, `day-items`, `item`, `item-link`, `item-text`, `time`, `details`, `list`, `empty`, `list-day`, `list-day-title`, `list-day-items`.
- The types `MonthCalendarProps`, `CalendarItem`, `MonthCalendarLabels` and `DayOfWeek` are exported. It is a Client Component, because the buttons call `onMonthChange`; the app's file that gives the function is a Client Component too. `shiftMonth` and the types are in a file with no `"use client"`, so a Server Component can read them.

### `RecordDetail`

The full detail of a record, the same component in two modes: next to the table (`panel`, inside `ListWithDetail`) or on the record's own page (`page`). The header stays at the top while the content scrolls.

```tsx
import { ActionMenu, RecordDetail, StatusBadge } from "@toraline.tech/ui";
import Link from "next/link";

<RecordDetail
  mode="panel"
  title={product.name}
  status={<StatusBadge label="Active" variant="success" />}
  fullPageHref={`/products/${product.id}`}
  linkComponent={Link}
  onClose={closeDetail}
  actions={
    <ActionMenu trigger="button" aria-label={`Actions of ${product.name}`} items={actions}>
      Actions
    </ActionMenu>
  }
  labels={{ fullScreen: "Tela cheia", close: "Fechar" }}
>
  <ProductForm product={product} />
</RecordDetail>
```

| Prop | Values | Meaning |
|---|---|---|
| `mode` | `"panel"` or `"page"`. Default `"panel"` | `panel`: next to the table, without covering it. `page`: the record's own page, without the table. The list `recordDetailModes` is exported |
| `title` | Text or elements. Required | The title, an `<h2>`, usually the name of the record. It is the name of the detail for a screen reader |
| `status` | Elements | Shown next to the title, usually a `StatusBadge` |
| `actions` | Elements | Buttons at the right of the header, for example an `ActionMenu` with `trigger="button"` |
| `fullPageHref` | Text | The address of the record's own page. In the mode `panel` it is the link "Full screen"; in `page` it is not used |
| `linkComponent` | A component. Default `"a"` | Renders the link "Full screen". A Next.js app gives the `Link` of `next/link` |
| `onClose` | A function | Called on a press of the close button, in the mode `panel`. Without it, or in `page`, there is no close button |
| `labels` | `{ fullScreen, close }` | The texts. Defaults: `"Full screen"` and `"Close"`. A missing text keeps its default |
| `children` | Elements | The content. A form inside it puts its actions in the header with `RecordDetailActions` |

- The parts and the classes are the ones of the RecordDetail of the app Intraweb (`components/ui/record-detail.tsx`): a card (`bg-surface`, `shadow-card`, a corner of 12 pixels) with a header and the content under it.
- The header stays at the top while the content scrolls (`sticky`). On a screen less than 1024 pixels wide it stops 56 pixels under the top of the window, under the top bar of Intraweb, which also stays at the top; from 1024 pixels it stops at the top. An app with another top bar selects `[data-slot="header"]` in its CSS.
- In the mode `panel`, from a screen 1280 pixels wide (`xl`), the whole detail stays in place 20 pixels under the top of the window, is at most the height of the window minus 40 pixels, and its content scrolls.
- The title has the values of Intraweb's text style `heading-section` in the mode `panel` (18 pixels, weight 500) and of `heading-page` in the mode `page` (24 pixels, weight 600). A long title stays on one line and ends with "…".
- The order in the header: the title, the status, and on the right the actions of the form (`RecordDetailActions`), the link "Full screen" (a `ButtonLink`, `ghost`, `sm`, with an arrow icon), `actions`, and the close button (a `CloseButton`).
- Main native element: the `<section>`, named by its title (`aria-labelledby`). `className`, every other prop and `ref` go to it, and `data-mode` holds the mode. The HTML attribute `title` is not accepted: `title` is the title of the detail. The inner parts have `data-slot`: `header`, `title`, `actions`, `form-actions`, `full-page-link`, `body`.
- Keyboard: Tab goes to the actions of the form, the link "Full screen", `actions` and the close button, then into the content. Enter on the close button closes.
- While the record loads, the app gives its own text as `children` and `aria-busy="true"`.
- The types `RecordDetailProps`, `RecordDetailMode` and `RecordDetailLabels` are exported. The file has `"use client"`; a Server Component can still render it, and reads `recordDetailModes` from the package.

### `RecordDetailActions`

The actions of the main form of a record: the save button and the message "saved". Inside a `RecordDetail` they go to its header, which stays at the top; anywhere else (the dialog that creates a record) they are a row at the end of the form.

```tsx
import { useId } from "react";
import { Button, RecordDetailActions, useInRecordDetail } from "@toraline.tech/ui";

function ProductForm() {
  const formId = useId();
  const inDetail = useInRecordDetail();
  return (
    <form id={formId} onSubmit={save}>
      {/* The fields. */}
      <RecordDetailActions className="sm:col-span-2">
        {saved ? <p role="status">Product saved.</p> : null}
        {inDetail ? null : (
          <Button variant="ghost" onClick={cancel}>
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
```

| Prop | Values | Meaning |
|---|---|---|
| `children` | Elements | The save button, with `form={id}`, and the message "saved" |
| `className` | Classes | Used only outside a `RecordDetail`, for example to place the row in the grid of the form |

- In the header the button is outside the `<form>`, so it needs `form={id}` with the id of the form. A press still submits the form.
- `useInRecordDetail()` is `true` inside a `RecordDetail`. A form then shows only "Save", with no "Cancel": the close button and the link "Back to the table" do that. Outside, it shows "Cancel" too.
- On the server, and in the first render in the browser, the header is not on the page yet, so inside a `RecordDetail` the actions render nothing; they appear right after. Outside a `RecordDetail` they render on the server.
- Main native element: the `<div>` of the row, inside and outside (`data-slot="record-detail-actions"`). Every other prop and `ref` go to it.
- The type `RecordDetailActionsProps` is exported. The file has `"use client"`.

### `ListWithDetail`

A table with the detail of the open record next to it, without covering it.

```tsx
import { ListWithDetail, RecordDetail } from "@toraline.tech/ui";

<ListWithDetail
  detail={
    openProduct ? (
      <RecordDetail key={openProduct.id} mode="panel" title={openProduct.name} onClose={closeDetail}>
        <ProductForm product={openProduct} />
      </RecordDetail>
    ) : null
  }
>
  <DataGrid columns={columns} rows={products} getRowKey={(product) => product.id} />
</ListWithDetail>
```

| Prop | Values | Meaning |
|---|---|---|
| `detail` | Elements | The open detail, usually a `RecordDetail` with `mode="panel"`. Without it, the table takes the whole width |
| `children` | Elements | The table, usually a `DataGrid` |

- From a screen 1280 pixels wide (`xl`) the two share the width: the detail takes 52%, and at most 768 pixels. Below that the detail comes before the table.
- The link of the record's name in the table opens the detail: a plain press opens it next to the table, and Ctrl, Cmd, Shift or the middle button lets the browser follow the link (a new tab). The helper `isPlainClick(event)` tells the two apart: `onClick={(event) => { if (isPlainClick(event)) { event.preventDefault(); openDetail(product.id); } }}`.
- Main native element: the outer `<div>`. `className`, every other prop and `ref` go to it. The inner parts have `data-slot`: `list`, `detail`.
- The type `ListWithDetailProps` is exported. It has no `"use client"`.

### `BackToListLink`

The link "Back to the table" above a `RecordDetail` with `mode="page"`: it goes back to the table, usually with the record open next to it.

```tsx
import { BackToListLink } from "@toraline.tech/ui";
import Link from "next/link";

<BackToListLink
  href={`/products?product=${product.id}`}
  linkComponent={Link}
  labels={{ backToList: "Voltar para a tabela" }}
/>
```

| Prop | Values | Meaning |
|---|---|---|
| `href` | Text. Required | The address of the table, usually with the record open next to it |
| `linkComponent` | A component. Default `"a"` | Renders the link. A Next.js app gives the `Link` of `next/link` |
| `labels` | `{ backToList }` | The text. Default `"Back to the table"` |

- A small link in the quiet text color (`text-secondary`), darker under the pointer, with an arrow of 16 pixels before the text. It shows the focus ring of the library.
- Main native element: the link. `className`, every other prop and `ref` go to it. The arrow has `data-slot="icon"`.
- The types `BackToListLinkProps` and `BackToListLinkLabels` are exported. It has no `"use client"`.

### `ListSelect`

A select whose open list has the look of the library, not the look of the browser: a control that shows the chosen value with an arrow, and under it a list with a surface, a border and a shadow. One value, or several with `multiple`.

```tsx
import { ListSelect } from "@toraline.tech/ui";

<ListSelect
  label="Topic"
  options={[{ value: "", label: "All topics" }, { value: "ai", label: "AI" }]}
  value={topic}
  onChange={setTopic}
/>

<ListSelect
  multiple
  label="Topics"
  options={topics}
  value={chosenTopics}
  onChange={setChosenTopics}
  labels={{ placeholder: "All topics", count: (count) => `${count} topics`, clear: "Clear" }}
/>
```

| Prop | Values | Meaning |
|---|---|---|
| `label` | Text or elements | The visible name of the control, shown above it and linked to it |
| `options` | A list of `{ value, label }` | The choices, in the order they are shown. `value` is a text, `label` the text of the choice |
| `multiple` | `true` or missing | Several choices can be chosen. The list stays open while the person chooses |
| `value` | A text; with `multiple`, a list of texts | The value of the chosen choice, or the values of the chosen choices |
| `onChange` | A function | Called with the value that the person chose; with `multiple`, with the values of the chosen choices, in the order of `options` |
| `labels` | An object | The texts: `placeholder` (the control when nothing is chosen, `"Choose…"`), `count` (the control when more than 2 choices are chosen, `(count) => "3 chosen"`) and `clear` (the button that removes every choice, `"Clear"`). The ones that are missing are in English |

- The control shows the name of the chosen choice. With `multiple` it shows the names of 1 or 2 choices, and the text of `labels.count` for more. When no choice is chosen, it shows `labels.placeholder`. With `multiple` and at least one choice, a button with `labels.clear` is at the right of the label and removes every choice.
- The control has the box of the form controls of the library (`TextInput`, `Select`): 48 pixels high on a small screen and 40 pixels from the breakpoint `lg`. The open list has the look of a menu (`rounded-lg`, `border-subtle`, `bg-surface`, `shadow-lg`), is at least as wide as the control and at most 352 pixels wide, or the width of the window minus 32 pixels, is at most 256 pixels high and scrolls inside itself. It opens under the control, or above it when the window has no room under it (`data-side` is `"bottom"` or `"top"`). It sits above the page content (`z-20`) and does not push it down.
- Keyboard, with the focus on the control: Enter, Space, the Down arrow and the Up arrow open the list on the first chosen row; Home and End open it on the first and the last row. The arrows, Home and End move over the rows, and stop at both ends. Enter and Space choose the row: with one value the list closes, with `multiple` it stays open and the same key removes the choice again. Escape closes the list and the focus stays on the control. Tab closes the list and moves on, without choosing. A letter goes to the next row that starts with the typed letters, with no difference of capital letters or accents. A click outside closes the list.
- Screen reader: it follows the pattern "select-only combobox" of the WAI-ARIA Authoring Practices. The control has the role `combobox`, `aria-haspopup="listbox"`, `aria-expanded`, and keeps the focus the whole time. The list has the role `listbox` (`aria-multiselectable="true"` with `multiple`) and each row the role `option` with `aria-selected`. `aria-activedescendant` names the row that the keys are on; that row also has `data-active`.
- Main native element: the control, a `<div>` with the role `combobox`. Every other prop and `ref` go to it; `className` goes to the outermost element. The inner parts have `data-slot`: `list-select` (the outermost element), `label-row`, `label`, `clear`, `control`, `value`, `arrow`, `list`, `option`, `check`.
- The types `ListSelectProps`, `ListSelectSingleProps`, `ListSelectMultipleProps`, `ListSelectLabels` and `ListSelectOption` are exported.
- It is a Client Component, because it holds state. `onChange` is a function, so the file of the app that uses it is a Client Component too.

### `MultiSelectList`

A choice of several items of a long list, always open: a search field and a list of checkboxes.

```tsx
import { MultiSelectList } from "@toraline.tech/ui";

<p className="text-sm font-medium text-strong">Suppliers</p>
<MultiSelectList
  label="Suppliers of the ingredient"
  options={suppliers.map((supplier) => ({ value: supplier.id, label: supplier.name }))}
  selected={form.suppliers}
  onChange={(selected) => update("suppliers", selected)}
  labels={{ empty: "No supplier yet." }}
/>
```

| Prop | Values | Meaning |
|---|---|---|
| `label` | Text | The name of the group, for a screen reader. It is not shown: the app writes the visible title above the list |
| `options` | A list of `{ value, label }` | The items, in the order they are shown. `value` is a text or a number, `label` the text of the item |
| `selected` | A list of values | The values of the chosen items |
| `onChange` | A function | Called with the values of the chosen items, in the order they were chosen |
| `disabled` | The HTML attribute | The search field and every box are disabled |
| `labels` | An object | The texts: `search` (the name of the search field for a screen reader, `(label) => "Search in " + label`), `searchPlaceholder` (`"Search…"`), `selectedCount` (`(count) => "2 selected"`), `empty` (the message when `options` is empty, `"Nothing to choose."`) and `noResults` (the row when the search finds nothing, `"No result for the search."`). The ones that are missing are in English |

- The search keeps only the items whose text contains the typed text, with no difference of capital letters. It does not change the choice: an item chosen before stays chosen while it is hidden by the search. The search field does not count as a change for the question "discard the changes?" of `Modal` and `Drawer` (it has `data-overlay-ignore-dirty`).
- Next to the search field, the text of `labels.selectedCount` says how many items are chosen. With no item in `options`, the text of `labels.empty` is shown in the place of the list.
- The list is at most 224 pixels high and scrolls inside itself. Each row is a `CheckboxControl` inside a `<label>` with the text of the item: a press on the text changes the box, Space changes it, and a screen reader says the text and "checked" or "not checked". Tab goes to the search field, then to each box.
- Main native element: the `<fieldset>`. `className`, every other prop and `ref` go to it. `label` is its `<legend>`, which only a screen reader reads. The inner parts have `data-slot`: `search-row`, `search-icon`, `count`, `empty`, `list`, `option`, `no-results`.
- The values are texts by default. For a list of records with a numeric id, give the type: `MultiSelectList<number>`, or let TypeScript read it from `options`.
- The types `MultiSelectListProps`, `MultiSelectListLabels` and `ListSelectOption` are exported.
- It is a Client Component, because it holds the search text. `onChange` is a function, so the file of the app that uses it is a Client Component too.

### `MoveButtons`

Two buttons that move a row of a list or a table one position up or down. They are the keyboard way to reorder; a drag ([`DragHandle` and `useDragReorder`](#draghandle-and-usedragreorder)) is the pointer way.

```tsx
import { MoveButtons, moveKey } from "@toraline.tech/ui";

const ids = products.map((product) => product.id);

{products.map((product, index) => (
  <li key={product.id}>
    {product.name}
    <MoveButtons
      label={product.name}
      previous={ids[index - 1]}
      next={ids[index + 1]}
      disabled={isSaving}
      onMove={(target) => reorder(moveKey(ids, product.id, target))}
    />
  </li>
))}
```

| Prop | Values | Meaning |
|---|---|---|
| `label` | Text | The name of the row for a screen reader, for example the name of the product. The name of the up button is `Move <label> up` |
| `previous` | A key (text or number) | The key of the row above. When missing, the row is the first one and the up button is disabled |
| `next` | A key | The key of the row below. When missing, the row is the last one and the down button is disabled |
| `disabled` | `true`, `false` | Both buttons disabled, for example while the app saves the order. When missing: `false` |
| `onMove` | Function | Called with the key of the row that the moved row takes the place of: `previous` for the up button, `next` for the down button. `moveKey(keys, from, to)` gives the keys in the new order |
| `labels` | Object | The texts, each one with an English default: `moveUp(label)`, `moveDown(label)` (the names of the buttons), `moveUpTitle`, `moveDownTitle` (their tooltips), `movedUp(label)`, `movedDown(label)` (what a screen reader hears after a press) |

- Each button is an [`IconButton`](#iconbutton) of the size `sm` (32 pixels) with an arrow, as in Intraweb.
- After a press, a live region (a hidden element whose text a screen reader reads when it changes) says `labels.movedUp(label)` or `labels.movedDown(label)`, for example `Carrot cake moved up`. The text is set on the press, before the app saves the order.
- When the pressed button becomes disabled after the move (the row reached the top or the bottom, or the app disabled the buttons while it saves), the focus would be lost to the page. The component gives it back: to the pressed button when it is enabled again, else to the other button. The focus is not taken from an element the person moved it to.
- Main native element: the wrapper `<span>` around the two buttons (`inline-flex`, 4 pixels between the buttons). `className`, every other prop and `ref` go to it. The inner parts have `data-slot`: `move-up`, `move-down`, `status` (the live region).
- The types `MoveButtonsProps`, `MoveButtonsLabels` and `MoveButtonsKey` are exported. It has `"use client"`: the live region and the focus are state.

### `DragHandle` and `useDragReorder`

Reorder the rows of a list or a table by a drag, with the native drag and drop of the browser. The hook `useDragReorder` gives the props of the handle and of each row; `DragHandle` is the six dots at the start of a row that start the drag. The drag is the pointer way to reorder; the keyboard way is [`MoveButtons`](#movebuttons), so a list has both.

```tsx
import { DragHandle, MoveButtons, dragRowClass, moveKey, useDragReorder } from "@toraline.tech/ui";

const ids = products.map((product) => product.id);
const drag = useDragReorder<number>((list, keys) => reorder(keys));

<ol aria-label="Products">
  {products.map((product, index) => (
    <li key={product.id} {...drag.rowProps("products", product.id, ids)} className={`flex gap-2 ${dragRowClass}`}>
      <DragHandle label={product.name} {...drag.handleProps("products", product.id)} />
      {product.name}
      <MoveButtons
        label={product.name}
        previous={ids[index - 1]}
        next={ids[index + 1]}
        onMove={(target) => reorder(moveKey(ids, product.id, target))}
      />
    </li>
  ))}
</ol>
```

`useDragReorder(onReorder)` returns an object with two functions:

| Function | Meaning |
|---|---|
| `handleProps(list, key)` | The props of the handle of the row `key` of the list `list`: `draggable`, `onDragStart`, `onDragEnd`. Spread them on a `DragHandle` |
| `rowProps(list, key, keys)` | The props of the row: `onDragOver`, `onDrop`, and the marks `data-dragging="true"` on the dragged row and `data-drag-over="true"` on the row where it will drop. `keys` are the keys of the list in their order on the screen |

`onReorder(list, keys)` is called after a drop that changes the order, with the id of the list and its keys in the new order. Each list has an id (`list`), and a row drops only in its own list: the products of one category cannot drop in another.

The props of `DragHandle`:

| Prop | Values | Meaning |
|---|---|---|
| `label` | Text | The name of the row for the tooltip, for example the name of the product. The tooltip is `Drag <label>` |
| `disabled` | `true`, `false` | The row cannot be dragged: `draggable`, `onDragStart` and `onDragEnd` are left out, and the handle has `data-disabled="true"`. When missing: `false` |
| `labels` | Object | The texts: `drag(label)`, the tooltip, with an English default |

- The handle is hidden from a screen reader (`aria-hidden="true"`) and cannot get the focus: a screen reader uses the buttons. It is 20 pixels wide; the pointer over it is a hand (`cursor-grab`), a closed hand while the row is dragged. Disabled, it has the muted color and half of its opacity.
- The class `dragRowClass` draws the marks of the hook. An app puts it on each row, next to the `rowProps`: the row where the dragged row will drop has the selected background (`bg-selected`) and an outline of 2 pixels inside its edge in the focus color; the dragged row has 75% of its opacity. A [`DataGrid`](#datagrid) takes the hook's `rowProps` and this class in its prop `rowProps`, and the handle and the buttons in `rowActions`.
- The image under the pointer during the drag is the whole row (`<tr>` or `<li>`), not only the handle.
- Two functions help the app: `moveKey(keys, from, to)` takes the key `from` to the position of `to` (before it when it goes up, after it when it goes down; it returns the same array when nothing moves). `applyOrder(items, getKey, keys)` puts the items of `keys` in that order in the positions they already have, and leaves the other items where they are: what a filtered list on the screen needs.
- Main native element of `DragHandle`: the `<span>`. `className`, every other prop and `ref` go to it. The prop `label` is the text of the tooltip; the HTML attribute `title` is not a prop. The icon has `data-slot="icon"`.
- The types `DragHandleProps`, `DragHandleLabels`, `DragReorder`, `DragHandleDragProps`, `DragRowProps` and `DragReorderKey` are exported. `DragHandle`, `moveKey`, `applyOrder` and `dragRowClass` have no `"use client"`; the hook has it.

### `Markdown`

Text written in Markdown, rendered: headings, paragraphs, lists, links, bold and italic text, and tables.

```tsx
import { Markdown } from "@toraline.tech/ui";

<Markdown content={note.body} />
```

| Prop | Values | Meaning |
|---|---|---|
| `content` | Text | The text in Markdown. HTML inside it is shown as text, not interpreted |
| `className` | Classes | Added after the library's classes. `text-base` replaces the small text |

- It renders nothing when the text is empty or has only spaces and line breaks.
- The text is `text-sm` with the line height `leading-relaxed`, in the color `text-body`, with 12 pixels between the blocks, as in Intraweb. The GitHub flavour of Markdown is on: tables, task lists, strikethrough, and a bare address is a link.
- A heading of the text is two levels lower than its mark, so that a heading written by a person never competes with the title of the page: `# Title` is an `<h3>` with the values of the text style `heading-card`, `## Title` an `<h4>` with the values of `label`, and `### Title` an `<h5>` in the medium weight. A link is `text-brand`, underlined, and opens in a new tab. A table is as wide as the box, and a wider one scrolls sideways.
- Safe by default: HTML inside the text is escaped and shown as text, and a link with an unsafe address (`javascript:`) has no address.
- It uses the packages `react-markdown` 10.1.0 and `remark-gfm` 4.0.1 (both MIT), which are dependencies of this package: an app installs nothing else.
- Main native element: the `<div>` around the text. `className`, every other prop and `ref` go to it. The inner parts have `data-slot`: `heading`, `list`, `link`, `table-scroll`, `table`, `header-cell`, `cell`.
- The type `MarkdownProps` is exported. It has no `"use client"`: it also renders in a Server Component.

### `MarkdownEditor`

A text field for Markdown with a preview: the tab "Write" shows a textarea, the tab "Preview" shows the text rendered by [`Markdown`](#markdown). It has no label of its own: put it inside [`Field`](#field).

```tsx
"use client";
import { useState } from "react";
import { Field, MarkdownEditor } from "@toraline.tech/ui";

function NoteForm() {
  const [body, setBody] = useState("");
  return (
    <Field id="note-body" label="Notes" hint="Shown to the client.">
      <MarkdownEditor value={body} onChange={setBody} rows={6} />
    </Field>
  );
}
```

| Prop | Values | Meaning |
|---|---|---|
| `value` | Text | The text in Markdown. Required: the app holds it |
| `onChange` | `(value: string) => void` | Called with the whole new text each time a person changes it. Required |
| `rows` | A number | The height of the textarea, in lines of text. When missing: 8 |
| `disabled` | The HTML attribute | The textarea cannot be changed. The tabs still work, so a person can read the preview |
| `labels` | An object | The texts of the editor. Each one that is missing has its English default. See below |

The texts of `labels` (type `MarkdownEditorLabels`):

| Text | English default | Where |
|---|---|---|
| `modes` | `Editor mode` | The name of the row of tabs, for a screen reader |
| `write` | `Write` | The tab that shows the textarea |
| `preview` | `Preview` | The tab that shows the rendered text |
| `nothingToPreview` | `Nothing to preview.` | The preview of an empty text |
| `help` | `Accepts Markdown: ## title, - item, 1. step, **bold**.` | The help text under the editor. Each example is in a `<code>` |

- The editor is always controlled: `value` and `onChange` are required, and `onChange` receives the text, not an event, as in Intraweb.
- The tabs are [`Tabs`](#tabs). The textarea is [`Textarea`](#textarea) in the fixed-width font (`font-mono`). The preview is a quiet box (`bg-subtle`, `border-default`, `rounded-md`, 96 pixels high at least) with the text rendered by `Markdown`, or the text `nothingToPreview` when the text is empty. The help text is `text-xs text-tertiary`.
- Keyboard: the one of Tabs. Tab moves the focus to the selected tab, then into the textarea. The Left and Right arrow keys change the mode.
- Screen reader: inside Field, the label, the hint and the error message are linked to the textarea, and the help text is read with it (`aria-describedby`). Alone, it needs `aria-label`. The selected tab has `aria-selected="true"`.
- Main native element: the `<textarea>`. Every other prop (`name`, `placeholder`, `maxLength`, `required`, `readOnly`, `aria-label`) and `ref` go to it. While the tab "Preview" is selected the textarea is not on the page, so `ref` points to nothing and a native form does not send its value. `className` goes to the outermost `<div>`. The inner parts have `data-slot`: `tabs`, `textarea`, `preview`, `empty`, `help`.
- The types `MarkdownEditorProps` and `MarkdownEditorLabels` are exported. It has `"use client"`: it holds the selected tab.

### `Sidebar`

The side menu of a desktop app: open, it shows the sections with their apps and pages; closed, only the icons.

```tsx
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Clock, Store } from "lucide-react";
import { Sidebar } from "@toraline.tech/ui";
import type { NavSection } from "@toraline.tech/ui";

const sections: NavSection[] = [
  { id: "prontera", label: "Prontera", items: [{ id: "hours", href: "/hours", label: "Hours", icon: Clock }] },
  {
    id: "juno",
    label: "Juno",
    items: [
      {
        id: "juno-management",
        href: "/juno",
        label: "Juno management",
        icon: Store,
        children: [
          { href: "/juno/catalog", label: "Catalog" },
          { href: "/juno/stock", label: "Stock", badge: 3 },
        ],
      },
    ],
  },
];

<Sidebar
  sections={sections}
  currentPath={usePathname()}
  linkComponent={Link}
  logo={Logo}
  open={open}
  onOpenChange={setOpen}
  footer={(open) => <UserMenu showName={open} />}
/>
```

| Prop | Values | Meaning |
|---|---|---|
| `sections` | A list of `NavSection` | The sections of the menu. A section has `id`, `label` and `items`, a list of `NavItem`. An item (an app) has `id`, `href`, `label`, `icon` (a component, see [Icons](#icons)) and `children`, a list of `NavChild`. A child (a page) has `href`, `label` and `badge`, the number of its pending items |
| `currentPath` | Text | The path of the page the person is on, for example `"/juno/stock"`. The link of that page has `aria-current="page"`. A Next.js app gives the result of `usePathname()` |
| `linkComponent` | A component | Renders each link. It receives `href`, `className`, `aria-current`, `aria-label`, `onClick` and `children`. When missing: `"a"`. A Next.js app gives the `Link` of `next/link`, so a press does not load the whole page again |
| `open` | `true`, `false` | Whether the menu is open, when the app holds the state (controlled). Give it together with `onOpenChange` |
| `onOpenChange` | A function | Called with the new state (`true` for open) when a person presses the button that opens or closes the menu |
| `defaultOpen` | `true`, `false` | Whether the menu starts open, when the component holds the state (uncontrolled). When missing: `true` |
| `logo` | A component | The logo of the app, shown in the link to the home page: a component that draws an `<svg>` with the color of the text, as an icon. It is 32 pixels high while the menu is open and 28 while it is closed |
| `homeHref` | Text | The address of the home page. When missing: `"/"` |
| `footer` | Elements, or a function | What the app puts at the bottom of the menu, for example the user and a button that installs the app. A function receives whether the menu is open, so the app can show less while it is closed |
| `labels` | An object | The texts: `home` ("Home"), `navigation` ("Main", the name of the navigation region), `openMenu` ("Open menu"), `closeMenu` ("Close menu"), `withPending` ("with pending items") and `pendingCount(count)` ("3 pending"). When missing, or for each missing text: the English default |

- Open, the menu is 288 pixels wide: the link to the home page with the logo beside the text, the button that closes the menu, the sections ([`NavTree`](#navtree)) and the footer. Closed, it is 80 pixels wide: the logo above the text, the button that opens the menu, one icon of 48 pixels for each app, and the footer. Each icon links to the first page of its app and has a tooltip with the name of the app; the current app has the brand colors and a mark at the left edge, and an app with pending items has a dot. A line separates two sections. The width moves only for a person who did not ask for less motion.
- The app decides where the menu is shown and remembers the choice. Intraweb shows it from 1024 pixels, open from 1280 pixels, stores the choice in `localStorage` and gives `open` and `onOpenChange`. The library stores nothing.
- The current app comes from `currentPath`, with the exported function `findActiveNavItem(sections, currentPath)`: the item whose address, or whose page's address, is the longest start of the current path (`"/hours/providers"` is the item "Providers", not the item "Hours"). An app can call it too, for example for the title of the page. The functions `isNavPathActive(currentPath, href)`, `navItemHasPending(item)` and `navItemPrimaryHref(item)` are exported as well.
- The 3 icons the menu draws itself are the ones of Intraweb: the two of the toggle button and the arrow of an accordion. The app gives no icon for them.
- Keyboard: Tab goes through the home link, the toggle button, the links and the footer. Enter or Space on the toggle button opens or closes the menu.
- Screen reader: the toggle button has `aria-expanded`. The links are in a navigation region named `labels.navigation`. In the closed menu, the line between two sections is a separator named after the section it starts, and an app with pending items is named "Juno management, with pending items".
- Main native element: the outermost `<div>`, with `data-state="open"` or `data-state="closed"`. `className`, every other prop and `ref` go to it. The inner parts have `data-slot`: `header`, `home-link`, `toggle`, `nav`, `closed-items`, `closed-section`, `separator`, `closed-item`, `closed-link`, `current-mark`, `pending`, `footer`, and the ones of `NavTree`.
- The types `SidebarProps`, `SidebarLabels`, `NavSection`, `NavItem` and `NavChild` are exported. It has `"use client"`: an app renders it from a Client Component, as the shell of Intraweb does, because the icons and the link component are components.

### `NavTree`

The sections of the menu of a desktop app, each with a title and its apps: an app with pages is an accordion, an app without pages is a link.

```tsx
import Link from "next/link";
import { NavTree } from "@toraline.tech/ui";

<NavTree sections={sections} currentPath={pathname} linkComponent={Link} onNavigate={closeDrawer} />
```

| Prop | Values | Meaning |
|---|---|---|
| `sections` | A list of `NavSection` | The sections of the menu, as in [`Sidebar`](#sidebar) |
| `currentPath` | Text | The path of the page the person is on. The link of that page has `aria-current="page"`, and the accordion of its app starts open |
| `linkComponent` | A component | Renders each link. It receives `href`, `className`, `aria-current`, `onClick` and `children`. When missing: `"a"` |
| `labels` | An object | The texts: `withPending` ("with pending items") and `pendingCount(count)` ("3 pending"). When missing, or for each missing text: the English default |
| `onNavigate` | A function | Called after a press on a link. A drawer that holds the tree on a small screen closes with it |

- Each section is a `<section>` named by its title, an `<h2>` in small capital letters. Its apps are a list, 2 pixels apart.
- An app with pages is a button of 40 pixels with the icon, the name and an arrow. A press shows or hides the list of its pages, which has a guide line at the left and a mark on the line next to the current page. A page with pending items shows the number in a [`CountBadge`](#countbadge). While the accordion is closed, a dot after the name says that a page has pending items.
- The accordion of the app of the current page starts open. When the current path moves to another app, that app's accordion opens too. An accordion a person closed stays closed while the path moves inside the same app.
- An app without pages is a [`NavLink`](#navlink).
- Keyboard: Tab goes through the buttons and the links. Enter or Space on a button opens or closes its accordion.
- Screen reader: a button has `aria-expanded`, `aria-controls` with the id of its list while it is open, and `aria-current="true"` when its app is the app of the current page. The link of the current page has `aria-current="page"`. The ids come from React, so two trees on one page (a menu and a drawer) do not share them.
- Main native element: the outermost `<div>`. `className`, every other prop and `ref` go to it. The inner parts have `data-slot`: `section`, `heading`, `items`, `item`, `accordion-button`, `label`, `pending`, `pages`, `page`, `current-mark`, `page-link`, `badge`.
- The types `NavTreeProps` and `NavTreeLabels` are exported. It has `"use client"`.

### `NavLink`

One link of the menu of a desktop app: an icon, a text and the number of pending items.

```tsx
import Link from "next/link";
import { Clock } from "lucide-react";
import { NavLink } from "@toraline.tech/ui";

<NavLink href="/hours" label="Hours" icon={Clock} current={pathname === "/hours"} badge={3} linkComponent={Link} />
```

| Prop | Values | Meaning |
|---|---|---|
| `href` | Text | The address of the page |
| `label` | Text | The text of the link |
| `icon` | A component | The icon, see [Icons](#icons). It is decoration: a screen reader skips it |
| `current` | `true`, `false` | `true` when the link is the current page: it has `aria-current="page"` and the brand colors. When missing: `false` |
| `badge` | A number | The pending items of the page. A [`CountBadge`](#countbadge) with the number is shown when it is more than 0 |
| `linkComponent` | A component | Renders the link. It receives `href`, `className`, `aria-current`, `onClick` and `children`. When missing: `"a"` |
| `labels` | An object | The text: `pendingCount(count)` ("3 pending"), what the badge means for a screen reader. When missing: the English default |

- The link is 40 pixels high, with an icon of 20 pixels, the text in the small size and the medium weight of the heading font, and the badge at the right. A long text is cut with three dots. At rest the text is quiet (`text-secondary`); under the pointer it has a light background; on the current page it has the brand color on a light brand background.
- Main native element: the link, the element that `linkComponent` renders. `className`, every other prop and `ref` go to it. The inner parts have `data-slot`: `label`, `badge`.
- The types `NavLinkProps` and `NavLinkLabels` are exported. It has no `"use client"`.

### `BottomNav`

The menu fixed at the bottom of a phone, with the 3 to 5 main pages of a mobile-first app. Every item shows its icon; the current item shows its icon and its name in a dark pill.

```tsx
import Link from "next/link";
import { BookOpen, House, List, NotebookPen } from "lucide-react";
import { BottomNav } from "@toraline.tech/ui";

const items = [
  { label: "Home", href: "/", icon: House },
  { label: "Library", href: "/library", icon: BookOpen },
  { label: "Lists", href: "/lists", icon: List },
  { label: "Journal", href: "/journal", icon: NotebookPen },
];

<BottomNav items={items} currentPath={pathname} aria-label="Main menu" linkComponent={Link} className="md:hidden" />
```

| Prop | Values | Meaning |
|---|---|---|
| `items` | A list of `BottomNavItem` (`label`, `icon`, `href` or `onClick`, `exact`, `count`, `countLabel`) | The 3 to 5 items, in their order. An item with `href` is a link, and one with `onClick` is a button. `href` is unique in the menu: it is also the key of the item for React. `exact: true` makes an item current only on its own route. `count` is a number at the corner of the icon, and `countLabel` is what it means, with the number in it ("3 items") |
| `currentPath` | Text | The path of the page the person is on, for example the result of `usePathname()`. The item of that route is current, and also the item of a route above it (`/library` on `/library/shelf/3`), as in TabNav |
| `aria-label` | Text | The name of the `<nav>` for a screen reader, for example "Main menu". Required |
| `linkComponent` | A component | Renders each link. It receives `href`, `className`, `aria-current`, `data-slot` and `children`. When missing: `"a"` |

- The bar is fixed at the bottom of the window, 56 pixels high, with the safe area of the phone (`env(safe-area-inset-bottom)`) under it, on the surface color with a line at the top. Each item is at least 44 by 44 pixels.
- The current item has `aria-current="page"` and a dark pill (`bg-inverse`, `text-inverse`) with the icon and the name; a name longer than 120 pixels ends with three dots. The other items show only the icon, in `text-icon` (stronger under the pointer); their name is hidden on the screen and read by a screen reader.
- Keyboard: Tab goes through the items; Enter follows a link; Enter and Space press a button. The component does not move the focus.
- An item with `count` shows the number at the corner of its icon, as [`IconWithCount`](#iconwithcount), also when it is the current item (the pill then has 12 pixels between the icon and the name). `countLabel` is required with `count`. It is not shown: a screen reader says it after the name ("Cart, 3 items"). With `count: 0` no number shows, and the name is `label` alone.
- An item that does something, for example log out, has `onClick` in the place of `href`: `{ label: "Log out", onClick: logOut, icon: LogOut }`. It is a `<button>`, and it is never the current item. TypeScript refuses an item with both or with neither. The `label` of a button is unique among the buttons of the menu.
- Main native element: the `<nav>`. `className`, every other prop and `ref` go to it. The inner parts have `data-slot`: `list`, `item`, `pill`, `icon`, `label`.
- The types `BottomNavProps` and `BottomNavItem` are exported. The names of the props are the ones of TabNav and Sidebar: `currentPath`, `aria-label`. It has no `"use client"`.

### `Avatar`

The picture of a person, or the initials of their name, in a circle.

```tsx
import { Avatar } from "@toraline.tech/ui";

<Avatar name="Ana Souza" src={person.photoUrl} size="lg" />
<Avatar name="Ana Souza" aria-hidden={false} role="img" aria-label="Ana Souza" />
```

| Prop | Values | Meaning |
|---|---|---|
| `name` | Text. Required | The name of the person. Its initials are shown when there is no picture: the first letter of the first word and of the last word (`"Ana Souza"` gives `AS`), or the first 2 letters of a name with one word |
| `src` | Text | The address of the picture. When missing or empty, the initials are shown |
| `size` | `"sm"`, `"md"` (default), `"lg"` | 32, 40 or 96 pixels, the sizes of Intraweb |

- It is decoration: it has `aria-hidden="true"`, so a screen reader skips it. The element around it gives the name of the person, for example the button of [`UserMenu`](#usermenu). An app that shows the avatar alone makes it visible with `aria-hidden={false}`, `role="img"` and `aria-label`.
- The initials are in the heading font with the medium weight, in the brand color on a quiet brand background (`bg-primary-muted text-brand`). The picture fills the circle and keeps its proportions, on `bg-subtle`.
- The picture is a plain `<img>` with an empty `alt`, as in Intraweb. The library does not import Next.js.
- Main native element: the `<span>`. `className`, every other prop and `ref` go to it. The picture has `data-slot="picture"`.
- The list `avatarSizes`, the function `initialsOf(name)` and the types `AvatarProps` and `AvatarSize` are exported. It has no `"use client"`: it also renders in a Server Component.

### `UserMenu`

The avatar of the person who is signed in, as a button that opens a menu with their name, the links of their personal area and an action such as "Sign out". Intraweb shows it at the bottom of the side menu.

```tsx
"use client";

import Link from "next/link";
import { CircleUserRound, LogOut } from "lucide-react";
import { UserMenu } from "@toraline.tech/ui";

<UserMenu
  name={user.name}
  description={`Level ${user.level}`}
  src={user.avatarUrl}
  badge={user.level}
  showName={!collapsed}
  linkComponent={Link}
  items={[
    { key: "account", label: "My account", href: "/personal/account", icon: CircleUserRound },
    { key: "sign-out", label: "Sign out", icon: LogOut, onSelect: signOut, dividerBefore: true },
  ]}
/>
```

| Prop | Values | Meaning |
|---|---|---|
| `name` | Text. Required | The name of the person. It is in the header of the menu and in the name of the button, and gives the initials of the avatar |
| `description` | Text | A second line under the name, for example the level of the person. It is also in the name of the button, after a comma |
| `src` | Text | The address of the picture of the person. When missing or empty, the avatar shows the initials |
| `badge` | Text or elements | A short text at the bottom right corner of the avatar, for example the level. Shown only while `showName` is false |
| `showName` | `true`, `false` (default) | `true`: the name and the description are shown next to the avatar, and the button is as wide as its container, as in the open side menu of Intraweb. `false`: the avatar alone, in a round button |
| `items` | A list of items. Required | The items of the menu, in the order they are shown. A link has `href`; an action has `onSelect`, and can have `disabled` and `hint` (why it cannot be chosen). Both have `key`, `label`, `icon` and `dividerBefore` (`true` draws a line above the item). With no item, the component renders nothing |
| `linkComponent` | A component. When missing: `"a"` | The component that renders each link. It receives `href`, `className`, `role`, `tabIndex`, `onClick` and `children`. A Next.js app gives the `Link` of `next/link` |
| `labels` | An object | The texts. Each one that is missing has its English default. See below |

The texts (`labels`), with their defaults: `menu(name)` (`"Menu of Ana Souza"`), the name of the button and of the menu for a screen reader.

- The look of the menu is the one of [`ActionMenu`](#actionmenu): the same box, the same items. The menu is 256 pixels wide, is rendered in `<body>` and opens under the button, lined up to its left edge. It opens above when there is no room below, and stays inside the window.
- Keyboard, on the button: Enter, Space and the Down arrow open the menu with the focus on the first item; the Up arrow opens it with the focus on the last. In the menu: the arrows move between items and go around, Home and End go to the first and the last, a letter goes to the next item that starts with it, Enter and Space choose the item, Escape closes the menu and gives the focus back to the button, Tab closes the menu. A press outside the menu closes it.
- A link closes the menu and leaves the page to the browser or to `linkComponent`. An action closes the menu, gives the focus back to the button and calls `onSelect`. A disabled action can get the focus, says its `hint`, and cannot be chosen.
- On a phone, a press on the button (or the Down or Up arrow) opens a [`Sheet`](#sheet) instead of the menu. The width is read at the press: under 768 pixels, the Sheet; from 768 pixels, the menu. The page is the same on the server and in the browser, and a window resized while the Sheet is open keeps the Sheet until it closes. At the top of the Sheet: the [`Avatar`](#avatar) of 96 pixels, the name and the description, centered; the title of the Sheet is the name, read by a screen reader and not shown. Then one row per item, a [`ListItem`](#listitem) of the size `"sm"` (48 pixels high): a link has a chevron, an action has none, and a disabled action is a button with `aria-disabled="true"` that does nothing: it has half of its opacity, can get the focus and shows its `hint` as its second line. `dividerBefore` draws a line above the item, as in the menu. A press on a row closes the Sheet; an action then calls `onSelect`. The Sheet is a dialog: Tab stays inside it, Escape and a press on the dark layer close it, and the focus goes back to the button. The rows are plain links and buttons, not a `role="menu"`. On a phone the button has `aria-haspopup="dialog"`; the server renders `"menu"`, and the browser corrects it after it starts.
- Screen reader: the button has the name `labels.menu(name)` and the description after a comma (`"Menu of Ana Souza, Level 3"`), as a hidden text inside the button. The avatar, the badge and the visible texts of `showName` are decoration. The button has no `aria-label`, so the visible text and the name cannot differ for a tool that follows speech (WCAG 2.5.3). The menu (`role="menu"`) has the name `labels.menu(name)`; each group of items is a `role="group"`.
- Main native element: the `<button>`. `className`, every other prop and `ref` go to it; `disabled` disables it. The inner parts have `data-slot`: `trigger`, `picture`, `badge`, `label`, `texts`, `name`, `description`, `menu`, `header`, `group`, `item`, and in the Sheet `sheet`, `sheet-header`, `sheet-name`, `sheet-description`, `sheet-group`, `sheet-item`.
- The types `UserMenuProps`, `UserMenuItem`, `UserMenuLink`, `UserMenuAction` and `UserMenuLabels` are exported. It is a Client Component (`"use client"`), because it holds whether the menu is open; its items have functions, so the file of the app that uses it is a Client Component too.

### `Card`

The plain box around one item: a border, a corner and a padding, with no header and no parts of its own.

```tsx
import { Card } from "@toraline.tech/ui";

<ul className="flex flex-col gap-3">
  {tasks.map((task) => (
    <Card as="li" key={task.id} className="flex flex-col gap-3">
      <h3>{task.name}</h3>
      <p>{task.note}</p>
    </Card>
  ))}
</ul>

<Card as="article" variant="strong">
  <h3>Design tokens in practice</h3>
  <p>How one set of tokens gives two themes to every app.</p>
</Card>
```

| Prop | Values | Meaning |
|---|---|---|
| `as` | `"div"` (default), `"article"`, `"section"`, `"li"` | The HTML element of the card: a `<div>` for a box with no meaning of its own, an `<article>` for an item that stands alone, a `<section>` for a part of a page, an `<li>` for one item of a list (inside a `<ul>` or an `<ol>`) |
| `variant` | `"subtle"` (default), `"strong"` | `subtle`: the color of the page (`bg-page`), the pale border `border-default` and no shadow, for one item of a list. `strong`: its own surface (`bg-surface`), the border `border-default` and the shadow `shadow-card`, for a grid of many cards |
| `children` | Elements | The content of the card. The app writes it: a heading, a text, buttons |

- Every card has the corner `rounded-xl` (16 pixels) and a padding of 16 pixels (`p-4`). It has no header: for a card with a title, a subtitle and actions, use [`Panel`](#panel).
- The lists `cardVariants` and `cardElements` are exported.
- A small text on a subtle card uses `text-secondary` or darker: on the background of the page the contrast of `text-tertiary` is 4.47 in the light theme, below the 4.5 that the accessibility rule asks.
- Main native element: the element that `as` names. `className` is added after the library's classes, so a class of the app for the layout of the content (`flex flex-col gap-3`) is added, and a class for the same CSS property replaces the library's (`p-6` replaces `p-4`). Every other prop and `ref` go to the element. The card writes its variant as `data-variant`. It has no inner part, so no `data-slot`.
- The types `CardProps`, `CardVariant` and `CardElement` are exported. It has no `"use client"`.

### `LoginForm`

The form of a login page: an email field, a password field and one button, built from `Field`, `TextInput` and `Button`.

```tsx
import { LoginForm } from "@toraline.tech/ui";

<LoginForm
  labels={{ submit: "Sign in" }}
  error={loginFailed ? "The email or the password is not correct." : undefined}
  pending={loginRequest.isPending}
  onSubmit={({ email, password }) => loginRequest.mutate({ email, password })}
/>
```

| Prop | Values | Meaning |
|---|---|---|
| `onSubmit` | A function | Called with `{ email, password }` when the person sends the form with both fields filled. The email has no space at its ends |
| `labels` | An object, each key optional | The texts: `email`, `password`, `submit`, `emailRequired`, `passwordRequired`, and the two names of the button of `passwordToggle`: `showPassword`, `hidePassword`. A missing text is the English one: "Email", "Password", "Log in", "Type your email.", "Type your password.", "Show password", "Hide password" |
| `error` | Text or elements | The error of a failed sign-in. It is shown above the button, in a region with `role="alert"`, which a screen reader reads at once. The fields keep what was typed |
| `pending` | `true` or `false` | `true` while the sign-in request runs: the button shows a spinner and has `aria-busy="true"`, and a press or the Enter key sends nothing. The fields can still be typed in |
| `passwordToggle` | `true` or `false` | `true`: a button with an eye inside the password field, at the right side. A press shows the password as text, and one more press hides it. When missing: `false`, and the field has no button |

- The parts are 16 pixels apart, one above the other. The error box has the classes `border-error`, `bg-error` and `text-error`.
- A press on the button, or the Enter key in a field, with an empty field sends nothing: each empty field gets the message of `labels` under it, linked to it by `Field` (`aria-describedby` and `aria-invalid="true"`), and the focus moves to the first empty field. The message goes away when the person fills the field. An email of spaces only counts as empty.
- The email field has `type="email"` and `autoComplete="username"`; the password field has `type="password"` and `autoComplete="current-password"`. The form has `noValidate`, so the browser shows no message of its own.
- Main native element: the `<form>`. `className`, every other prop and `ref` go to it. The inner parts have `data-slot`: `email-field` and `password-field` (the two `Field`), `alert` (the error box) and `submit` (the button).
- With `passwordToggle` the password is hidden at the start, and the button never sends the form. It is an [`IconButton`](#iconbutton) of 40 pixels, and of 32 pixels from the breakpoint `lg`. Its name changes with the state: `showPassword`, then `hidePassword`. The button that Microsoft Edge adds to a password field is hidden. The button has the `data-slot` `password-toggle`, and the `<div>` around the field and the button has `password-wrapper`. A theme that sets the padding of a field in its own CSS leaves room for the button there: 48 pixels, and 40 from the breakpoint `lg`.
- The types `LoginFormProps`, `LoginFormLabels` and `LoginFormCredentials` are exported.
- It is a Client Component, because it holds what the person typed. `onSubmit` is a function, so the file of the app that uses it is a Client Component too.

### `Pagination`

The page controls of a list that is not a table: the button for the page before, the page that is shown ("Page 2 of 3"), and the button for the page after.

```tsx
import { Pagination } from "@toraline.tech/ui";

<Pagination
  page={page}
  pageCount={pageCount}
  onPageChange={setPage}
  labels={{ navigation: "Pages of the list" }}
/>
```

| Prop | Values | Meaning |
|---|---|---|
| `page` | A number, required | The number of the page that is shown. The first page is 1 |
| `pageCount` | A number, required | How many pages the list has. With 1 or less the component shows nothing |
| `onPageChange` | A function, required | Called with the number of the page that the person asked for: `page - 1` or `page + 1` |
| `labels` | An object, each key optional | The texts. `navigation`: the name of the group for a screen reader ("Pagination"). `previous` and `next`: the text of the two buttons ("Previous", "Next"). `status`: a function that receives the page and the number of pages and returns the text between the buttons ("Page 2 of 3") |

- The two buttons are the [`Button`](#button) of this library, `secondary` and `sm`. The button for the page before is disabled on the first page, and the button for the page after on the last page. There are no page number buttons.
- The text between the buttons has `aria-live="polite"`: a screen reader says the new page after a press.
- The controls are in one line, 12 pixels apart (`gap-3`), and go to the next line when the place is narrow. The text has the small size and the quiet color (`text-sm text-secondary`).
- The page controls inside a table are the ones of [`DataGrid`](#datagrid), which does not use this component.
- Main native element: the `<nav>`, named by `labels.navigation`. `className`, every other prop and `ref` go to it. The inner parts have `data-slot`: `previous`, `status`, `next`.
- The types `PaginationProps` and `PaginationLabels` are exported. It is a Client Component, because it has the event handlers of the buttons; the file of the app that gives `onPageChange` is a Client Component too.

### `Skeleton`, `SkeletonValue` and `SkeletonGroup`

The gray shapes shown while content loads: one shape, a shape inside a line of text, and the group of shapes of one part of a page.

```tsx
import { Panel, Skeleton, SkeletonGroup, SkeletonValue } from "@toraline.tech/ui";

<SkeletonGroup label="Loading the contract.">
  <Panel>
    <Skeleton className="h-7 w-40" />
    <Skeleton className="h-4 w-full" />
    <Skeleton className="h-8 w-24" />
  </Panel>
</SkeletonGroup>

<p>
  Checks: <SkeletonValue label="loading" className="h-4 w-40" />
</p>
```

| Prop | Values | Meaning |
|---|---|---|
| `className` (Skeleton) | Classes | The size and the shape: `h-4 w-40` for a line of text, `h-24 w-full` for a block, `size-10 rounded-full` for a circle. The shape has no size of its own |
| `label` (SkeletonValue) | Text | What the shape stands for, for a screen reader that reads the line. It is not shown. When missing: `Loading` |
| `className` (SkeletonValue) | Classes | The size of the shape. When missing: `h-4 w-24`, one short value |
| `label` (SkeletonGroup) | Text | What is loading, for a screen reader: `Loading the tasks.`. It is not shown. The app gives it, translated |
| `children` (SkeletonGroup) | Elements | The shapes, laid out like the content they stand for |
| `className` (SkeletonGroup) | Classes | The layout of the shapes, for example `flex flex-col gap-2`. The group has no classes of its own |

- A shape has the background `bg-muted`, which follows the theme, and the corner `rounded-md`. It pulses slowly (`motion-safe:animate-pulse`): a person who asked the device for less motion sees a still shape.
- `Skeleton` is a block (`block`). It says nothing to a screen reader (`aria-hidden="true"`).
- `SkeletonValue` sits in a line of text (`inline-block align-middle`) and holds its label for a screen reader only (`sr-only`): the label of a field stays, and only its value is gray. It announces nothing by itself.
- `SkeletonGroup` has `role="status"` and `aria-busy="true"`, so a screen reader says the sentence when it has time and knows that the part is busy. The sentence is in the group for a screen reader only, and names the group (`aria-labelledby`). Only this part of the page is gray; the rest stays in its place.
- Main native element: the `<span>` of `Skeleton` and of `SkeletonValue`, the `<div>` of `SkeletonGroup`. `className`, every other prop and `ref` go to it. `data-slot`: `skeleton`, `skeleton-value`, `skeleton-group`, and `label` on the sentence of the group.
- The types `SkeletonProps`, `SkeletonValueProps` and `SkeletonGroupProps` are exported. No file has `"use client"`.

### `StateMessage`

A message in a bordered box: the state of a list or a page (loading, empty or failed), or what is wrong with one thing, why, and how to fix it.

```tsx
import { Button, StateMessage } from "@toraline.tech/ui";

<StateMessage kind="loading">Loading the todos.</StateMessage>

<StateMessage kind="empty">You have no todo yet.</StateMessage>

<StateMessage
  kind="error"
  action={<Button variant="secondary" size="sm" onClick={() => todos.refetch()}>Try again</Button>}
>
  The todos could not be loaded.
</StateMessage>

<StateMessage
  kind="error"
  title="Your ID has expired"
  fix="Upload a current passport or driver's license."
  action={<Button size="sm" onClick={startUpload}>Upload a new ID</Button>}
  onClose={hideMessage}
>
  It expired on March 12, 2026.
</StateMessage>
```

| Prop | Values | Meaning |
|---|---|---|
| `kind` | `loading`, `empty`, `warning`, `error` | What the message says: the answer is not there yet, the answer has no rows, something needs care and the person can go on, or something failed or must be fixed. Required; the list `stateMessageKinds` has the four values |
| `title` | Text or elements | What is wrong. With it, the texts have 14 pixels, and `warning` and `error` show an icon |
| `children` | Text or elements. Required | The text of the message. With a `title`, it is the reason. The app gives it, translated |
| `fix` | Text or elements | How to fix it, under the text |
| `action` | Elements | A control under the text, for example a button that sends the request again |
| `onClose` | `() => void` | With it, the message has a button with a cross. The app then stops showing the message |
| `closeLabel` | Text. When missing: `"Close"` | The name of that button for a screen reader |
| `announce` | `true` (when missing), `false` | `false`: no `role`, so a screen reader reads the message only when the person gets to it |

- `loading`, `empty` and `warning` have `role="status"`: a screen reader reads the text when it has time. `error` has `role="alert"`: it reads the text at once.
- For messages that are part of the page, for example one for each document in a list, give `announce={false}`. Without it, each error interrupts a screen reader.
- When the message is closed its button goes away, so the app moves the keyboard focus, for example to the title of the list. With several messages, say in `closeLabel` which one the button closes.
- `loading` and `empty` have the quiet colors `border-default bg-surface text-secondary`; `warning` has `border-warning bg-warning text-warning`; `error` has `border-error bg-error text-error`. The box has the corner `rounded-md`, a padding of 16 pixels, and the action 12 pixels under the text, both at the left.
- `loading` is a text, with no spinner. For gray shapes in the place of the content, see `Skeleton`. For the large form with an icon and a title, see [`EmptyState`](#emptystate).
- Main native element: the `<div>`. `className`, every other prop and `ref` go to it. It has `data-variant` with the kind. The text is a `<p>` with `data-slot="text"`; the action is rendered as the app gives it. With a `title`, a `fix` or `onClose` there are also the parts `error-icon`, `content`, `texts`, `title` and `fix`.
- The types `StateMessageProps` and `StateMessageKind` and the list `stateMessageKinds` are exported. It has no `"use client"`.

### `ActionBar`

A bar fixed at the bottom of an inside page of a mobile-first app, with one or two actions, for example "Add items". The page scrolls behind it.

```tsx
import { History, Plus } from "lucide-react";
import { ActionBar, Button } from "@toraline.tech/ui";

<ActionBar aria-label="Actions of the list">
  <Button variant="secondary" icon={History}>
    History
  </Button>
  <Button icon={Plus}>Add items</Button>
</ActionBar>
```

| Prop | Values | Meaning |
|---|---|---|
| `children` | One or two Buttons | The actions |
| `aria-label` | Text | The name of the group for a screen reader. When missing: the group has no name |

- The bar is fixed at the bottom of the window, on the surface color with a line at the top: 16 pixels at the sides, 12 pixels above the buttons, and 12 pixels under them plus the safe area of the phone (`env(safe-area-inset-bottom)`).
- One button is as wide as the bar. Two buttons are side by side with the same width, 8 pixels apart.
- The page leaves room under its content for the bar, so the last item is never hidden. Inside the slot `bottomBar` of [`AppShell`](#appshell), AppShell does it and keeps the bar in the width of the content column on a desktop. Outside AppShell, the bar is as wide as the window, and the page adds the space itself.
- Main native element: a `<div>` with `role="group"`. `className`, every other prop and `ref` go to it.
- The type `ActionBarProps` is exported. It has no `"use client"`.

### `PhotoPicker`

A list of small photos. The person chooses one, and the app shows it large. The main photo is of the app.

```tsx
"use client";

import { useState } from "react";
import { PhotoPicker } from "@toraline.tech/ui";

const photos = [
  { id: "whole", src: "/whole-small.jpg", label: "The whole plant" },
  { id: "leaf", src: "/leaf-small.jpg", label: "A leaf" },
];

const [selectedId, setSelectedId] = useState("whole");

<PhotoPicker aria-label="Photos of the plant" photos={photos} selectedId={selectedId} onSelect={setSelectedId} />
```

| Prop | Values | Meaning |
|---|---|---|
| `aria-label` | Text. Required | The name of the list for a screen reader |
| `photos` | A list of `{ id, src, label }`. Required | `id`: a name no other photo of the list has. `src`: the address of the picture, a small version is enough. `label`: what the photo shows, for a screen reader |
| `selectedId` | Text. Required | The `id` of the chosen photo |
| `onSelect` | `(id) => void`. Required | Called with the `id` of the photo the person chooses |
| `orientation` | `"row"` (default), `"column"`, `"responsive"` | `"row"`: side by side, 60 by 68 pixels. `"column"`: one under the other, 88 by 104 pixels. `"responsive"`: a row, and a column from 768 pixels |

- The chosen photo has a border `border-brand`. The other ones have a border with the color `--bg-surface` in a row, and no border in a column.
- Each photo is a radio button, because only one can be chosen: Tab goes to the chosen one, and the arrow keys choose the next or the previous one.
- When the photos do not fit, the list scrolls and the page does not. The list scrolls to the chosen photo by itself. A column needs a height from the app to scroll, for example `className="max-h-96"`.
- Main native element: the outermost `<div>`, with `role="radiogroup"`. `className`, every other prop and `ref` go to it. The inner parts have the attribute `data-slot` with the values `photo`, `picture` and `input`.
- The list `photoPickerOrientations` and the types `PhotoPickerProps`, `PhotoPickerPhoto` and `PhotoPickerOrientation` are exported. It has `"use client"`.

### `PhotoTile`

One photo in a grid of photos, with a place for a label and a place for buttons. The photo can be a link, a button, or only a picture.

```tsx
import { IconButton, ItemTag, PhotoTile } from "@toraline.tech/ui";

<PhotoTile
  src="/plant.jpg"
  alt="The whole plant"
  tag={<ItemTag>Main</ItemTag>}
  actions={
    <IconButton
      icon={MoreIcon}
      variant="secondary"
      aria-label="Actions of the photo"
      className="size-9 rounded-full border-transparent"
    />
  }
/>
```

| Prop | Values | Meaning |
|---|---|---|
| `src` | Text | The address of the picture. When missing, the tile shows `emptyIcon` |
| `alt` | Text. Required | What the photo shows, or "No photo" without a picture. It is also the name of the link or the button |
| `size` | `"md"` (default), `"sm"` | `"md"`: fills the width of its column, 5 wide to 6 high. `"sm"`: 64 by 72 pixels, with room for the photo and its state only |
| `tag` | Any element | What is at the bottom left corner, for example an `ItemTag` |
| `actions` | Any element | What is at the top right corner, for example an `IconButton` that opens an `ActionMenu` |
| `status` | `"ready"` (default), `"sending"`, `"failed"` | What happens to the photo. The photo is quieter, and a small box says the state |
| `statusText` | Text. Required with `"sending"` and `"failed"` | The text of the state, for example "Sending". In the size `"sm"` only a screen reader reads it |
| `emptyIcon` | An icon component | The icon of a tile without a photo. It is decoration |
| `href` | Text | The address the photo goes to. With it, the photo is a link |
| `onClick` | Function | Called on a press of the photo. With it and no `href`, the photo is a button |
| `linkComponent` | A component. `"a"` when missing | Renders the link. A Next.js app gives the `Link` of `next/link` |

- The label and the buttons are next to the link or the button, not inside it: a press on an action does not press the photo.
- The tile does not announce a change of `status`. An app that wants a screen reader to say it at once shows a message, for example `StateMessage`.
- Main native element: the outermost `<div>`. `className`, every other prop and `ref` go to it. It has `data-size` and `data-status`; the inner parts have `data-slot` with the values `main`, `picture`, `empty`, `status`, `spinner`, `error-icon`, `tag` and `actions`.
- The lists `photoTileSizes` and `photoTileStatuses` and the types `PhotoTileProps`, `PhotoTileSize` and `PhotoTileStatus` are exported. It has no `"use client"`.

### `AddPhotoTile`

The tile that adds a photo, with the size of a `PhotoTile`. A press opens the camera or the files of the device.

```tsx
"use client";

import { AddPhotoTile } from "@toraline.tech/ui";

<AddPhotoTile label="Add photos" icon={CameraIcon} multiple onAddPhotos={(files) => sendPhotos(files)} />
```

| Prop | Values | Meaning |
|---|---|---|
| `label` | Text or elements. Required | The text of the tile, and its name for a screen reader |
| `icon` | An icon component. Required | The icon above the text, for example a camera. It is decoration |
| `onAddPhotos` | `(files: File[]) => void`. Required | Called with the files the person chose. The app checks their size and type, and sends them |
| `loading` | `true`, `false` (default) | `true`: a turning circle takes the place of the icon, and a press does nothing. The tile keeps the keyboard focus |
| `multiple` | The HTML attribute | The person can choose more than one photo at a time |
| `accept` | The HTML attribute. `"image/*"` when missing | The kinds of file the person can choose |
| `disabled` | The HTML attribute | For example when the item has all its photos |

- It is a real `<input type="file">`. After each choice it is empty again, so the same file can be chosen twice. The files are only in `onAddPhotos`: a form that is sent does not have them.
- Main native element: the `<input>`. `className` goes to the outermost element, the `<label>`. Every other prop and `ref` go to the `<input>`. The inner parts have `data-slot` with the values `input`, `label` and `spinner`.
- The type `AddPhotoTileProps` is exported. It has `"use client"`.

### `TagBadge`

One tag: a dot in the color the app chooses, and the name of the tag.

```tsx
import { TagBadge } from "@toraline.tech/ui";

<TagBadge name="Work" color="#1565C0" />
```

| Prop | Values | Meaning |
|---|---|---|
| `name` | Text, required | The name of the tag. It is always shown: the color alone never tells tags apart |
| `color` | Text in the form `#RRGGBB`, required | The color of the tag. It colors only the dot. A value in another form (`red`, `#FFF`, an empty text) gives a grey dot, the color of the neutral dot of StatusBadge |

- The text is `text-primary` on the background `bg-subtle`, with the border `border-default`: token classes, so the name can be read in both themes whatever the color of the tag is. The color of the tag is written only on the dot, as an inline style (`style={{ backgroundColor: color }}`), never on the text or on the background.
- The dot is a circle of 10 pixels with the border `border-strong`, so a very light or a very dark color is seen on both backgrounds. A screen reader skips the dot.
- The name is 14 pixels. It is cut with "..." when the place is too narrow; the dot keeps its size.
- The function `isTagColor(color)` says whether a text has the form `#RRGGBB`. An app can use it to check a color before it saves it.
- Main native element: the `<span>`. `className`, every other prop and `ref` go to it. The HTML attribute `color` of the `<span>` is replaced by the prop `color`. It has `data-slot="tag"`; the dot has `data-slot="tag-color"` and the name `data-slot="name"`, the names the boilerplate's apps select.
- The type `TagBadgeProps` is exported. It has no `"use client"`.

### `AppShell`

The frame of a page of an app, after the person signed in: the skip link, the side menu, the top bar, a banner, the content and the navigation of a phone, each one an element the app gives.

```tsx
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { AppShell, OfflineBanner, Sidebar, TopBar, findActiveNavItem } from "@toraline.tech/ui";

const pathname = usePathname();
const [sidebarOpen, setSidebarOpen] = useState(true);
const activeItem = findActiveNavItem(sections, pathname);

<AppShell
  sidebar={
    <Sidebar
      sections={sections}
      currentPath={pathname}
      linkComponent={Link}
      open={sidebarOpen}
      onOpenChange={setSidebarOpen}
    />
  }
  topBar={<TopBar moduleLabel={activeItem?.label} pageLabel="Stock" action={<NotificationBell />} />}
  banner={<OfflineBanner offline={!isOnline} />}
  phoneNavigation={
    <>
      <BottomNav />
      {menuOpen ? <NavDrawer onClose={() => setMenuOpen(false)} /> : null}
    </>
  }
>
  {children}
</AppShell>
```

| Prop | Values | Meaning |
|---|---|---|
| `layout` | `"sidebar"`, `"mobile-first"` | `"sidebar"`: the layout above, as in Intraweb. `"mobile-first"`: for an app made for phones that also works on a desktop (see below). When missing: `"sidebar"` |
| `sidebar` | Elements | The side menu, for example [`Sidebar`](#sidebar). Shown from 1024 pixels, as high as the window, fixed at the top while the page scrolls. Ignored in `"mobile-first"` |
| `topBar` | Elements | The bar at the top of a small screen, for example [`TopBar`](#topbar). Hidden from 1024 pixels in `"sidebar"`; shown at every width in `"mobile-first"` |
| `banner` | Elements | A band between the top bar and the content, for example [`OfflineBanner`](#offlinebanner). Shown at every width |
| `phoneNavigation` | Elements | The navigation of a phone, which the app gives: a bar at the bottom of the screen and a drawer with every app. Hidden from 1024 pixels in `"sidebar"`; shown at every width in `"mobile-first"`. With it, the content leaves 88 pixels under itself for the bar |
| `floatingAction` | Elements | Only in `"mobile-first"`: a [`FloatingActionButton`](#floatingactionbutton). Shown only with `phoneNavigation`; AppShell gives it `aboveBottomNav`. Give the `FloatingActionButton` itself, or a component that passes `aboveBottomNav` on to it |
| `bottomBar` | Elements | Only in `"mobile-first"`: an [`ActionBar`](#actionbar) of an inside page, which gives it in the place of `phoneNavigation`. Shown only when `phoneNavigation` is missing, so it never covers the menu |
| `mainId` | Text | The id of the `<main>` element, the target of the skip link. When missing: `"main-content"` |
| `labels` | An object | The text: `skipToContent` ("Skip to content"). When missing: the English default |
| `children` | Elements | The content of the page, inside the `<main>` element |

- The skip link ([`SkipLink`](#skiplink)) is the first element: the first Tab of the page focuses it, and a press on it moves the focus to the `<main>` element, which has the id `mainId` and `tabIndex={-1}`. The focus shows no outline on it, as in Intraweb.
- The content has 16 pixels at the sides and at the top (24 from 768 pixels), and 20 pixels under itself. With `phoneNavigation`, the space under the content is 88 pixels plus the safe area of the phone under 1024 pixels, so the bar at the bottom covers nothing.
- The root is `flex flex-1`: it fills its parent. Intraweb's `<body>` is a flex column as high as the page (`min-h-full flex flex-col`).
- The app holds the state of the menu and gives it to the `Sidebar`. How Intraweb writes it: the choice is stored in `localStorage` under the key `intraweb.sidebar.collapsed`; with no choice saved, the menu starts open only from 1280 pixels (`window.matchMedia("(min-width: 80rem)").matches`). Its `BottomNav` and `NavDrawer` stay in the app and go in `phoneNavigation`; the drawer is rendered only while it is open.
- The layout `"mobile-first"` has no side menu. The top bar and `phoneNavigation` show at every width, and the top bar, the content and the bars at the bottom are in a centered column of 640 pixels, with the color of the page (`bg-page`) around it:

```tsx
import Link from "next/link";
import { Plus } from "lucide-react";
import { AppShell, BottomNav, FloatingActionButton, TopBar } from "@toraline.tech/ui";

<AppShell
  layout="mobile-first"
  topBar={<TopBar pageLabel="Home" />}
  phoneNavigation={<BottomNav items={items} currentPath={pathname} aria-label="Main menu" linkComponent={Link} />}
  floatingAction={<FloatingActionButton icon={Plus} aria-label="Add an item" href="/new" linkComponent={Link} />}
>
  {children}
</AppShell>
```

- In `"mobile-first"`, each bar at the bottom (`phoneNavigation`, `floatingAction`, `bottomBar`) is in a wrapper fixed at the bottom of the window, as wide as the column, with a `transform`: its fixed child keeps the width of the column on a desktop. The space under the content is 88 pixels plus the safe area with `phoneNavigation` or `bottomBar`, 160 pixels plus the safe area with `phoneNavigation` and `floatingAction`, and 20 pixels with no bar, so the last item is never under a bar. A main page gives `phoneNavigation` and `floatingAction`; an inside page gives `bottomBar` and leaves the two out. In `"sidebar"`, `floatingAction` and `bottomBar` are ignored.
- Main native element: the outermost `<div>`. `className`, every other prop and `ref` go to it. The inner parts have `data-slot`: `skip-link`, `sidebar`, `content`, `top-bar`, `main`, `phone-navigation`, and in `"mobile-first"` `floating-action` and `bottom-bar`; the root has `data-layout="mobile-first"`. The wrapper of the top bar has `display: contents`, so the bar stays at the top of the column while the page scrolls.
- The types `AppShellProps`, `AppShellLabels` and `AppShellLayout` and the list `appShellLayouts` are exported, for example `const layout: AppShellLayout = appShellLayouts[1];` (`"mobile-first"`). It has no `"use client"`: a Server Component can render it, and give it the elements of each part.

### `ModuleShell`

The header of a module of an app: the name of the module, the title of the current app, its description and the main action of the page.

```tsx
import { ModuleShell } from "@toraline.tech/ui";
import type { ModuleApp } from "@toraline.tech/ui";

const apps: ModuleApp[] = [
  { href: "/juno/catalog", label: "Catalog", description: "The products and their prices." },
  { href: "/juno/stock", label: "Stock", description: "What is in the store today." },
];

<ModuleShell moduleLabel="Juno management" apps={apps} currentPath={pathname} actions={<Button>New product</Button>}>
  {children}
</ModuleShell>
```

| Prop | Values | Meaning |
|---|---|---|
| `moduleLabel` | Text | The name of the module, in small capital letters above the title |
| `apps` | A list of `ModuleApp` | The apps of the module that the person may see. An app has `href`, `label` and `description`. The app decides which ones: Intraweb filters its apps by the permissions of the user. Empty: the message `labels.noAccess` is shown in the place of the module |
| `currentPath` | Text | The path of the page the person is on. The first app whose address is it, or is above it, is the current one: its `label` is the title and its `description` the line under it. No app current: the title is `moduleLabel`, with no description |
| `actions` | Elements | The main action of the page, at the right of the title. On a screen narrower than 768 pixels: under the title, one under the other, as wide as the page |
| `labels` | An object | The text: `noAccess(moduleLabel)` ("You do not have access to Juno management. Talk to the management if you think it is a mistake."). When missing: the English default |
| `children` | Elements | The content of the page, under the header |

- The title is an `<h1>`. The apps themselves are in the side menu, not here.
- With no app in `apps`, a box with `labels.noAccess` is rendered in the place of the header and the content, as Intraweb does for a user without the permissions of the module.
- Main native element: the outermost `<div>`, in both states. `className`, every other prop and `ref` go to it. The inner parts have `data-slot`: `header`, `titles`, `module`, `title`, `description`, `actions`; the box without access has `data-slot="no-access"`.
- The types `ModuleShellProps`, `ModuleShellLabels` and `ModuleApp` are exported. It has no `"use client"`.

### `TopBar`

The bar at the top of a page on a small screen: the names of the current module and page, and the actions of the app at the right.

```tsx
import { TopBar } from "@toraline.tech/ui";

<TopBar moduleLabel="Juno management" pageLabel="Catalog" action={<NotificationBell />} />
```

An inside page of a mobile-first app has the back arrow, the name of the page and the three dots:

```tsx
import { Ellipsis } from "lucide-react";
import Link from "next/link";
import { IconButton, TopBar } from "@toraline.tech/ui";

<TopBar
  back={{ label: "Back to Library", href: "/library" }}
  linkComponent={Link}
  pageLabel="Karma Police"
  action={<IconButton icon={Ellipsis} aria-label="More actions" />}
/>
```

| Prop | Values | Meaning |
|---|---|---|
| `moduleLabel` | Text | The name of the current module, in small capital letters above the name of the page. It is not shown when it is the same text as `pageLabel` |
| `pageLabel` | Text | The name of the current page. A main page of a mobile-first app can leave it out: the buttons stay at their places |
| `action` | Elements | What the app puts at the right, for example the bell of the notifications and the picture of the person. Several buttons are in a row, 4 pixels apart |
| `leading` | Elements | What the app puts at the left, for example a button that opens a panel. Not shown when `back` is given |
| `back` | `{ label, href }` or `{ label, onClick }` | The back arrow at the left of an inside page. With `href` it is a link, with only `onClick` a `<button>`. `label` is its name for a screen reader, for example `"Back to Library"`. It has the look of a ghost IconButton of 40 pixels, and its arrow turns in a right-to-left page |
| `linkComponent` | A component. Default `"a"` | The component that renders the link of `back`. A Next.js app gives the `Link` of `next/link` |

- It is a `<header>`, 56 pixels high, that stays at the top while the page scrolls. The texts are cut with three dots when the bar is too narrow.
- It has no breakpoint class: [`AppShell`](#appshell) hides it from 1024 pixels, where the side menu takes its place. Alone, it is shown at any width.
- Main native element: the `<header>`. `className`, every other prop and `ref` go to it. The inner parts have `data-slot`: `leading`, `back`, `titles`, `module`, `page`, `actions`.
- With `leading` or `back` the bar has 8 pixels at its left, the same as at its right. Without them it keeps its 16 pixels.
- The types `TopBarProps` and `TopBarBack` are exported. It has no `"use client"`.

### `SkipLink`

The first link of a page, for a person who uses the keyboard: it is hidden until it has the focus, and a press on it moves the focus to the main element, past the menu.

```tsx
import { SkipLink, mainContentId } from "@toraline.tech/ui";

<SkipLink />
<main id={mainContentId} tabIndex={-1}>{children}</main>
```

| Prop | Values | Meaning |
|---|---|---|
| `href` | Text | The address of the link: `"#"` and the id of the main element. When missing: `"#main-content"`, the exported constant `mainContentId` with `"#"` before it |
| `labels` | An object | The text: `skipToContent` ("Skip to content"). When missing: the English default |

- At rest only a screen reader reads it. With the focus it is a button in the top left corner of the window, above everything else.
- A press moves the focus to the element whose id is in `href`, when the page has it, and the address of the page does not change. The element must be able to get the focus: [`AppShell`](#appshell) gives its `<main>` `tabIndex={-1}`. When the page has no such element, the press is a normal press on a link.
- Main native element: the `<a>`. `className`, every other prop and `ref` go to it.
- The types `SkipLinkProps` and `SkipLinkLabels` are exported, with the constant `mainContentId` (`"main-content"`). It has `"use client"`, because of the press; `mainContentId` and `defaultSkipLinkLabels` are in a file without it, so a Server Component can read them.

### `OfflineBanner`

The band that says the device has no connection, under the top bar of a page.

```tsx
import { OfflineBanner } from "@toraline.tech/ui";

<OfflineBanner offline={!isOnline} />
```

| Prop | Values | Meaning |
|---|---|---|
| `offline` | `true`, `false` | `true` when the device has no connection: the band is shown. `false`: nothing is rendered |
| `labels` | An object | The texts: `title` ("No connection: read only.") and `description` ("The data is from the last time each screen was opened; nothing can be saved until the internet is back."). When missing, or for each missing text: the English default |

- The app gives `offline`. How Intraweb writes it: `useIsOnline()` reads the online manager of React Query, which listens to the events `online` and `offline` of the browser, so the band and the queries agree. The library has no hook for it.
- It is a `<div role="status">`: a screen reader reads it when it appears, without taking the focus. The band has the warning colors, 16 pixels at the sides (24 from 768 pixels), and the title in the medium weight.
- Main native element: the `<div>`. `className`, every other prop and `ref` go to it. The title has `data-slot="title"`.
- The types `OfflineBannerProps` and `OfflineBannerLabels` are exported. It has no `"use client"`.

## License

MIT. The text is in the file [`LICENSE`](LICENSE). Copyright (c) 2023-2026 Toraline.

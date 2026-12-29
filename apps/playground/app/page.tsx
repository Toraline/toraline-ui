import { ThemeToggle } from "@toraline.tech/ui/theme";

/**
 * The test page. Every color, font, radius and shadow class here is a token class:
 * it comes from a level 2 token of the library or from a color this app added.
 * The other classes (spacing, size, layout) are standard Tailwind classes.
 */
export default function Page() {
  return (
    <main className="mx-auto max-w-2xl p-8">
      <h1 className="font-heading text-3xl font-bold text-brand">toraline-ui playground</h1>
      <p className="mt-4">
        This page tests the themes. Press the button to change the theme: light, dark, then
        paper, a theme of this app. Reload the page: it opens in the theme you chose.
      </p>
      <ThemeToggle className="mt-4" />
      <p className="mt-4">
        <a className="text-brand underline" href="/components">
          The components of the library
        </a>
      </p>
      <p className="mt-2">
        <a className="text-brand underline" href="/tab-nav">
          TabNav: tabs that are links to routes
        </a>
      </p>
      <p className="mt-2">
        <a className="text-brand underline" href="/forms-feedback">
          Forms and feedback: the form controls and the feedback components
        </a>
      </p>
      <p className="mt-2">
        <a className="text-brand underline" href="/overlays">
          Overlays: dialogs, side panels, menus, popovers and tooltips
        </a>
      </p>
      <p className="mt-2">
        <a className="text-brand underline" href="/data">
          The data components: DataTable, DataGrid, ListItem, DetailPanel
        </a>
      </p>
      <p className="mt-4 text-sm text-secondary">The components moved from the apps (OPS-7):</p>
      <p className="mt-2">
        <a className="text-brand underline" href="/app-shell">
          AppShell, ModuleShell, TopBar, SkipLink and OfflineBanner: the frame of a page of an app
        </a>
      </p>
      <p className="mt-2">
        <a className="text-brand underline" href="/action-bar">
          ActionBar: a bar of one or two actions fixed at the bottom of a page
        </a>
      </p>
      <p className="mt-2">
        <a className="text-brand underline" href="/card">
          Card: the plain box around one item
        </a>
      </p>
      <p className="mt-2">
        <a className="text-brand underline" href="/filter-builder">
          FilterBuilder: a button with a panel to build a filter from conditions
        </a>
      </p>
      <p className="mt-2">
        <a className="text-brand underline" href="/list-select">
          ListSelect and MultiSelectList: a select with the look of the library, and a list of checkboxes with a search field
        </a>
      </p>
      <p className="mt-2">
        <a className="text-brand underline" href="/login-form">
          LoginForm: the form of a login page
        </a>
      </p>
      <p className="mt-2">
        <a className="text-brand underline" href="/markdown">
          Markdown and MarkdownEditor: Markdown text rendered, and its editor
        </a>
      </p>
      <p className="mt-2">
        <a className="text-brand underline" href="/month-calendar">
          MonthCalendar: the month calendar, the grid and the list of the phone
        </a>
      </p>
      <p className="mt-2">
        <a className="text-brand underline" href="/pagination">
          Pagination: the page controls of a list that is not a table
        </a>
      </p>
      <p className="mt-2">
        <a className="text-brand underline" href="/record-detail">
          RecordDetail, RecordDetailActions, ListWithDetail and BackToListLink: the detail of a record next to its table
        </a>
      </p>
      <p className="mt-2">
        <a className="text-brand underline" href="/reorder">
          MoveButtons, DragHandle and useDragReorder: reorder the rows of a list
        </a>
      </p>
      <p className="mt-2">
        <a className="text-brand underline" href="/sidebar">
          Sidebar, NavTree and NavLink: the side menu of a desktop app, open and closed
        </a>
      </p>
      <p className="mt-2">
        <a className="text-brand underline" href="/file-upload">
          FileUpload: a form control that takes one file
        </a>
      </p>
      <p className="mt-2">
        <a className="text-brand underline" href="/photo-picker">
          PhotoPicker: small photos that choose the main photo, with 20 photos
        </a>
      </p>
      <p className="mt-2">
        <a className="text-brand underline" href="/photo-tile">
          PhotoTile and AddPhotoTile: the photos of an item, and a tile that adds a photo
        </a>
      </p>
      <p className="mt-2">
        <a className="text-brand underline" href="/skeleton">
          Skeleton, SkeletonValue and SkeletonGroup: the gray shapes shown while content loads
        </a>
      </p>
      <p className="mt-2">
        <a className="text-brand underline" href="/steps">
          Steps: which step of a task is open
        </a>
      </p>
      <p className="mt-2">
        <a className="text-brand underline" href="/document-row">
          DocumentRow: a document in a list, with its status, who acts next and what went wrong
        </a>
      </p>
      <p className="mt-2">
        <a className="text-brand underline" href="/issue-message">
          IssueMessage: what is wrong with one thing, why, and how to fix it
        </a>
      </p>
      <p className="mt-2">
        <a className="text-brand underline" href="/state-message">
          StateMessage: one line that says the state of a list, loading, empty or failed
        </a>
      </p>
      <p className="mt-2">
        <a className="text-brand underline" href="/tag-badge">
          TagBadge: a tag with a name and a dot in the color the app chooses
        </a>
      </p>
      <p className="mt-2">
        <a className="text-brand underline" href="/user-menu">
          Avatar and UserMenu: the avatar of a person, and the menu of the person who is signed in
        </a>
      </p>

      <section className="mt-6 rounded-xl border border-default bg-surface p-4 shadow-card">
        <h2 className="font-heading text-xl font-bold">A card</h2>
        <p className="mt-2">Its colors, border, radius and shadow come from level 2 tokens.</p>
        <p className="mt-2">
          The headings use the font Poppins and the text uses the font Inter: the default fonts
          of the library. This app loads them with <code className="font-mono">next/font</code>.
          In the theme <code className="font-mono">paper</code> the headings use the font
          Fraunces, which this app sets as <code className="font-mono">--font-heading</code>{" "}
          through the theme function.
        </p>
        <p className="mt-2 text-tertiary">
          This text uses the class <code className="font-mono">text-tertiary</code>.
        </p>
      </section>

      <ul className="mt-6 flex flex-wrap gap-3">
        <li className="rounded-md bg-primary px-3 py-1 text-inverse">bg-primary</li>
        <li className="rounded-md bg-error px-3 py-1 text-error">bg-error</li>
        <li className="rounded-md bg-success px-3 py-1 text-success">bg-success</li>
        <li className="rounded-md bg-surface px-3 py-1">bg-surface</li>
        <li data-testid="promo" className="rounded-md bg-promo px-3 py-1 text-on-promo">
          bg-promo, a color this app added
        </li>
      </ul>
    </main>
  );
}

import { useEffect, useState } from "react";
import type { ComponentProps } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
  ArrowLeftRight,
  Banknote,
  Bell,
  CircleUserRound,
  Copy,
  Download,
  Info,
  LogOut,
  Pencil,
  PiggyBank,
  Plus,
  Printer,
  Receipt,
  RefreshCw,
  Settings,
  Trash2,
  TrendingUp,
  Wallet,
  X,
} from "lucide-react";
import {
  ActionMenu,
  AppShell,
  Button,
  Card,
  DataGrid,
  EmptyState,
  Field,
  IconButton,
  ListItem,
  Pagination,
  ProgressBar,
  Select,
  Sidebar,
  Skeleton,
  SkeletonGroup,
  SplitButton,
  StatCard,
  StatusBadge,
  Tabs,
  Tooltip,
  TopBar,
  UserMenu,
} from "@toraline.tech/ui";
import type { DataGridColumn, TabItem, UserMenuItem } from "@toraline.tech/ui";
import {
  accountOptions,
  accounts,
  balanceByDay,
  categories,
  categoriesTotal,
  currentPath,
  financeSections,
  periods,
  transactionStatusBadge,
  transactionTypeLabel,
  transactions,
  weeks,
} from "./finance-dashboard-data";
import type { Transaction, TransactionType } from "./finance-dashboard-data";

/** The state of the page: with data, while the data loads, or with no transaction. */
type PageState = "data" | "loading" | "empty";

/** The catalog has no routes: a press on a link does nothing. A Next.js app gives the Link of "next/link". */
function StaticLink(anchorProps: ComponentProps<"a">) {
  return <a {...anchorProps} onClick={(event) => event.preventDefault()} />;
}

/** The logo of the app: a coin, drawn with the color of the text. */
function Logo({
  className,
  "aria-hidden": ariaHidden,
}: {
  className?: string;
  "aria-hidden"?: boolean | "true" | "false";
}) {
  return (
    <svg viewBox="0 0 32 32" fill="currentColor" className={className} aria-hidden={ariaHidden}>
      <path d="M16 2a14 14 0 1 0 0 28 14 14 0 0 0 0-28zm0 4a10 10 0 1 1 0 20 10 10 0 0 1 0-20z" />
      <path d="M14 9h4v3h3v3h-7v2h7v3h-3v3h-4v-3h-3v-3h7v-2h-7V12h3z" />
    </svg>
  );
}

/** The menu of the person at the top right. The links go to a part of this page, so a press does not leave the story. */
const userItems: UserMenuItem[] = [
  { key: "account", label: "My account", href: "#account", icon: CircleUserRound },
  { key: "settings", label: "Settings", href: "#settings", icon: Settings },
  { key: "sign-out", label: "Sign out", icon: LogOut, onSelect: () => undefined, dividerBefore: true },
];

/** The tabs of the filter by type. "all" shows every transaction. */
const typeTabs: TabItem<"all" | TransactionType>[] = [
  { id: "all", label: "All" },
  { id: "income", label: "Income" },
  { id: "expense", label: "Expenses" },
  { id: "transfer", label: "Transfers" },
];

/** How many accounts one page of the list "Accounts" shows. */
const accountsPerPage = 4;

/** Writes cents as the app writes money: "−R$ 1.234,56". Only the total of the table needs it; every other amount is text in the data. */
function moneyOf(cents: number): string {
  const sign = cents < 0 ? "−" : "";
  const whole = Math.floor(Math.abs(cents) / 100);
  const fraction = String(Math.abs(cents) % 100).padStart(2, "0");
  const thousands = String(whole).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `${sign}R$ ${thousands},${fraction}`;
}

/** The heading of a card of the page. */
const cardTitleClass = "font-heading text-base/6 font-medium text-primary";

/** The small text in capital letters above a title. */
const overlineClass = "font-heading text-xs/4 font-medium tracking-[0.05em] text-secondary uppercase";

/* The charts. Each one is an inline SVG drawn by hand: the library has no Chart component (a gap). */

/** The line of the balance over the month. The y axis goes from the lowest to the highest value of the data. */
function BalanceLineChart() {
  const width = 600;
  const height = 220;
  const left = 56;
  const right = 12;
  const top = 12;
  const bottom = 28;
  const min = Math.min(...balanceByDay);
  const max = Math.max(...balanceByDay);
  const x = (index: number) => left + (index * (width - left - right)) / (balanceByDay.length - 1);
  const y = (value: number) => top + ((max - value) * (height - top - bottom)) / (max - min);
  const points = balanceByDay.map((value, index) => `${x(index).toFixed(1)},${y(value).toFixed(1)}`);
  const line = `M${points.join(" L")}`;
  const area = `${line} L${x(balanceByDay.length - 1).toFixed(1)},${height - bottom} L${left},${height - bottom} Z`;
  const gridValues = [min, (min + max) / 2, max];
  const dayTicks = [0, 7, 14, 21, 29];
  const first = balanceByDay[0] ?? 0;
  const last = balanceByDay.at(-1) ?? 0;

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label={`The balance of every account over November 2026: from R$ ${first} on day 1 to R$ ${last} on day 30, lowest R$ ${min}, highest R$ ${max}.`}
      className="h-auto w-full font-body"
    >
      <title>Balance over the month</title>
      {gridValues.map((value) => (
        <g key={value}>
          <line
            x1={left}
            x2={width - right}
            y1={y(value)}
            y2={y(value)}
            className="stroke-data-track"
            strokeWidth="1"
          />
          <text x={left - 8} y={y(value) + 4} textAnchor="end" className="fill-current text-[11px] text-secondary">
            {Math.round(value / 1000)}k
          </text>
        </g>
      ))}
      {dayTicks.map((index) => (
        <text
          key={index}
          x={x(index)}
          y={height - 8}
          textAnchor="middle"
          className="fill-current text-[11px] text-secondary"
        >
          {index + 1}
        </text>
      ))}
      <path d={area} className="fill-data-1 opacity-15" />
      <path d={line} className="fill-none stroke-data-1" strokeWidth="2.5" strokeLinejoin="round" />
      <circle cx={x(balanceByDay.length - 1)} cy={y(last)} r="4" className="fill-data-1" />
    </svg>
  );
}

/** The bars of the income and the expenses of each week. */
function WeeklyBarChart() {
  const width = 360;
  const height = 220;
  const left = 40;
  const right = 12;
  const top = 12;
  const bottom = 28;
  const max = 8000;
  const groupWidth = (width - left - right) / weeks.length;
  const barWidth = groupWidth * 0.28;
  const y = (value: number) => top + ((max - value) * (height - top - bottom)) / max;
  const summary = weeks
    .map((week) => `${week.label}: income R$ ${week.income}, expenses R$ ${week.expenses}`)
    .join("; ");

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label={`Income and expenses by week of November 2026. ${summary}.`}
      className="h-auto w-full font-body"
    >
      <title>Income and expenses by week</title>
      {[0, max / 2, max].map((value) => (
        <g key={value}>
          <line
            x1={left}
            x2={width - right}
            y1={y(value)}
            y2={y(value)}
            className="stroke-data-track"
            strokeWidth="1"
          />
          <text x={left - 8} y={y(value) + 4} textAnchor="end" className="fill-current text-[11px] text-secondary">
            {value / 1000}k
          </text>
        </g>
      ))}
      {weeks.map((week, index) => {
        const center = left + groupWidth * index + groupWidth / 2;
        return (
          <g key={week.label}>
            <rect
              x={center - barWidth - 2}
              y={y(week.income)}
              width={barWidth}
              height={y(0) - y(week.income)}
              rx="3"
              className="fill-data-1"
            />
            <rect
              x={center + 2}
              y={y(week.expenses)}
              width={barWidth}
              height={y(0) - y(week.expenses)}
              rx="3"
              className="fill-data-3"
            />
            <text
              x={center}
              y={height - 8}
              textAnchor="middle"
              className="fill-current text-[11px] text-secondary"
            >
              {week.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

/** The donut of the spending by category: one arc for each category, drawn on a circle of 100 units. */
function CategoryDonutChart() {
  let start = 0;
  const arcs = categories.map((category) => {
    const percent = (category.amount / categoriesTotal) * 100;
    const arc = { ...category, percent, start };
    start += percent;
    return arc;
  });
  const summary = arcs.map((arc) => `${arc.name} ${Math.round(arc.percent)}%`).join(", ");

  return (
    <svg
      viewBox="0 0 160 160"
      role="img"
      aria-label={`Spending by category in November 2026: ${summary}.`}
      className="size-40 shrink-0"
    >
      <title>Spending by category</title>
      <circle cx="80" cy="80" r="60" className="fill-none stroke-data-track" strokeWidth="22" />
      {arcs.map((arc) => (
        <circle
          key={arc.name}
          cx="80"
          cy="80"
          r="60"
          pathLength="100"
          strokeDasharray={`${arc.percent} ${100 - arc.percent}`}
          strokeDashoffset={-arc.start}
          transform="rotate(-90 80 80)"
          className={`fill-none ${arc.fillClass}`}
          strokeWidth="22"
        />
      ))}
    </svg>
  );
}

/** The legend of a chart: a colored dot and a name for each series. The library has no Legend component (a gap). */
function ChartLegend({ items }: { items: { name: string; dotClass: string; value?: string }[] }) {
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-secondary">
      {items.map((item) => (
        <li key={item.name} className="flex items-center gap-2">
          <span aria-hidden="true" className={`size-2.5 shrink-0 rounded-full ${item.dotClass}`} />
          <span>{item.name}</span>
          {item.value ? <span className="font-medium text-primary tabular-nums">{item.value}</span> : null}
        </li>
      ))}
    </ul>
  );
}

/** The gray shapes of the 4 key numbers. */
function SummarySkeleton() {
  return (
    <SkeletonGroup label="Loading the key numbers." className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      {[1, 2, 3, 4].map((card) => (
        <div key={card} className="flex flex-col gap-3 rounded-lg bg-surface p-4 shadow-card md:rounded-xl md:p-5">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-8 w-40" />
          <Skeleton className="h-4 w-24" />
        </div>
      ))}
    </SkeletonGroup>
  );
}

/** The gray shape of one chart, in a card. */
function ChartSkeleton({ title, label }: { title: string; label: string }) {
  return (
    <Card as="section" variant="strong" className="flex flex-col gap-4">
      <h2 className={cardTitleClass}>{title}</h2>
      <SkeletonGroup label={label}>
        <Skeleton className="h-52 w-full" />
      </SkeletonGroup>
    </Card>
  );
}

/** The gray shapes of a list of rows: an icon and two lines each. */
function ListSkeleton({ label, rows }: { label: string; rows: number }) {
  return (
    <SkeletonGroup label={label} className="flex flex-col gap-3">
      {Array.from({ length: rows }, (_, index) => (
        <div key={index} className="flex items-center gap-3">
          <Skeleton className="size-10 rounded-[10px]" />
          <div className="flex flex-1 flex-col gap-1.5">
            <Skeleton className="h-4 w-48 max-w-full" />
            <Skeleton className="h-3 w-32 max-w-full" />
          </div>
          <Skeleton className="h-4 w-20" />
        </div>
      ))}
    </SkeletonGroup>
  );
}

/** The columns of the table of transactions. */
const transactionColumns: DataGridColumn<Transaction>[] = [
  {
    id: "date",
    header: "Date",
    cell: (transaction) => transaction.date,
    sortValue: (transaction) => transaction.date,
  },
  {
    id: "description",
    header: "Description",
    cell: (transaction) => <span className="font-medium text-primary">{transaction.description}</span>,
    sortValue: (transaction) => transaction.description,
    searchValue: (transaction) => transaction.description,
    required: true,
  },
  {
    id: "category",
    header: "Category",
    cell: (transaction) => transaction.category,
    sortValue: (transaction) => transaction.category,
    searchValue: (transaction) => transaction.category,
  },
  {
    id: "account",
    header: "Account",
    cell: (transaction) => accounts.find((account) => account.id === transaction.accountId)?.name ?? "—",
    sortValue: (transaction) => accounts.find((account) => account.id === transaction.accountId)?.name ?? null,
  },
  {
    id: "type",
    header: "Type",
    cell: (transaction) => transactionTypeLabel[transaction.type],
    sortValue: (transaction) => transactionTypeLabel[transaction.type],
  },
  {
    id: "amount",
    header: "Amount",
    align: "right",
    cell: (transaction) => <span className="whitespace-nowrap tabular-nums">{transaction.amountText}</span>,
    sortValue: (transaction) => transaction.amount,
    footer: (rows) => (
      <span className="font-medium whitespace-nowrap text-primary tabular-nums">
        {moneyOf(rows.reduce((sum, transaction) => sum + transaction.amount, 0))}
      </span>
    ),
  },
  {
    id: "status",
    header: "Status",
    cell: (transaction) => {
      const badge = transactionStatusBadge[transaction.status];
      return <StatusBadge label={badge.label} variant={badge.variant} dot />;
    },
    sortValue: (transaction) => transactionStatusBadge[transaction.status].label,
  },
];

/** The whole page: the shell, the header, the alert, the key numbers, the charts, the accounts and the transactions. */
function FinanceDashboardPage({ state }: { state: PageState }) {
  const [periodId, setPeriodId] = useState(periods[0]?.id ?? "");
  const [accountId, setAccountId] = useState("");
  const [typeTab, setTypeTab] = useState<"all" | TransactionType>("all");
  const [accountsPage, setAccountsPage] = useState(1);
  // The text of the toast, or null while there is none.
  const [toast, setToast] = useState<string | null>(null);

  // The toast goes away by itself after 6 seconds.
  useEffect(() => {
    if (toast === null) {
      return;
    }
    const timer = window.setTimeout(() => setToast(null), 6000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const period = periods.find((item) => item.id === periodId) ?? periods[0];
  const visibleTransactions =
    state === "empty"
      ? []
      : transactions.filter(
          (transaction) =>
            (accountId === "" || transaction.accountId === accountId) &&
            (typeTab === "all" || transaction.type === typeTab),
        );
  const accountsPageCount = Math.ceil(accounts.length / accountsPerPage);
  const visibleAccounts = accounts.slice((accountsPage - 1) * accountsPerPage, accountsPage * accountsPerPage);

  const appActions = (
    <>
      <Tooltip label="Notifications" side="top">
        <IconButton icon={Bell} size="sm" aria-label="Notifications" />
      </Tooltip>
      <UserMenu name="Marina Costa" description="Finance manager" items={userItems} linkComponent={StaticLink} />
    </>
  );

  const sidebar = (
    <Sidebar
      sections={financeSections}
      currentPath={currentPath}
      linkComponent={StaticLink}
      logo={Logo}
      footer={(open) => (
        <UserMenu
          name="Marina Costa"
          description="Finance manager"
          items={userItems}
          linkComponent={StaticLink}
          showName={open}
        />
      )}
    />
  );

  const topBar = (
    <TopBar moduleLabel="Finance" pageLabel="Dashboard" action={<div className="flex items-center gap-1">{appActions}</div>} />
  );

  const transactionsToolbar = (
    <div className="flex flex-wrap items-end gap-3">
      <Field label="Account" className="min-w-48">
        <Select
          size="sm"
          options={accountOptions}
          value={accountId}
          onChange={(event) => setAccountId(event.target.value)}
        />
      </Field>
      <Tabs tabs={typeTabs} value={typeTab} onChange={setTypeTab} aria-label="Type of transaction" />
    </div>
  );

  return (
    <AppShell sidebar={sidebar} topBar={topBar}>
      {/* PageHeader is a gap: the title, the subtitle and the actions are written by hand. */}
      <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="space-y-1">
          <p className={overlineClass}>Finance</p>
          <h1 className="font-heading text-2xl/8 font-semibold text-primary">Dashboard</h1>
          <p className="text-secondary">
            Period: {period?.from} to {period?.to}. {accounts.length} accounts.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <SplitButton
            onClick={() => setToast("Transaction saved.")}
            menuLabel="More ways to add"
            items={[
              {
                label: "New transfer",
                icon: <ArrowLeftRight className="size-4" />,
                onSelect: () => setToast("Transfer saved."),
              },
              { label: "New income", icon: <Banknote className="size-4" />, onSelect: () => setToast("Income saved.") },
            ]}
          >
            New transaction
          </SplitButton>
          <ActionMenu
            trigger="button"
            aria-label="More actions of the dashboard"
            items={[
              { key: "export", label: "Export CSV", icon: Download, onSelect: () => setToast("The export started.") },
              { key: "print", label: "Print", icon: Printer, onSelect: () => setToast("Sent to the printer.") },
              { key: "sync", label: "Sync the accounts", icon: RefreshCw, onSelect: () => setToast("Sync started.") },
            ]}
          >
            More
          </ActionMenu>
        </div>
      </header>

      {/* Alert is a gap: a box with role="status", written by hand. */}
      <div
        role="status"
        className="flex flex-col gap-3 rounded-lg border border-info bg-info px-4 py-3 text-sm text-info md:flex-row md:items-center md:justify-between"
      >
        <p>
          <span className="font-medium">The credit card did not sync since 2026-11-26.</span> The balance and the
          transactions of that account may be out of date.
        </p>
        <Button variant="secondary" size="sm" icon={RefreshCw} onClick={() => setToast("Sync started.")}>
          Sync now
        </Button>
      </div>

      <section className="flex flex-col gap-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 className="font-heading text-lg/7 font-medium text-primary">Summary</h2>
          {/* DateRangePicker is a gap: a Select of periods inside Field. */}
          <Field label="Period" className="min-w-44">
            <Select
              size="sm"
              options={periods.map((item) => ({ value: item.id, label: item.label }))}
              value={periodId}
              onChange={(event) => setPeriodId(event.target.value)}
            />
          </Field>
        </div>
        {state === "loading" ? (
          <SummarySkeleton />
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Balance of every account"
              value="R$ 24.735,70"
              icon={Wallet}
              tone="tinted"
              trend={{ direction: "up", value: "4,2%", comparison: "vs. October" }}
            />
            <StatCard
              label="Income of the period"
              value="R$ 11.120,00"
              icon={TrendingUp}
              trend={{ direction: "up", value: "12%", comparison: "vs. October" }}
            />
            <StatCard
              label="Expenses of the period"
              value="R$ 7.839,45"
              icon={Receipt}
              trend={{ direction: "up", value: "3%", comparison: "vs. October", upIsGood: false }}
            />
            <StatCard
              label="Savings"
              value="R$ 12.300,00"
              icon={PiggyBank}
              progress={{ value: 12300, max: 20000, label: "Goal of R$ 20.000,00", tone: "success" }}
            />
          </div>
        )}
      </section>

      <div className="grid gap-4 xl:grid-cols-3">
        {state === "loading" ? (
          <>
            <div className="xl:col-span-2">
              <ChartSkeleton title="Balance over the month" label="Loading the balance over the month." />
            </div>
            <ChartSkeleton title="Income and expenses by week" label="Loading the income and the expenses by week." />
          </>
        ) : (
          <>
            <Card as="section" variant="strong" className="flex flex-col gap-4 xl:col-span-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className={cardTitleClass}>Balance over the month</h2>
                <ChartLegend items={[{ name: "Balance", dotClass: "bg-data-1" }]} />
              </div>
              <BalanceLineChart />
            </Card>
            <Card as="section" variant="strong" className="flex flex-col gap-4">
              <h2 className={cardTitleClass}>Income and expenses by week</h2>
              <WeeklyBarChart />
              <ChartLegend
                items={[
                  { name: "Income", dotClass: "bg-data-1" },
                  { name: "Expenses", dotClass: "bg-data-3" },
                ]}
              />
            </Card>
          </>
        )}
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <Card as="section" variant="strong" className="flex flex-col gap-4">
          <div className="flex items-center gap-1">
            <h2 className={cardTitleClass}>Spending by category</h2>
            <Tooltip label="The expenses of the period. Transfers between accounts are not counted." side="top">
              <IconButton icon={Info} size="sm" aria-label="What this block counts" />
            </Tooltip>
          </div>
          {state === "loading" ? (
            <ListSkeleton label="Loading the spending by category." rows={4} />
          ) : (
            <>
              <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
                <CategoryDonutChart />
                <div className="flex flex-col gap-2">
                  <p className="text-sm text-secondary">Expenses of the period</p>
                  <p className="font-heading text-2xl/8 font-semibold text-primary tabular-nums">R$ 5.635,75</p>
                  <ChartLegend
                    items={categories.map((category) => ({
                      name: category.name,
                      dotClass: category.dotClass,
                      value: `${Math.round((category.amount / categoriesTotal) * 100)}%`,
                    }))}
                  />
                </div>
              </div>
              <ul className="flex flex-col gap-3">
                {categories.map((category) => (
                  <li key={category.name}>
                    <ProgressBar
                      label={category.name}
                      value={category.amount}
                      max={categoriesTotal}
                      valueText={category.amountText}
                    />
                  </li>
                ))}
              </ul>
            </>
          )}
        </Card>

        <Card as="section" variant="strong" className="flex flex-col gap-4">
          <h2 className={cardTitleClass}>Accounts</h2>
          {state === "loading" ? (
            <ListSkeleton label="Loading the accounts." rows={accountsPerPage} />
          ) : (
            <>
              <p className="text-sm text-secondary">A press on an account filters the transactions by it.</p>
              <ul className="-mx-4">
                {visibleAccounts.map((account) => (
                  <li key={account.id} className="border-t border-default">
                    <ListItem
                      title={account.name}
                      meta={`${account.bank} · ${account.ending}`}
                      value={account.balance}
                      status={<StatusBadge label={account.status.label} variant={account.status.variant} dot />}
                      icon={account.icon}
                      selected={accountId === account.id}
                      onClick={() => setAccountId(accountId === account.id ? "" : account.id)}
                    />
                  </li>
                ))}
              </ul>
              <Pagination
                page={accountsPage}
                pageCount={accountsPageCount}
                onPageChange={setAccountsPage}
                labels={{ navigation: "Pages of the accounts" }}
                className="mt-auto"
              />
            </>
          )}
        </Card>
      </div>

      <Card as="section" variant="strong" className="flex flex-col gap-4">
        <h2 className={cardTitleClass}>Last transactions</h2>
        {state === "loading" ? (
          <ListSkeleton label="Loading the transactions." rows={5} />
        ) : state === "empty" ? (
          <EmptyState
            icon={Receipt}
            title="No transaction in this period"
            action={
              <Button icon={Plus} onClick={() => setToast("Transaction saved.")}>
                New transaction
              </Button>
            }
          >
            The transactions of {period?.from} to {period?.to} are shown here after the first one is added or
            synced.
          </EmptyState>
        ) : (
          <DataGrid
            caption="Last transactions"
            columns={transactionColumns}
            rows={visibleTransactions}
            getRowKey={(transaction) => transaction.id}
            getRowLabel={(transaction) => `${transaction.description} on ${transaction.date}`}
            search={{ placeholder: "Search the transactions" }}
            toolbar={transactionsToolbar}
            pageSize={10}
            defaultState={{ sort: { columnId: "date", descending: true } }}
            emptyMessage="No transaction with these filters."
            locale="en"
            rowActions={(transaction) => (
              <ActionMenu
                aria-label={`Actions of ${transaction.description} on ${transaction.date}`}
                items={[
                  { key: "edit", label: "Edit", icon: Pencil, onSelect: () => setToast("Transaction saved.") },
                  { key: "copy", label: "Duplicate", icon: Copy, onSelect: () => setToast("Transaction duplicated.") },
                  { key: "delete", label: "Delete", icon: Trash2, onSelect: () => setToast("Transaction deleted.") },
                ]}
              />
            )}
          />
        )}
      </Card>

      {/* Toast is a gap: a box with role="status" at the bottom right, written by hand. The region is always on the page, so a screen reader hears the text when it appears. */}
      <div role="status" className="pointer-events-none fixed right-4 bottom-4 z-40 flex justify-end">
        {toast !== null ? (
          <div className="pointer-events-auto flex items-center gap-3 rounded-lg bg-tooltip px-4 py-3 text-sm font-medium text-inverse shadow-lg">
            <span>{toast}</span>
            <button
              type="button"
              aria-label="Close the message"
              className="rounded-md p-0.5 text-inverse hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current"
              onClick={() => setToast(null)}
            >
              <X aria-hidden="true" className="size-4" />
            </button>
          </div>
        ) : null}
      </div>
    </AppShell>
  );
}

/**
 * An example page: the finance dashboard of a person, built only with the
 * components the library has today. The frame is AppShell with a Sidebar and
 * a TopBar; the page has a header with quick actions, an alert, 4 key numbers
 * (StatCard), 3 charts, the spending by category (ProgressBar), the accounts
 * (ListItem with Pagination) and the last transactions (DataGrid with a filter
 * by account and by type). The state lives in the story: no network, no router.
 *
 * Gaps: parts with no component
 * - PageHeader: a `<header>` with an overline, an `<h1>`, a subtitle and the actions, with token classes.
 * - Heading, Text: plain `<h2>` and `<p>` with token classes.
 * - DateRangePicker: a Select of periods inside Field.
 * - Chart: 3 inline SVGs drawn by hand (a line, bars, a donut), with `role="img"`, an aria-label and a `<title>`, and token classes for the strokes and the fills.
 * - Legend: a `<ul>` with a colored dot and a name for each series.
 * - Alert: a box with `role="status"` and the token classes `border-info bg-info text-info`.
 * - Toast: a box with `role="status"` at the bottom right, shown after a press on a quick action, with a close button.
 * - Combobox: not built; the filter by account is a Select.
 */
const meta = {
  title: "Pages/FinanceDashboard",
  component: FinanceDashboardPage,
  args: { state: "data" },
  argTypes: {
    state: { control: "inline-radio", options: ["data", "loading", "empty"] },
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
} satisfies Meta<typeof FinanceDashboardPage>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The page with data. The story presses "New transaction" by itself, so the toast is shown at the bottom right. */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "New transaction" }));
    await expect(canvas.getByText("Transaction saved.")).toBeVisible();
  },
};

/** While the data loads: the key numbers, the charts, the categories, the accounts and the transactions are gray shapes (Skeleton). The frame, the header and the alert stay. */
export const Loading: Story = {
  args: { state: "loading" },
};

/** No transaction in the period: the block "Last transactions" shows an EmptyState with the action "New transaction". The other blocks keep their data. */
export const Empty: Story = {
  args: { state: "empty" },
};

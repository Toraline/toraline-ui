import {
  ArrowLeftRight,
  ChartColumn,
  CreditCard,
  House,
  Landmark,
  PiggyBank,
  Settings,
  Wallet,
} from "lucide-react";
import type { IconComponent, NavSection, SelectOption, StatusBadgeVariant } from "@toraline.tech/ui";

/*
 * The sample data of the page "Pages/FinanceDashboard". Every name is made
 * up: no real person, no real company. Money and dates are text, as the app
 * would give them. The period is November 2026.
 */

/** The menu of the app: the finance module is the current one. */
export const financeSections: NavSection[] = [
  {
    id: "general",
    label: "General",
    items: [{ id: "home", href: "/", label: "Home", icon: House }],
  },
  {
    id: "finance",
    label: "Finance",
    items: [
      {
        id: "finance",
        href: "/finance",
        label: "Finance",
        icon: Wallet,
        children: [
          { href: "/finance/dashboard", label: "Dashboard" },
          { href: "/finance/transactions", label: "Transactions", badge: 3 },
          { href: "/finance/accounts", label: "Accounts" },
        ],
      },
      { id: "reports", href: "/reports", label: "Reports", icon: ChartColumn },
    ],
  },
  {
    id: "settings",
    label: "Settings",
    items: [{ id: "settings", href: "/settings", label: "Settings", icon: Settings }],
  },
];

export const currentPath = "/finance/dashboard";

/** One choice of the period chooser: the id, the text, and the first and last day. */
export type Period = {
  id: string;
  label: string;
  from: string;
  to: string;
};

export const periods: Period[] = [
  { id: "this-month", label: "This month", from: "2026-11-01", to: "2026-11-30" },
  { id: "last-month", label: "Last month", from: "2026-10-01", to: "2026-10-31" },
  { id: "quarter", label: "Last 3 months", from: "2026-09-01", to: "2026-11-30" },
  { id: "year", label: "This year", from: "2026-01-01", to: "2026-11-30" },
];

/** One account of the person, with its balance as text. */
export type Account = {
  id: string;
  name: string;
  bank: string;
  /** The last 4 digits of the account, shown after the bank. */
  ending: string;
  balance: string;
  icon: IconComponent;
  /** The state of the last sync of the account with the bank. */
  status: { label: string; variant: StatusBadgeVariant };
};

export const accounts: Account[] = [
  {
    id: "checking",
    name: "Main checking",
    bank: "Banco Aurora",
    ending: "4471",
    balance: "R$ 8.420,15",
    icon: Landmark,
    status: { label: "Synced", variant: "success" },
  },
  {
    id: "savings",
    name: "Savings",
    bank: "Banco Aurora",
    ending: "4472",
    balance: "R$ 12.300,00",
    icon: PiggyBank,
    status: { label: "Synced", variant: "success" },
  },
  {
    id: "card",
    name: "Credit card",
    bank: "Caixa Norte",
    ending: "9018",
    balance: "−R$ 1.284,90",
    icon: CreditCard,
    status: { label: "Sync failed", variant: "error" },
  },
  {
    id: "travel",
    name: "Travel fund",
    bank: "Caixa Norte",
    ending: "9020",
    balance: "R$ 2.150,00",
    icon: PiggyBank,
    status: { label: "Synced", variant: "success" },
  },
  {
    id: "wallet",
    name: "Cash wallet",
    bank: "Manual",
    ending: "—",
    balance: "R$ 140,00",
    icon: Wallet,
    status: { label: "Manual", variant: "neutral" },
  },
  {
    id: "joint",
    name: "Joint account",
    bank: "Banco Aurora",
    ending: "5530",
    balance: "R$ 3.010,45",
    icon: ArrowLeftRight,
    status: { label: "Sync pending", variant: "warning" },
  },
];

/** The choices of the filter by account: "" is every account. */
export const accountOptions: SelectOption[] = [
  { value: "", label: "All accounts" },
  ...accounts.map((account) => ({ value: account.id, label: account.name })),
];

export type TransactionType = "income" | "expense" | "transfer";

export type TransactionStatus = "paid" | "pending" | "scheduled" | "failed";

/** One transaction of the list. "amount" is in cents, for the sort and the total; "amountText" is what is shown. */
export type Transaction = {
  id: number;
  date: string;
  description: string;
  category: string;
  accountId: string;
  type: TransactionType;
  amount: number;
  amountText: string;
  status: TransactionStatus;
};

export const transactionStatusBadge: Record<TransactionStatus, { label: string; variant: StatusBadgeVariant }> = {
  paid: { label: "Paid", variant: "success" },
  pending: { label: "Pending", variant: "warning" },
  scheduled: { label: "Scheduled", variant: "info" },
  failed: { label: "Failed", variant: "error" },
};

export const transactionTypeLabel: Record<TransactionType, string> = {
  income: "Income",
  expense: "Expense",
  transfer: "Transfer",
};

type TransactionRow = [
  date: string,
  description: string,
  category: string,
  accountId: string,
  type: TransactionType,
  amount: number,
  amountText: string,
  status: TransactionStatus,
];

const transactionRows: TransactionRow[] = [
  ["2026-11-28", "Grocery store Verde", "Food", "card", "expense", -23490, "−R$ 234,90", "paid"],
  ["2026-11-28", "Transfer to savings", "Savings", "checking", "transfer", -100000, "−R$ 1.000,00", "paid"],
  ["2026-11-27", "Restaurant Sol", "Leisure", "card", "expense", -8650, "−R$ 86,50", "paid"],
  ["2026-11-26", "Freelance invoice 42", "Work", "checking", "income", 320000, "R$ 3.200,00", "pending"],
  ["2026-11-25", "Electricity bill", "Utilities", "checking", "expense", -21830, "−R$ 218,30", "paid"],
  ["2026-11-24", "Pharmacy Vida", "Health", "card", "expense", -6420, "−R$ 64,20", "paid"],
  ["2026-11-23", "Bus pass", "Transport", "wallet", "expense", -14000, "−R$ 140,00", "paid"],
  ["2026-11-22", "Streaming plan", "Leisure", "card", "expense", -3990, "−R$ 39,90", "failed"],
  ["2026-11-21", "Internet plan", "Utilities", "checking", "expense", -12990, "−R$ 129,90", "paid"],
  ["2026-11-20", "Bakery Trigo", "Food", "wallet", "expense", -2850, "−R$ 28,50", "paid"],
  ["2026-11-19", "Gym", "Health", "card", "expense", -11900, "−R$ 119,00", "paid"],
  ["2026-11-18", "Fuel station Norte", "Transport", "card", "expense", -25000, "−R$ 250,00", "paid"],
  ["2026-11-17", "Refund of the ticket", "Leisure", "checking", "income", 12000, "R$ 120,00", "paid"],
  ["2026-11-15", "Grocery store Verde", "Food", "card", "expense", -41275, "−R$ 412,75", "paid"],
  ["2026-11-14", "Water bill", "Utilities", "checking", "expense", -9840, "−R$ 98,40", "paid"],
  ["2026-11-12", "Dentist", "Health", "checking", "expense", -35000, "−R$ 350,00", "paid"],
  ["2026-11-10", "Transfer to travel fund", "Savings", "checking", "transfer", -50000, "−R$ 500,00", "paid"],
  ["2026-11-09", "Bookshop Página", "Leisure", "card", "expense", -7890, "−R$ 78,90", "paid"],
  ["2026-11-08", "Coffee Serra", "Food", "wallet", "expense", -1800, "−R$ 18,00", "paid"],
  ["2026-11-07", "Phone plan", "Utilities", "checking", "expense", -6990, "−R$ 69,90", "paid"],
  ["2026-11-05", "Salary of November", "Work", "checking", "income", 780000, "R$ 7.800,00", "paid"],
  ["2026-11-05", "Rent", "Housing", "checking", "expense", -230000, "−R$ 2.300,00", "paid"],
  ["2026-11-03", "Condominium fee", "Housing", "checking", "expense", -62000, "−R$ 620,00", "paid"],
  ["2026-11-02", "Market Bom Preço", "Food", "joint", "expense", -18760, "−R$ 187,60", "paid"],
  ["2026-11-30", "Credit card invoice", "Housing", "checking", "expense", -128490, "−R$ 1.284,90", "scheduled"],
  ["2026-11-30", "Car insurance", "Transport", "checking", "expense", -18900, "−R$ 189,00", "scheduled"],
];

export const transactions: Transaction[] = transactionRows.map(
  ([date, description, category, accountId, type, amount, amountText, status], index) => ({
    id: index + 1,
    date,
    description,
    category,
    accountId,
    type,
    amount,
    amountText,
    status,
  }),
);

/** The balance of every account at the end of each day of the month, in reais, for the line chart. */
export const balanceByDay: number[] = [
  19860, 19673, 19053, 19053, 24553, 24483, 24465, 24447, 24368, 23868, 23518, 23420, 23420, 23007, 22594, 22594,
  22714, 22464, 22345, 22317, 22187, 22147, 22007, 21943, 21724, 21724, 21638, 20403, 20403, 20403,
];

/** The income and the expenses of each week of the month, in reais, for the bar chart. */
export const weeks: { label: string; income: number; expenses: number }[] = [
  { label: "Week 1", income: 7800, expenses: 3177 },
  { label: "Week 2", income: 0, expenses: 598 },
  { label: "Week 3", income: 120, expenses: 1330 },
  { label: "Week 4", income: 3200, expenses: 1234 },
];

/** One category of spending, for the donut chart and the breakdown. "classes" are the token classes of its color. */
export type Category = {
  name: string;
  amount: number;
  amountText: string;
  /** The class of the arc and of the dot of the legend, and the one of the text of the percentage. */
  fillClass: string;
  dotClass: string;
};

export const categories: Category[] = [
  { name: "Housing", amount: 2920, amountText: "R$ 2.920,00", fillClass: "stroke-data-1", dotClass: "bg-data-1" },
  { name: "Food", amount: 882, amountText: "R$ 881,75", fillClass: "stroke-data-2", dotClass: "bg-data-2" },
  { name: "Transport", amount: 579, amountText: "R$ 579,00", fillClass: "stroke-data-3", dotClass: "bg-data-3" },
  { name: "Health", amount: 533, amountText: "R$ 533,20", fillClass: "stroke-data-warning", dotClass: "bg-data-warning" },
  { name: "Utilities", amount: 517, amountText: "R$ 516,50", fillClass: "stroke-data-success", dotClass: "bg-data-success" },
  { name: "Leisure", amount: 205, amountText: "R$ 205,30", fillClass: "stroke-data-neutral", dotClass: "bg-data-neutral" },
];

/** The total of the categories above, in reais: the "max" of each progress bar. */
export const categoriesTotal = categories.reduce((sum, category) => sum + category.amount, 0);

import {
  Beef,
  Cake,
  CircleHelp,
  CupSoda,
  Fish,
  Heart,
  House,
  Leaf,
  MessageSquare,
  Pizza,
  ReceiptText,
  Settings,
  Soup,
  UtensilsCrossed,
} from "lucide-react";
import type { IconComponent, NavSection } from "@toraline.tech/ui";

/*
 * The sample data of the page "Pages/FoodMenu": the menu of the app, the
 * categories, the products and the payment methods. Every name is made up.
 * Prices are in cents, so the page can add the lines of the invoice; the
 * page writes them as "R$ 32,00" with a function of its own.
 */

/** The address of the current page: the item "Food menu" of the menu is marked. */
export const foodMenuPath = "/menu";

/** The 7 items of the side menu, in one section. */
export const foodMenuSections: NavSection[] = [
  {
    id: "restaurant",
    label: "Restaurant",
    items: [
      { id: "dashboard", href: "/", label: "Dashboard", icon: House },
      { id: "menu", href: foodMenuPath, label: "Food menu", icon: UtensilsCrossed },
      { id: "orders", href: "/orders", label: "Orders", icon: ReceiptText },
      { id: "favorites", href: "/favorites", label: "Favorites", icon: Heart },
      { id: "messages", href: "/messages", label: "Messages", icon: MessageSquare },
      { id: "settings", href: "/settings", label: "Settings", icon: Settings },
      { id: "help", href: "/help", label: "Help", icon: CircleHelp },
    ],
  },
];

/** A category of the menu: one chip of the section "Explore categories". */
export type FoodCategory = {
  id: string;
  label: string;
  icon: IconComponent;
};

export const foodCategories: FoodCategory[] = [
  { id: "burger", label: "Burger", icon: Beef },
  { id: "pizza", label: "Pizza", icon: Pizza },
  { id: "salad", label: "Salad", icon: Leaf },
  { id: "sushi", label: "Sushi", icon: Fish },
  { id: "soup", label: "Soup", icon: Soup },
  { id: "dessert", label: "Dessert", icon: Cake },
  { id: "drinks", label: "Drinks", icon: CupSoda },
];

/** A product of the menu: one card of the grid. */
export type FoodProduct = {
  id: string;
  name: string;
  /** The id of its category. */
  category: string;
  /** The price today, in cents. */
  priceCents: number;
  /** The price before the discount, in cents. Missing when there is no discount. */
  oldPriceCents?: number;
  /** The average rating, from 0 to 5, with one decimal. */
  rating: number;
  /** How many people rated the product. */
  ratingCount: number;
  /** How many times the product was ordered: the order of the tab "Popular". */
  orders: number;
  /** The day the product entered the menu: the order of the tab "Recent". */
  addedOn: string;
};

export const foodProducts: FoodProduct[] = [
  {
    id: "classic-burger",
    name: "Classic burger",
    category: "burger",
    priceCents: 3200,
    oldPriceCents: 3800,
    rating: 4.8,
    ratingCount: 212,
    orders: 980,
    addedOn: "2026-03-12",
  },
  {
    id: "smoky-bacon",
    name: "Smoky bacon burger",
    category: "burger",
    priceCents: 3650,
    oldPriceCents: 4100,
    rating: 4.6,
    ratingCount: 148,
    orders: 730,
    addedOn: "2026-06-02",
  },
  {
    id: "garden-veggie",
    name: "Garden veggie burger",
    category: "burger",
    priceCents: 2990,
    rating: 4.4,
    ratingCount: 96,
    orders: 410,
    addedOn: "2026-09-18",
  },
  {
    id: "double-cheese",
    name: "Double cheese burger",
    category: "burger",
    priceCents: 3900,
    oldPriceCents: 4500,
    rating: 4.7,
    ratingCount: 175,
    orders: 860,
    addedOn: "2026-01-20",
  },
  {
    id: "chicken-crunch",
    name: "Chicken crunch burger",
    category: "burger",
    priceCents: 3350,
    rating: 4.3,
    ratingCount: 88,
    orders: 390,
    addedOn: "2026-11-05",
  },
  {
    id: "mini-burgers",
    name: "Three mini burgers",
    category: "burger",
    priceCents: 2800,
    oldPriceCents: 3200,
    rating: 4.5,
    ratingCount: 121,
    orders: 520,
    addedOn: "2026-10-14",
  },
  {
    id: "margherita",
    name: "Margherita pizza",
    category: "pizza",
    priceCents: 4200,
    oldPriceCents: 4800,
    rating: 4.9,
    ratingCount: 301,
    orders: 1240,
    addedOn: "2025-11-30",
  },
  {
    id: "four-cheese",
    name: "Four cheese pizza",
    category: "pizza",
    priceCents: 4600,
    rating: 4.6,
    ratingCount: 164,
    orders: 690,
    addedOn: "2026-05-22",
  },
  {
    id: "caesar-salad",
    name: "Caesar salad",
    category: "salad",
    priceCents: 2700,
    rating: 4.2,
    ratingCount: 74,
    orders: 300,
    addedOn: "2026-08-09",
  },
  {
    id: "salmon-roll",
    name: "Salmon roll, 8 pieces",
    category: "sushi",
    priceCents: 3800,
    oldPriceCents: 4200,
    rating: 4.7,
    ratingCount: 133,
    orders: 540,
    addedOn: "2026-07-01",
  },
  {
    id: "pumpkin-soup",
    name: "Pumpkin soup",
    category: "soup",
    priceCents: 2200,
    rating: 4.1,
    ratingCount: 41,
    orders: 150,
    addedOn: "2026-04-15",
  },
  {
    id: "chocolate-cake",
    name: "Chocolate cake slice",
    category: "dessert",
    priceCents: 1800,
    oldPriceCents: 2100,
    rating: 4.8,
    ratingCount: 207,
    orders: 820,
    addedOn: "2026-02-27",
  },
  {
    id: "lemonade",
    name: "Lemonade, 500 ml",
    category: "drinks",
    priceCents: 900,
    rating: 4.0,
    ratingCount: 58,
    orders: 610,
    addedOn: "2026-10-30",
  },
];

/** A payment method: one radio of the invoice. */
export type PaymentMethod = {
  id: string;
  label: string;
  /** A second line under the label. */
  hint: string;
};

export const paymentMethods: PaymentMethod[] = [
  { id: "card", label: "Credit card", hint: "Visa, Mastercard" },
  { id: "pix", label: "Pix", hint: "Paid at once" },
  { id: "cash", label: "Cash", hint: "Change at the counter" },
  { id: "voucher", label: "Meal voucher", hint: "Alelo, Sodexo" },
];

/** The tax on the subtotal, as a share: 10 %. */
export const taxRate = 0.1;

/** A price in cents, written as "R$ 1.250,00". */
export function formatMoney(cents: number): string {
  const whole = Math.floor(cents / 100);
  const fraction = String(cents % 100).padStart(2, "0");
  const groups = String(whole).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `R$ ${groups},${fraction}`;
}

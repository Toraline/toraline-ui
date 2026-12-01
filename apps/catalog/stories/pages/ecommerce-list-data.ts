import { Armchair, BookOpen, Coffee, Dumbbell, Headphones, Lamp, Shirt, Watch } from "lucide-react";
import type { IconComponent } from "@toraline.tech/ui";

/*
 * The sample data of the page "Pages/EcommerceList": made-up products of a
 * made-up store. No real brand, no real person.
 */

/** The categories of the store, as the value stored in a product and the text shown. */
export const categories = [
  { value: "home", label: "Home" },
  { value: "kitchen", label: "Kitchen" },
  { value: "clothing", label: "Clothing" },
  { value: "electronics", label: "Electronics" },
  { value: "sports", label: "Sports" },
  { value: "books", label: "Books" },
] as const;

export type CategoryValue = (typeof categories)[number]["value"];

/** The made-up brands of the store. */
export const brands = ["Aurora", "Caju", "Pontal", "Verde Lar", "Maré"] as const;

export type Brand = (typeof brands)[number];

export type Product = {
  /** A short id that does not change. */
  id: string;
  name: string;
  category: CategoryValue;
  brand: Brand;
  /** The price as a number, for the sort, the filter and the cart. */
  price: number;
  /** The price before the discount, when the product is on sale. */
  oldPrice?: number;
  /** The rating from 0 to 5, in halves. */
  rating: number;
  /** How many people rated the product. */
  reviews: number;
  inStock: boolean;
  freeShipping: boolean;
  /** The icon drawn in the place of the picture. */
  icon: IconComponent;
};

export const products: Product[] = [
  { id: "p1", name: "Ceramic mug, 300 ml", category: "kitchen", brand: "Caju", price: 39.9, oldPrice: 49.9, rating: 4.5, reviews: 128, inStock: true, freeShipping: false, icon: Coffee },
  { id: "p2", name: "Linen shirt", category: "clothing", brand: "Maré", price: 189, rating: 4, reviews: 56, inStock: true, freeShipping: true, icon: Shirt },
  { id: "p3", name: "Wireless headphones", category: "electronics", brand: "Aurora", price: 499, oldPrice: 649, rating: 4.5, reviews: 312, inStock: true, freeShipping: true, icon: Headphones },
  { id: "p4", name: "Reading lamp", category: "home", brand: "Verde Lar", price: 159, rating: 4, reviews: 74, inStock: false, freeShipping: false, icon: Lamp },
  { id: "p5", name: "Armchair, green velvet", category: "home", brand: "Verde Lar", price: 1250, oldPrice: 1490, rating: 5, reviews: 19, inStock: true, freeShipping: true, icon: Armchair },
  { id: "p6", name: "Kettlebell, 12 kg", category: "sports", brand: "Pontal", price: 219, rating: 3.5, reviews: 41, inStock: true, freeShipping: false, icon: Dumbbell },
  { id: "p7", name: "Cookbook: 50 soups", category: "books", brand: "Caju", price: 79.9, rating: 4.5, reviews: 203, inStock: true, freeShipping: false, icon: BookOpen },
  { id: "p8", name: "Steel watch", category: "electronics", brand: "Aurora", price: 890, oldPrice: 990, rating: 4, reviews: 88, inStock: true, freeShipping: true, icon: Watch },
  { id: "p9", name: "Espresso cup set", category: "kitchen", brand: "Caju", price: 99.9, rating: 3.5, reviews: 33, inStock: true, freeShipping: false, icon: Coffee },
  { id: "p10", name: "Cotton t-shirt", category: "clothing", brand: "Maré", price: 69.9, oldPrice: 89.9, rating: 4, reviews: 410, inStock: true, freeShipping: false, icon: Shirt },
  { id: "p11", name: "Desk lamp, brass", category: "home", brand: "Verde Lar", price: 289, rating: 4.5, reviews: 27, inStock: true, freeShipping: true, icon: Lamp },
  { id: "p12", name: "Yoga mat", category: "sports", brand: "Pontal", price: 149, rating: 4, reviews: 152, inStock: false, freeShipping: false, icon: Dumbbell },
  { id: "p13", name: "Novel: The lighthouse", category: "books", brand: "Caju", price: 54.9, rating: 5, reviews: 67, inStock: true, freeShipping: false, icon: BookOpen },
  { id: "p14", name: "Earbuds", category: "electronics", brand: "Aurora", price: 249, oldPrice: 299, rating: 3.5, reviews: 95, inStock: true, freeShipping: true, icon: Headphones },
  { id: "p15", name: "Rocking chair", category: "home", brand: "Verde Lar", price: 980, rating: 4.5, reviews: 12, inStock: true, freeShipping: true, icon: Armchair },
  { id: "p16", name: "Smart watch, sport", category: "electronics", brand: "Pontal", price: 1190, rating: 4, reviews: 58, inStock: true, freeShipping: true, icon: Watch },
];

/**
 * Writes a price as text in Brazilian reais: 1250 is "R$ 1.250,00". It is the
 * only formatting of the page, written by hand: no library.
 */
export function formatPrice(value: number): string {
  const [whole = "0", cents = "00"] = value.toFixed(2).split(".");
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `R$ ${grouped},${cents}`;
}

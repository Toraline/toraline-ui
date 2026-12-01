import { useId, useState } from "react";
import type { ComponentProps } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  Bell,
  CircleUserRound,
  Gift,
  Heart,
  LogOut,
  Search,
  Settings,
  ShoppingBag,
  SlidersHorizontal,
  X,
} from "lucide-react";
import {
  AppShell,
  Avatar,
  Button,
  Card,
  Checkbox,
  CloseButton,
  CountBadge,
  IconButton,
  ListItem,
  Panel,
  Sidebar,
  Skeleton,
  SkeletonGroup,
  StateMessage,
  Tabs,
  TextInput,
  TopBar,
  UserMenu,
} from "@toraline.tech/ui";
import type { IconComponent, TabItem, UserMenuItem } from "@toraline.tech/ui";
import {
  foodCategories,
  foodMenuPath,
  foodMenuSections,
  foodProducts,
  formatMoney,
  paymentMethods,
  taxRate,
} from "./food-menu-data";
import type { FoodProduct } from "./food-menu-data";

/*
 * The example page "Food menu": a menu of a restaurant with a cart. The
 * state of the page (the category, the tab, the selected products, the
 * cart, the payment method and the toast) lives in React state inside
 * FoodMenuPage. Nothing is loaded from the network.
 */

/** The catalog has no routes: a press on a link does nothing. A Next.js app gives the Link of "next/link". */
function StaticLink(anchorProps: ComponentProps<"a">) {
  return <a {...anchorProps} onClick={(event) => event.preventDefault()} />;
}

/** The focus ring of the components, for the parts written by hand. */
const focusRingClass =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus";

/** The logo of the restaurant: a plate with a fork, drawn with the color of the text. */
function Logo({
  className,
  "aria-hidden": ariaHidden,
}: {
  className?: string;
  "aria-hidden"?: boolean | "true" | "false";
}) {
  return (
    <svg viewBox="0 0 32 32" fill="currentColor" className={className} aria-hidden={ariaHidden}>
      <path d="M16 3a13 13 0 1 0 0 26 13 13 0 0 0 0-26Zm0 3a10 10 0 1 1 0 20 10 10 0 0 1 0-20Z" />
      <path d="M12 9h2v6a2 2 0 0 0 1 1.7V23h2v-6.3A2 2 0 0 0 18 15V9h2v6a4 4 0 0 1-2 3.4V23h-4v-4.6A4 4 0 0 1 12 15Z" />
    </svg>
  );
}

/** The items of the user menu: two links to a part of this page, and "Sign out", which does nothing in the catalog. */
const userMenuItems: UserMenuItem[] = [
  { key: "account", label: "My account", href: "#account", icon: CircleUserRound },
  { key: "settings", label: "Settings", href: "#settings", icon: Settings },
  { key: "sign-out", label: "Sign out", icon: LogOut, onSelect: () => undefined, dividerBefore: true },
];

const userName = "Marina Costa";

/**
 * The promo card at the bottom of the side menu. Gap "carousel": a static
 * card with 3 dots; the first dot is the current one. The closed menu shows
 * a button with a gift instead.
 */
function PromoCard({ open }: { open: boolean }) {
  if (!open) {
    return <IconButton icon={Gift} variant="soft" size="sm" aria-label="Offers" />;
  }
  return (
    <div className="flex flex-col gap-3 rounded-xl bg-primary-subtle p-4" data-slot="promo">
      <Gift aria-hidden="true" className="size-6 text-icon-brand" />
      <div>
        <p className="font-heading text-sm/5 font-medium text-primary">20 % off the first order</p>
        <p className="mt-1 text-xs/4 text-secondary">Use the code WELCOME20 at the checkout.</p>
      </div>
      <Button variant="secondary" size="sm">
        See the offers
      </Button>
      <div aria-hidden="true" className="flex gap-1.5">
        <span className="size-1.5 rounded-full bg-primary" />
        <span className="size-1.5 rounded-full bg-primary opacity-30" />
        <span className="size-1.5 rounded-full bg-primary opacity-30" />
      </div>
    </div>
  );
}

/** Gap "notification bell with a count": an IconButton with a CountBadge over its corner. */
function NotificationBell({ count }: { count: number }) {
  return (
    <span className="relative inline-flex">
      <IconButton icon={Bell} variant="secondary" aria-label="Notifications" />
      <CountBadge
        count={count}
        label={`${count} unread notifications`}
        variant="brand"
        className="absolute -top-1.5 -right-1.5"
      />
    </span>
  );
}

/** The actions at the right of both top bars: the bell and the user menu. */
function HeaderActions() {
  return (
    <>
      <NotificationBell count={3} />
      <UserMenu name={userName} description="Manager" items={userMenuItems} linkComponent={StaticLink} />
    </>
  );
}

/**
 * Gap "category chip": a button that can be pressed, with aria-pressed. The
 * pressed chip has the brand colors.
 */
function CategoryChip({
  label,
  icon: Icon,
  pressed,
  onPress,
}: {
  label: string;
  icon: IconComponent;
  pressed: boolean;
  onPress: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onPress}
      className={`flex flex-col items-center gap-2 rounded-xl border border-default bg-surface px-3 py-3 font-heading text-sm/5 font-medium text-strong hover:bg-subtle motion-safe:transition-colors aria-pressed:border-brand aria-pressed:bg-primary-subtle aria-pressed:text-brand ${focusRingClass}`}
    >
      <Icon aria-hidden="true" className="size-6" />
      {label}
    </button>
  );
}

/** The 5 points of a star, the icon "star" of Lucide (https://lucide.dev, ISC license). */
const starPath =
  "M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z";

/**
 * Gap "rating": 5 stars as one inline SVG, named for a screen reader, and
 * the number next to it. A star is filled when the rating, rounded, reaches it.
 */
function Rating({ value, count }: { value: number; count: number }) {
  const filled = Math.round(value);
  return (
    <p className="flex items-center gap-1.5 text-xs/4 text-secondary">
      <svg
        role="img"
        aria-label={`${value.toFixed(1)} out of 5 stars`}
        viewBox="0 0 120 24"
        className="h-4 w-20 text-data-warning"
      >
        {[0, 1, 2, 3, 4].map((index) => (
          <path
            key={index}
            d={starPath}
            transform={`translate(${index * 24} 0)`}
            fill={index < filled ? "currentColor" : "none"}
            stroke="currentColor"
            strokeWidth="2"
          />
        ))}
      </svg>
      <span aria-hidden="true">{value.toFixed(1)}</span>
      <span>({count} ratings)</span>
    </p>
  );
}

/** Gap "price text style": the price today, and the old price struck through. */
function PriceText({ priceCents, oldPriceCents }: { priceCents: number; oldPriceCents?: number }) {
  return (
    <p className="flex flex-wrap items-baseline gap-x-2">
      <span className="font-heading text-lg/7 font-semibold text-primary">{formatMoney(priceCents)}</span>
      {oldPriceCents === undefined ? null : (
        <s className="text-sm/5 text-secondary">
          <span className="sr-only">Before: </span>
          {formatMoney(oldPriceCents)}
        </s>
      )}
    </p>
  );
}

type ProductCardProps = {
  product: FoodProduct;
  selected: boolean;
  wishlisted: boolean;
  onSelectedChange: (selected: boolean) => void;
  onWishlist: () => void;
  onOrder: () => void;
};

/** One product of the grid: a Card with the picture, the checkbox, the name, the price, the rating and the two buttons. */
function ProductCard({ product, selected, wishlisted, onSelectedChange, onWishlist, onOrder }: ProductCardProps) {
  const Icon = foodCategories.find((category) => category.id === product.category)?.icon ?? ShoppingBag;
  return (
    <Card as="li" variant="strong" className="flex flex-col gap-3">
      <div className="relative">
        <div aria-hidden="true" className="flex aspect-square items-center justify-center rounded-lg bg-subtle">
          <Icon className="size-14 text-icon" />
        </div>
        <Checkbox
          label={<span className="sr-only">Select {product.name}</span>}
          checked={selected}
          onChange={(event) => onSelectedChange(event.target.checked)}
          className="absolute top-2 left-2 rounded-md bg-surface p-1.5 shadow-sm"
        />
      </div>
      <div className="flex flex-col gap-1">
        <h3 className="font-heading text-base/6 font-medium text-primary">{product.name}</h3>
        <PriceText priceCents={product.priceCents} oldPriceCents={product.oldPriceCents} />
        <Rating value={product.rating} count={product.ratingCount} />
      </div>
      <div className="mt-auto flex flex-col gap-2">
        <Button
          variant={wishlisted ? "soft" : "secondary"}
          size="sm"
          icon={Heart}
          aria-pressed={wishlisted}
          aria-label={`Wishlist: ${product.name}`}
          onClick={onWishlist}
        >
          Wishlist
        </Button>
        <Button size="sm" icon={ShoppingBag} aria-label={`Order now: ${product.name}`} onClick={onOrder}>
          Order now
        </Button>
      </div>
    </Card>
  );
}

/** The skeleton of the product grid: 6 cards with the shapes of a picture, two lines, the rating and the two buttons. */
function ProductGridSkeleton() {
  return (
    <SkeletonGroup
      label="Loading the products."
      className="grid gap-4 [grid-template-columns:repeat(auto-fill,minmax(13.5rem,1fr))]"
    >
      {[1, 2, 3, 4, 5, 6].map((index) => (
        <Card key={index} variant="strong" className="flex flex-col gap-3">
          <Skeleton className="aspect-square w-full rounded-lg" />
          <Skeleton className="h-5 w-3/4" />
          <Skeleton className="h-6 w-1/2" />
          <Skeleton className="h-4 w-2/3" />
          <div className="flex flex-col gap-2">
            <Skeleton className="h-8 w-full" />
            <Skeleton className="h-8 w-full" />
          </div>
        </Card>
      ))}
    </SkeletonGroup>
  );
}

/** One line of the cart: a product and how many times it was ordered. */
type CartLine = { productId: string; quantity: number };

type SortTab = "popular" | "recent";

const sortTabs: TabItem<SortTab>[] = [
  { id: "popular", label: "Popular" },
  { id: "recent", label: "Recent" },
];

/** The products of one category, in the order of the tab. */
function productsOf(categoryId: string, tab: SortTab): FoodProduct[] {
  const products = foodProducts.filter((product) => product.category === categoryId);
  return tab === "popular"
    ? [...products].sort((a, b) => b.orders - a.orders)
    : [...products].sort((a, b) => b.addedOn.localeCompare(a.addedOn));
}

type FoodMenuPageProps = {
  /** The lines of the cart at the start. */
  initialCart?: CartLine[];
  /** true: the product grid shows its skeleton. */
  loading?: boolean;
};

/** The whole page: the shell, the header, the categories, the tabs, the product grid and the invoice. */
function FoodMenuPage({ initialCart = [], loading = false }: FoodMenuPageProps) {
  const [category, setCategory] = useState(foodCategories[0]?.id ?? "");
  const [tab, setTab] = useState<SortTab>("popular");
  const [selectedIds, setSelectedIds] = useState<ReadonlySet<string>>(new Set());
  const [wishlist, setWishlist] = useState<ReadonlySet<string>>(new Set());
  const [cart, setCart] = useState<CartLine[]>(initialCart);
  const [payment, setPayment] = useState(paymentMethods[0]?.id ?? "");
  const [toast, setToast] = useState<string | null>(null);
  const radioName = useId();
  const tabsLabelId = useId();

  const products = productsOf(category, tab);
  const selectedHere = products.filter((product) => selectedIds.has(product.id));

  const addToCart = (productId: string) => {
    setCart((current) => {
      const line = current.find((item) => item.productId === productId);
      if (line === undefined) {
        return [...current, { productId, quantity: 1 }];
      }
      return current.map((item) =>
        item.productId === productId ? { ...item, quantity: item.quantity + 1 } : item,
      );
    });
  };

  const order = (product: FoodProduct) => {
    addToCart(product.id);
    setToast(`${product.name} was added to the invoice.`);
  };

  const orderSelected = () => {
    for (const product of selectedHere) {
      addToCart(product.id);
    }
    setSelectedIds(new Set());
    setToast(`${selectedHere.length} products were added to the invoice.`);
  };

  const toggleSet = (set: ReadonlySet<string>, id: string, on: boolean) => {
    const next = new Set(set);
    if (on) {
      next.add(id);
    } else {
      next.delete(id);
    }
    return next;
  };

  const lines = cart.flatMap((line) => {
    const product = foodProducts.find((item) => item.id === line.productId);
    return product === undefined ? [] : [{ ...line, product }];
  });
  const subtotal = lines.reduce((sum, line) => sum + line.quantity * line.product.priceCents, 0);
  const tax = Math.round(subtotal * taxRate);
  const total = subtotal + tax;
  const paymentLabel = paymentMethods.find((method) => method.id === payment)?.label ?? "";

  const placeOrder = () => {
    setToast(`Order placed: ${formatMoney(total)} by ${paymentLabel}.`);
    setCart([]);
  };

  return (
    <AppShell
      sidebar={
        <Sidebar
          sections={foodMenuSections}
          currentPath={foodMenuPath}
          linkComponent={StaticLink}
          logo={Logo}
          labels={{ home: "Bistro Lumen" }}
          footer={(open) => <PromoCard open={open} />}
        />
      }
      topBar={
        <TopBar
          pageLabel="Food menu"
          action={
            <div className="flex items-center gap-2">
              <HeaderActions />
            </div>
          }
        />
      }
    >
      <div className="grid gap-6 p-4 lg:p-6 xl:grid-cols-[minmax(0,1fr)_20rem] 2xl:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="flex min-w-0 flex-col gap-8">
          {/* Gap "PageHeader": the desktop top bar, by hand. The TopBar component is for narrow screens. */}
          <header className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              {/* Gap "Heading": the page title, with the classes of Intraweb's text style "heading-page". */}
              <h1 className="font-heading text-2xl/8 font-semibold text-primary">Food menu</h1>
              {/* Gap "Text": a line of secondary text. */}
              <p className="mt-1 text-sm/5 text-secondary">2026-12-01 · {foodProducts.length} products on the menu</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <TextInput
                size="sm"
                icon={Search}
                aria-label="Search the menu"
                placeholder="Search a dish"
                className="w-full sm:w-64"
              />
              <Button variant="secondary" size="sm" icon={SlidersHorizontal}>
                Filter
              </Button>
              <span className="hidden items-center gap-2 lg:flex">
                <HeaderActions />
              </span>
            </div>
          </header>

          <section aria-labelledby="food-menu-categories" className="flex flex-col gap-4">
            <h2 id="food-menu-categories" className="font-heading text-lg/7 font-semibold text-primary">
              Explore categories
            </h2>
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4 2xl:grid-cols-7">
              {foodCategories.map((item) => (
                <li key={item.id} className="flex">
                  <CategoryChip
                    label={item.label}
                    icon={item.icon}
                    pressed={item.id === category}
                    onPress={() => setCategory(item.id)}
                  />
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby={tabsLabelId} className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 id={tabsLabelId} className="font-heading text-lg/7 font-semibold text-primary">
                Products
              </h2>
              {selectedHere.length > 0 ? (
                <Button variant="soft" size="sm" icon={ShoppingBag} onClick={orderSelected}>
                  Order the {selectedHere.length} selected
                </Button>
              ) : null}
            </div>
            <Tabs tabs={sortTabs} value={tab} onChange={setTab} aria-label="Order of the products" />
            {loading ? (
              <ProductGridSkeleton />
            ) : (
              <ul className="grid gap-4 [grid-template-columns:repeat(auto-fill,minmax(13.5rem,1fr))]">
                {products.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    selected={selectedIds.has(product.id)}
                    wishlisted={wishlist.has(product.id)}
                    onSelectedChange={(on) => setSelectedIds((current) => toggleSet(current, product.id, on))}
                    onWishlist={() =>
                      setWishlist((current) => toggleSet(current, product.id, !current.has(product.id)))
                    }
                    onOrder={() => order(product)}
                  />
                ))}
              </ul>
            )}
          </section>
        </div>

        <Panel
          title="Invoice"
          subtitle={
            <span className="flex items-center gap-2">
              <Avatar name={userName} size="sm" />
              Table 4 · {userName}
            </span>
          }
          className="flex flex-col gap-5 self-start xl:sticky xl:top-4"
        >
          {lines.length === 0 ? (
            <StateMessage kind="empty">The cart is empty. Press "Order now" on a product to add it.</StateMessage>
          ) : (
            <ul className="flex flex-col gap-1">
              {lines.map((line) => {
                const Icon =
                  foodCategories.find((item) => item.id === line.product.category)?.icon ?? ShoppingBag;
                return (
                  <li key={line.productId}>
                    <ListItem
                      icon={Icon}
                      title={line.product.name}
                      meta={`${line.quantity} × ${formatMoney(line.product.priceCents)}`}
                      value={formatMoney(line.quantity * line.product.priceCents)}
                      status={
                        <IconButton
                          icon={X}
                          size="sm"
                          aria-label={`Remove ${line.product.name}`}
                          onClick={() =>
                            setCart((current) => current.filter((item) => item.productId !== line.productId))
                          }
                        />
                      }
                    />
                  </li>
                );
              })}
            </ul>
          )}

          <dl className="grid grid-cols-[1fr_auto] gap-y-1 border-t border-default pt-4 text-sm/5 text-body">
            <dt>Subtotal</dt>
            <dd className="text-right text-primary tabular-nums">{formatMoney(subtotal)}</dd>
            <dt>Tax (10 %)</dt>
            <dd className="text-right text-primary tabular-nums">{formatMoney(tax)}</dd>
            <dt className="mt-2 font-heading font-medium text-primary">Total</dt>
            <dd className="mt-2 text-right font-heading text-lg/7 font-semibold text-primary tabular-nums">
              {formatMoney(total)}
            </dd>
          </dl>

          {/* Gap "radio group": native radios inside a fieldset, with token classes. */}
          <fieldset className="flex flex-col gap-2 border-t border-default pt-4">
            <legend className="float-left mb-2 w-full font-heading text-sm/5 font-medium text-strong">
              Payment method
            </legend>
            <div className="grid grid-cols-2 gap-2">
              {paymentMethods.map((method) => (
                <label
                  key={method.id}
                  className="flex cursor-pointer items-start gap-2 rounded-md border border-default bg-surface p-3 hover:bg-subtle has-[:checked]:border-brand has-[:checked]:bg-primary-subtle"
                >
                  <input
                    type="radio"
                    name={radioName}
                    value={method.id}
                    checked={payment === method.id}
                    onChange={() => setPayment(method.id)}
                    className={`mt-0.5 size-4 shrink-0 accent-(--bg-primary) ${focusRingClass}`}
                  />
                  <span className="flex min-w-0 flex-col">
                    <span className="text-sm/5 font-medium text-primary">{method.label}</span>
                    <span className="text-xs/4 text-secondary">{method.hint}</span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          <Button icon={ShoppingBag} className="w-full" disabled={lines.length === 0} onClick={placeOrder}>
            Place an order now
          </Button>
        </Panel>
      </div>

      {/* Gap "Toast": a short message at the bottom right, by hand. A press on the close button hides it. */}
      {toast === null ? null : (
        <div
          role="status"
          className="fixed right-4 bottom-4 z-40 flex max-w-sm items-center gap-3 rounded-lg border border-default bg-surface px-4 py-3 text-sm/5 text-body shadow-lg"
        >
          <span className="flex-1">{toast}</span>
          <CloseButton size="sm" aria-label="Close the message" onClick={() => setToast(null)} />
        </div>
      )}
    </AppShell>
  );
}

/** The cart of the story "Default": two lines. */
const defaultCart: CartLine[] = [
  { productId: "classic-burger", quantity: 2 },
  { productId: "lemonade", quantity: 1 },
];

/**
 * The example page "Food menu" (OPS-29): the menu of a restaurant with a
 * cart, inside the AppShell. The side menu has 7 items and a promo card at
 * its bottom. The content has a header with the search, the filter, the
 * bell and the user menu, the categories as chips, the tabs "Popular" and
 * "Recent", a grid of product cards and the panel "Invoice" at the right. A
 * press on "Order now" adds the product to the invoice; "Place an order now"
 * empties the cart and shows a toast.
 *
 * Gaps: parts with no component
 * - PageHeader: a `<header>` with the `<h1>`, a line of text, the TextInput, the Button "Filter", the bell and the UserMenu, laid out by hand. The TopBar component is for narrow screens only.
 * - Heading and Text: the `<h1>`, the `<h2>` of each section and the lines of text, with the token classes written by hand.
 * - Category chip: a `<button aria-pressed>` with an icon and token classes (`aria-pressed:border-brand aria-pressed:bg-primary-subtle`).
 * - Rating: 5 stars as one inline SVG with `role="img"` and an aria-label, and the number next to it.
 * - Price text style: the price in `font-heading text-lg/7 font-semibold`, and the old price in an `<s>` with `text-secondary`.
 * - Radio group: native `<input type="radio">` elements inside a `<fieldset>` with a `<legend>`, one `<label>` per option with token classes.
 * - Carousel: the promo card of the side menu is static, with 3 dots drawn by hand.
 * - Notification bell with a count: an IconButton with a CountBadge placed over its corner by hand.
 * - Toast: a `<div role="status">` fixed at the bottom right, with a CloseButton.
 */
const meta = {
  title: "Pages/FoodMenu",
  component: FoodMenuPage,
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
} satisfies Meta<typeof FoodMenuPage>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The page with data: the category "Burger" selected, 6 products in the tab "Popular", and 2 lines in the invoice. */
export const Default: Story = {
  args: { initialCart: defaultCart },
};

/** The invoice with no line: a StateMessage in the place of the lines, the totals at zero, and the button "Place an order now" disabled. */
export const EmptyCart: Story = {
  args: { initialCart: [] },
};

/** The products are loading: the grid shows 6 Skeleton cards. The rest of the page is the same as "Default". */
export const Loading: Story = {
  args: { initialCart: defaultCart, loading: true },
};

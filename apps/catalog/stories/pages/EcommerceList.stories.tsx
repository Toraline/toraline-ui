import { useEffect, useId, useState } from "react";
import type { ComponentProps, ReactNode } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  Bell,
  CheckCircle2,
  CreditCard,
  Heart,
  LayoutGrid,
  List,
  Package,
  Search,
  SearchX,
  Settings,
  ShoppingCart,
  Star,
  Store,
  Trash2,
  User,
} from "lucide-react";
import {
  AppShell,
  Button,
  Card,
  Checkbox,
  CountBadge,
  DecimalInput,
  Drawer,
  EmptyState,
  Field,
  FilterBuilder,
  IconButton,
  ListItem,
  MultiSelectList,
  Pagination,
  Select,
  Sidebar,
  Skeleton,
  SkeletonGroup,
  StatusBadge,
  Tabs,
  TextInput,
  TopBar,
  applyFilter,
  emptyFilter,
  parseDecimalInput,
} from "@toraline.tech/ui";
import type { FilterField, FilterGroup, NavSection, SelectOption, TabItem } from "@toraline.tech/ui";
import { brands, categories, formatPrice, products } from "./ecommerce-list-data";
import type { Brand, CategoryValue, Product } from "./ecommerce-list-data";

/* ------------------------------------------------------------------ */
/* The frame: the menu, the top bar, the logo                           */
/* ------------------------------------------------------------------ */

/** The menu of the store: the shop pages, then the account pages. */
const sections: NavSection[] = [
  {
    id: "store",
    label: "Store",
    items: [
      { id: "catalog", href: "/store/catalog", label: "Catalog", icon: Store },
      { id: "orders", href: "/store/orders", label: "Orders", icon: Package },
      { id: "wishlist", href: "/store/wishlist", label: "Wishlist", icon: Heart },
    ],
  },
  {
    id: "account",
    label: "Account",
    items: [
      { id: "profile", href: "/account", label: "Profile", icon: User },
      { id: "settings", href: "/account/settings", label: "Settings", icon: Settings },
    ],
  },
];

const currentPath = "/store/catalog";

/** The logo of the store: a shopping bag, drawn with the color of the text. */
function Logo({
  className,
  "aria-hidden": ariaHidden,
}: {
  className?: string;
  "aria-hidden"?: boolean | "true" | "false";
}) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden={ariaHidden}>
      <path d="M4 7h16l-1 14H5L4 7zm4 0a4 4 0 0 1 8 0h-2a2 2 0 0 0-4 0H8z" />
    </svg>
  );
}

/** The catalog has no routes: a press on a link does nothing. */
function StaticLink(anchorProps: ComponentProps<"a">) {
  return <a {...anchorProps} onClick={(event) => event.preventDefault()} />;
}

/* ------------------------------------------------------------------ */
/* The filters                                                          */
/* ------------------------------------------------------------------ */

/** The fields of the advanced filter (FilterBuilder). */
const filterFields: FilterField<Product>[] = [
  { id: "name", label: "Name", type: "text", value: (product) => product.name },
  { id: "price", label: "Price", type: "number", value: (product) => product.price },
  {
    id: "category",
    label: "Category",
    type: "enum",
    options: categories.map((category) => ({ value: category.value, label: category.label })),
    value: (product) => product.category,
  },
  {
    id: "brand",
    label: "Brand",
    type: "enum",
    options: brands.map((brand) => ({ value: brand, label: brand })),
    value: (product) => product.brand,
  },
  { id: "inStock", label: "In stock", type: "boolean", value: (product) => product.inStock },
];

/** The choices of the select "Category": every category, after "All categories". */
const categoryOptions: SelectOption[] = [
  { value: "", label: "All categories" },
  ...categories.map((category) => ({ value: category.value, label: category.label })),
];

const brandOptions = brands.map((brand) => ({ value: brand, label: brand }));

type SortValue = "relevance" | "price-asc" | "price-desc" | "name" | "rating";

const sortOptions: SelectOption[] = [
  { value: "relevance", label: "Relevance" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "name", label: "Name: A to Z" },
  { value: "rating", label: "Rating" },
];

type ViewValue = "grid" | "list";

/** The two views of the list, as tabs: a grid of cards, or one card per row. */
const viewTabs: TabItem<ViewValue>[] = [
  {
    id: "grid",
    label: (
      <span className="flex items-center gap-1.5">
        <LayoutGrid aria-hidden="true" className="size-4" />
        Grid
      </span>
    ),
  },
  {
    id: "list",
    label: (
      <span className="flex items-center gap-1.5">
        <List aria-hidden="true" className="size-4" />
        List
      </span>
    ),
  },
];

/** How many products one page of the list shows. */
const pageSize = 9;

/** Lowercase and without accents, so "mare" finds "Maré". */
const normalize = (text: string) =>
  text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .trim();

const categoryLabel = (value: CategoryValue) =>
  categories.find((category) => category.value === value)?.label ?? value;

/* ------------------------------------------------------------------ */
/* The parts written by hand (gaps)                                     */
/* ------------------------------------------------------------------ */

/**
 * The rating of a product: 5 stars drawn with the icon "star" of Lucide. A
 * full star is filled, a half star is filled on its left half, an empty star
 * is only the outline. Gap: a rating control. One name for a screen reader,
 * on the group.
 */
function Rating({ value, reviews }: { value: number; reviews: number }) {
  return (
    <span className="flex items-center gap-1.5">
      <span role="img" aria-label={`Rated ${value} of 5`} className="inline-flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map((position) => {
          const filled = value >= position ? "full" : value >= position - 0.5 ? "half" : "none";
          return (
            <span key={position} className="relative inline-block size-4">
              <Star aria-hidden="true" className="absolute inset-0 size-4 text-muted" />
              {filled === "none" ? null : (
                <span
                  aria-hidden="true"
                  className={`absolute inset-y-0 left-0 overflow-hidden ${filled === "full" ? "w-full" : "w-1/2"}`}
                >
                  <Star aria-hidden="true" className="size-4 text-caution" fill="currentColor" />
                </span>
              )}
            </span>
          );
        })}
      </span>
      <span className="text-xs text-secondary">({reviews})</span>
    </span>
  );
}

/** The price of a product, with the price before the discount struck through. Gap: a price text style. */
function Price({ price, oldPrice }: { price: number; oldPrice?: number }) {
  return (
    <p className="flex flex-wrap items-baseline gap-x-2">
      <span className="font-heading text-lg/7 font-semibold text-primary tabular-nums">{formatPrice(price)}</span>
      {oldPrice === undefined ? null : (
        <s className="text-sm text-secondary tabular-nums">
          <span className="sr-only">Before: </span>
          {formatPrice(oldPrice)}
        </s>
      )}
    </p>
  );
}

/** The button that opens the cart, with the count of items on it (CountBadge). Shown in the top bar and in the page header. */
function CartButton({ count, size, onClick }: { count: number; size: "sm" | "md"; onClick: () => void }) {
  return (
    <Button variant="secondary" size={size} icon={ShoppingCart} onClick={onClick}>
      Cart
      {count > 0 ? (
        <CountBadge count={count} label={`${count} ${count === 1 ? "item" : "items"} in the cart`} variant="brand" />
      ) : null}
    </Button>
  );
}

/**
 * The message shown for 5 seconds after "Add to cart". Gap: Toast. It is a
 * box with role="status" at the bottom of the window; the box is always on
 * the page, so a screen reader announces the text when it appears.
 */
function ToastBox({ toast }: { toast: { text: string; action?: ReactNode } | null }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-4 bottom-4 z-50 flex justify-center"
    >
      {toast === null ? null : (
        <div className="pointer-events-auto flex max-w-md items-center gap-3 rounded-xl border border-default bg-surface px-4 py-3 shadow-lg">
          <CheckCircle2 aria-hidden="true" className="size-5 shrink-0 text-success" />
          <p className="text-sm/5 text-body">{toast.text}</p>
          {toast.action}
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* The product card                                                     */
/* ------------------------------------------------------------------ */

function ProductCard({
  product,
  view,
  wished,
  onWish,
  onAdd,
}: {
  product: Product;
  view: ViewValue;
  wished: boolean;
  onWish: () => void;
  onAdd: () => void;
}) {
  const Icon = product.icon;
  const isList = view === "list";
  return (
    <Card
      as="li"
      variant="strong"
      className={`flex gap-3 ${isList ? "flex-col sm:flex-row sm:items-center" : "flex-col"}`}
    >
      {/* The picture: a box with an icon, no image file. */}
      <div
        aria-hidden="true"
        className={`flex aspect-square items-center justify-center rounded-lg bg-subtle ${isList ? "w-full sm:w-28 sm:shrink-0" : ""}`}
      >
        <Icon className="size-12 text-icon" />
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <p className="text-xs text-secondary">
          {product.brand} · {categoryLabel(product.category)}
        </p>
        <h3 className="font-heading text-base/6 font-medium text-primary">{product.name}</h3>
        <Rating value={product.rating} reviews={product.reviews} />
        <Price price={product.price} oldPrice={product.oldPrice} />
        {!product.inStock ? (
          <StatusBadge label="Out of stock" variant="neutral" className="self-start" />
        ) : product.freeShipping ? (
          <StatusBadge label="Free shipping" variant="success" className="self-start" />
        ) : null}
      </div>
      <div className={`flex items-center gap-2 ${isList ? "sm:flex-col sm:items-end" : "justify-between"}`}>
        <IconButton
          icon={Heart}
          variant="secondary"
          size="sm"
          aria-label={wished ? `Remove ${product.name} from the wishlist` : `Add ${product.name} to the wishlist`}
          aria-pressed={wished}
          className={wished ? "text-accent" : undefined}
          onClick={onWish}
        />
        <Button
          size="sm"
          icon={ShoppingCart}
          disabled={!product.inStock}
          aria-label={`Add ${product.name} to the cart`}
          onClick={onAdd}
        >
          Add
        </Button>
      </div>
    </Card>
  );
}

/** The gray shapes of one product card, while the list loads. */
function ProductCardSkeleton() {
  return (
    <Card variant="strong" className="flex flex-col gap-3">
      <Skeleton className="aspect-square w-full rounded-lg" />
      <Skeleton className="h-3 w-24" />
      <Skeleton className="h-5 w-40 max-w-full" />
      <Skeleton className="h-4 w-28" />
      <Skeleton className="h-6 w-32" />
      <div className="flex justify-between">
        <Skeleton className="size-8" />
        <Skeleton className="h-8 w-20" />
      </div>
    </Card>
  );
}

/* ------------------------------------------------------------------ */
/* The cart                                                             */
/* ------------------------------------------------------------------ */

/** One line of the cart: the product and the quantity as the person typed it (the text of the DecimalInput). */
type CartLine = { productId: string; quantity: string };

/** The quantity of a line as a whole number, 0 when the text is empty or not a number. */
function quantityOf(line: CartLine): number {
  const parsed = parseDecimalInput(line.quantity);
  return parsed === null || Number.isNaN(parsed) || parsed < 0 ? 0 : Math.floor(parsed);
}

/** The cost of the delivery, when one product of the cart has no free shipping. */
const shippingCost = 19.9;

function CartDrawer({
  lines,
  onQuantityChange,
  onRemove,
  onClose,
  onCheckout,
}: {
  lines: CartLine[];
  onQuantityChange: (productId: string, quantity: string) => void;
  onRemove: (productId: string) => void;
  onClose: () => void;
  onCheckout: () => void;
}) {
  const items = lines.flatMap((line) => {
    const product = products.find((candidate) => candidate.id === line.productId);
    return product === undefined ? [] : [{ line, product }];
  });
  const subtotal = items.reduce((total, { line, product }) => total + quantityOf(line) * product.price, 0);
  const shipping = items.length > 0 && items.every(({ product }) => product.freeShipping) ? 0 : shippingCost;
  const total = items.length === 0 ? 0 : subtotal + shipping;

  return (
    <Drawer
      title="Cart"
      onClose={onClose}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Continue shopping
          </Button>
          <Button icon={CreditCard} disabled={items.length === 0} onClick={onCheckout}>
            Checkout
          </Button>
        </>
      }
    >
      {items.length === 0 ? (
        <EmptyState icon={ShoppingCart} title="The cart is empty">
          Press "Add" on a product of the list to put it here.
        </EmptyState>
      ) : (
        <div className="flex flex-col gap-4">
          <ul className="divide-y divide-default">
            {items.map(({ line, product }) => {
              const parsed = parseDecimalInput(line.quantity);
              const error =
                parsed !== null && (Number.isNaN(parsed) || parsed < 0 || !Number.isInteger(parsed))
                  ? "Type a whole number."
                  : undefined;
              return (
                <li key={product.id} className="flex flex-col gap-2 py-2">
                  <ListItem
                    title={product.name}
                    meta={`${formatPrice(product.price)} each`}
                    value={formatPrice(quantityOf(line) * product.price)}
                    icon={product.icon}
                    className="min-h-0 px-0 py-0"
                  />
                  <div className="flex items-end gap-2 pl-13">
                    <Field
                      label={
                        <>
                          <span className="sr-only">{product.name}: </span>Quantity
                        </>
                      }
                      error={error}
                      className="w-28"
                    >
                      <DecimalInput
                        size="sm"
                        value={line.quantity}
                        onChange={(event) => onQuantityChange(product.id, event.target.value)}
                      />
                    </Field>
                    <IconButton
                      icon={Trash2}
                      size="sm"
                      aria-label={`Remove ${product.name} from the cart`}
                      className={error === undefined ? "mb-0.5" : "mb-7"}
                      onClick={() => onRemove(product.id)}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
          {/* The summary: a list of names and values, written by hand. */}
          <dl className="grid grid-cols-[1fr_auto] gap-y-1 border-t border-default pt-3 text-sm/5 text-body">
            <dt>Subtotal</dt>
            <dd className="text-right tabular-nums">{formatPrice(subtotal)}</dd>
            <dt>Shipping</dt>
            <dd className="text-right tabular-nums">{shipping === 0 ? "Free" : formatPrice(shipping)}</dd>
            <dt className="mt-1 font-heading text-base/6 font-semibold text-primary">Total</dt>
            <dd className="mt-1 text-right font-heading text-base/6 font-semibold text-primary tabular-nums">
              {formatPrice(total)}
            </dd>
          </dl>
        </div>
      )}
    </Drawer>
  );
}

/* ------------------------------------------------------------------ */
/* The page                                                             */
/* ------------------------------------------------------------------ */

type EcommerceListPageProps = {
  /** true: the list is loading, and the grid shows gray shapes. */
  loading?: boolean;
  /** The text in the search field at the start. */
  initialSearch?: string;
  /** The lines of the cart at the start. */
  initialCart?: CartLine[];
  /** true: the cart panel is open at the start. */
  initialCartOpen?: boolean;
};

/** The page: the frame, the filters, the list and the cart. Every state lives here, in React state. */
function EcommerceListPage({
  loading = false,
  initialSearch = "",
  initialCart = [],
  initialCartOpen = false,
}: EcommerceListPageProps) {
  const filtersHeadingId = useId();
  const resultsHeadingId = useId();

  // The filters.
  const [search, setSearch] = useState(initialSearch);
  const [category, setCategory] = useState("");
  const [selectedBrands, setSelectedBrands] = useState<Brand[]>([]);
  const [onlyInStock, setOnlyInStock] = useState(false);
  const [onlyFreeShipping, setOnlyFreeShipping] = useState(false);
  const [filter, setFilter] = useState<FilterGroup>(emptyFilter());

  // The sort, the view and the page.
  const [sort, setSort] = useState<SortValue>("relevance");
  const [view, setView] = useState<ViewValue>("grid");
  const [requestedPage, setRequestedPage] = useState(1);

  // The wishlist, the cart and the message.
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [cart, setCart] = useState<CartLine[]>(initialCart);
  const [isCartOpen, setIsCartOpen] = useState(initialCartOpen);
  const [toast, setToast] = useState<{ text: string; action?: ReactNode } | null>(null);

  // The message goes away after 5 seconds.
  useEffect(() => {
    if (toast === null) {
      return;
    }
    const timer = window.setTimeout(() => setToast(null), 5000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const term = normalize(search);
  const matching = applyFilter(products, filter, filterFields)
    .filter((product) => term === "" || normalize(product.name).includes(term))
    .filter((product) => category === "" || product.category === category)
    .filter((product) => selectedBrands.length === 0 || selectedBrands.includes(product.brand))
    .filter((product) => !onlyInStock || product.inStock)
    .filter((product) => !onlyFreeShipping || product.freeShipping);

  const sorted = [...matching].sort((a, b) => {
    switch (sort) {
      case "price-asc":
        return a.price - b.price;
      case "price-desc":
        return b.price - a.price;
      case "name":
        return a.name.localeCompare(b.name);
      case "rating":
        return b.rating - a.rating || b.reviews - a.reviews;
      default:
        return 0;
    }
  });

  const pageCount = Math.max(1, Math.ceil(sorted.length / pageSize));
  // After a filter shrinks the list, the page stays inside it.
  const page = Math.min(requestedPage, pageCount);
  const shown = sorted.slice((page - 1) * pageSize, page * pageSize);

  const hasFilters =
    search !== "" ||
    category !== "" ||
    selectedBrands.length > 0 ||
    onlyInStock ||
    onlyFreeShipping ||
    filter.children.length > 0;

  const clearFilters = () => {
    setSearch("");
    setCategory("");
    setSelectedBrands([]);
    setOnlyInStock(false);
    setOnlyFreeShipping(false);
    setFilter(emptyFilter());
    setRequestedPage(1);
  };

  const cartCount = cart.reduce((total, line) => total + quantityOf(line), 0);

  const toggleWish = (productId: string) =>
    setWishlist((current) =>
      current.includes(productId) ? current.filter((id) => id !== productId) : [...current, productId],
    );

  const addToCart = (product: Product) => {
    setCart((current) => {
      const line = current.find((candidate) => candidate.productId === product.id);
      if (line === undefined) {
        return [...current, { productId: product.id, quantity: "1" }];
      }
      return current.map((candidate) =>
        candidate === line ? { ...candidate, quantity: String(quantityOf(candidate) + 1) } : candidate,
      );
    });
    setToast({
      text: `${product.name} was added to the cart.`,
      action: (
        <Button variant="ghost" size="sm" onClick={() => setIsCartOpen(true)}>
          Open the cart
        </Button>
      ),
    });
  };

  const openCart = () => setIsCartOpen(true);

  return (
    <>
      <AppShell
        sidebar={
          <Sidebar
            sections={sections}
            currentPath={currentPath}
            linkComponent={StaticLink}
            logo={Logo}
            footer={(open) => (
              <div className={open ? "flex gap-1" : "flex flex-col gap-1"}>
                <IconButton icon={Bell} size="sm" aria-label="Notifications" />
              </div>
            )}
          />
        }
        topBar={
          <TopBar
            moduleLabel="Store"
            pageLabel="Catalog"
            action={<CartButton count={cartCount} size="sm" onClick={openCart} />}
          />
        }
      >
        {/* The page header, written by hand (gap: PageHeader). */}
        <header className="mb-6 flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="font-heading text-2xl/8 font-semibold text-primary">Catalog</h1>
            <p className="mt-1 text-sm/5 text-secondary">
              {products.length} products of the store. Filter them, sort them, and add them to the cart.
            </p>
          </div>
          <CartButton count={cartCount} size="md" onClick={openCart} />
        </header>

        <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
          {/* The filter panel. */}
          <Card
            as="section"
            variant="strong"
            aria-labelledby={filtersHeadingId}
            className="flex w-full shrink-0 flex-col gap-4 lg:w-72"
          >
            <div className="flex items-center justify-between gap-2">
              <h2 id={filtersHeadingId} className="font-heading text-lg/7 font-medium text-primary">
                Filters
              </h2>
              {hasFilters ? (
                <Button variant="ghost" size="sm" onClick={clearFilters}>
                  Clear
                </Button>
              ) : null}
            </div>
            <Field label="Search">
              <TextInput
                type="search"
                icon={Search}
                placeholder="Name of the product"
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setRequestedPage(1);
                }}
              />
            </Field>
            <Field label="Category">
              <Select
                options={categoryOptions}
                value={category}
                onChange={(event) => {
                  setCategory(event.target.value);
                  setRequestedPage(1);
                }}
              />
            </Field>
            <div className="flex flex-col gap-1.5">
              <h3 className="text-sm font-medium text-strong">Brands</h3>
              <MultiSelectList
                label="Brands"
                options={brandOptions}
                selected={selectedBrands}
                onChange={(next) => {
                  setSelectedBrands(next);
                  setRequestedPage(1);
                }}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Checkbox
                label="Only in stock"
                checked={onlyInStock}
                onChange={(event) => {
                  setOnlyInStock(event.target.checked);
                  setRequestedPage(1);
                }}
              />
              <Checkbox
                label="Only with free shipping"
                checked={onlyFreeShipping}
                onChange={(event) => {
                  setOnlyFreeShipping(event.target.checked);
                  setRequestedPage(1);
                }}
              />
            </div>
            <div className="flex flex-col gap-1.5 border-t border-default pt-4">
              <h3 className="text-sm font-medium text-strong">Advanced</h3>
              <FilterBuilder
                fields={filterFields}
                value={filter}
                onChange={(next) => {
                  setFilter(next);
                  setRequestedPage(1);
                }}
                align="left"
                labels={{ hint: null }}
              />
            </div>
          </Card>

          {/* The list. */}
          <section aria-labelledby={resultsHeadingId} className="flex min-w-0 flex-1 flex-col gap-4">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <h2 id={resultsHeadingId} className="font-heading text-lg/7 font-medium text-primary">
                Products{" "}
                {loading ? null : <span className="text-base font-normal text-secondary">({sorted.length})</span>}
              </h2>
              <div className="flex flex-wrap items-end gap-3">
                <Field label="Sort by" className="w-48">
                  <Select
                    size="sm"
                    options={sortOptions}
                    value={sort}
                    onChange={(event) => setSort(event.target.value as SortValue)}
                  />
                </Field>
                <Tabs aria-label="View" tabs={viewTabs} value={view} onChange={setView} />
              </div>
            </div>

            {loading ? (
              <SkeletonGroup label="Loading the products." className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {Array.from({ length: 6 }, (_unused, index) => (
                  <ProductCardSkeleton key={index} />
                ))}
              </SkeletonGroup>
            ) : sorted.length === 0 ? (
              <EmptyState
                icon={SearchX}
                title="No product matches the filters"
                action={
                  <Button variant="secondary" onClick={clearFilters}>
                    Clear the filters
                  </Button>
                }
              >
                Change the search or the filters to see products.
              </EmptyState>
            ) : (
              <>
                <ul className={`grid gap-4 ${view === "grid" ? "sm:grid-cols-2 xl:grid-cols-3" : "grid-cols-1"}`}>
                  {shown.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      view={view}
                      wished={wishlist.includes(product.id)}
                      onWish={() => toggleWish(product.id)}
                      onAdd={() => addToCart(product)}
                    />
                  ))}
                </ul>
                <Pagination
                  page={page}
                  pageCount={pageCount}
                  onPageChange={setRequestedPage}
                  labels={{ navigation: "Pages of the list" }}
                  className="justify-center"
                />
              </>
            )}
          </section>
        </div>
      </AppShell>

      {isCartOpen ? (
        <CartDrawer
          lines={cart}
          onQuantityChange={(productId, quantity) =>
            setCart((current) =>
              current.map((line) => (line.productId === productId ? { ...line, quantity } : line)),
            )
          }
          onRemove={(productId) => setCart((current) => current.filter((line) => line.productId !== productId))}
          onClose={() => setIsCartOpen(false)}
          onCheckout={() => {
            setIsCartOpen(false);
            setToast({ text: "The checkout is not part of this demo." });
          }}
        />
      ) : null}

      <ToastBox toast={toast} />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* The stories                                                          */
/* ------------------------------------------------------------------ */

/**
 * An e-commerce list: the products of a store in a grid of cards, with a
 * filter panel on the left (search, category, brands, two checkboxes and the
 * advanced filter), the sort and the view above the grid, and the page
 * controls under it. "Add" puts a product in the cart; the cart is a panel on
 * the right (Drawer), opened by the button "Cart" in the top bar and in the
 * page header, with its lines, a quantity field for each, a summary and a
 * checkout button. The whole state (filters, page, wishlist, cart) is React
 * state inside the story.
 *
 * Gaps: parts with no component
 * - PageHeader: a `<header>` with an `<h1>`, a subtitle and the cart button, written by hand.
 * - Heading and Text: the `<h1>`, `<h2>`, `<h3>` and `<p>` elements carry the font, size and color classes by hand.
 * - Rating: 5 stars drawn with the icon "star" of Lucide (filled, half filled, outline) inside a `<span role="img">` with an aria-label.
 * - Price text style: a `<span>` with the heading font, semibold, and the old price in a `<s>` element, by hand.
 * - Toast: a `<div role="status">` fixed at the bottom of the window, shown for 5 seconds after "Add", by hand.
 * - Cart line: ListItem has no slot for a control, so the quantity field (DecimalInput in Field) and the remove button are a row under each ListItem, by hand.
 * - Cart summary: a `<dl>` with the subtotal, the shipping and the total, by hand.
 * - Product picture: a `<div>` with the quiet background and an icon of Lucide (no image file).
 */
const meta = {
  title: "Pages/EcommerceList",
  component: EcommerceListPage,
  argTypes: {
    initialCart: { control: false },
  },
  parameters: {
    // The page fills the window, as in an app.
    layout: "fullscreen",
  },
  decorators: [
    (Story) => (
      <div className="flex min-h-screen flex-col bg-page">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof EcommerceListPage>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The page with the 16 products: the first page of the grid, no filter, an empty cart. */
export const Default: Story = {};

/** No product matches the search: the EmptyState in the place of the grid, with a button that clears the filters. */
export const Empty: Story = {
  args: { initialSearch: "purple umbrella" },
};

/** The list is loading: the filters stay, and the grid shows the gray shapes of 6 cards (Skeleton). */
export const Loading: Story = {
  args: { loading: true },
};

/** The cart open, with 3 lines: the quantity field of each, the summary and the checkout button. The badge on the cart button counts the items. */
export const CartOpen: Story = {
  args: {
    initialCartOpen: true,
    initialCart: [
      { productId: "p1", quantity: "2" },
      { productId: "p3", quantity: "1" },
      { productId: "p7", quantity: "1" },
    ],
  },
};

"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { getDisplayPrice, type Product } from "@/lib/mock-products";
import { useLocale } from "@/lib/locale-context";
import WishlistQuickButton from "@/components/wishlist-quick-button";

type SortOption = "featured" | "price-low" | "price-high";

// ---------- Price buckets ----------
// Fixed ranges (like a real storefront's price filter), but every count
// next to them is computed live from whatever is in `products` — so as
// SKUs are added the counts move on their own, no manual upkeep needed.
const PRICE_RANGES = [
  { key: "u25", label: "Under ₹25,000", min: 0, max: 25000 },
  { key: "25-50", label: "₹25,000 – ₹50,000", min: 25000, max: 50000 },
  { key: "50-75", label: "₹50,000 – ₹75,000", min: 50000, max: 75000 },
  { key: "75-100", label: "₹75,000 – ₹1,00,000", min: 75000, max: 100000 },
  { key: "100plus", label: "Above ₹1,00,000", min: 100000, max: Infinity },
] as const;

function priceInRange(price: number, key: string) {
  const range = PRICE_RANGES.find((r) => r.key === key);
  if (!range) return false;
  return price >= range.min && price < range.max;
}

// ---------- Weight buckets ----------
// Client asked to mirror the filter set CaratLane shows on their Rings page
// (caratlane.com/jewellery/rings.html), which includes a gold-weight filter
// (their buckets: 0-2g / 2-5g / 5-10g / 10-20g). Our current catalogue only
// spans ~0.6g-5g (small pieces — studs, a nose pin, two rings), so those exact
// buckets would leave most of them empty; scaled down to match what's
// actually in `products` today. "Above 5g" is kept even though nothing's in
// it yet so heavier future pieces (bangles, chains) have somewhere to land
// without this needing another edit.
const WEIGHT_RANGES = [
  { key: "u1", label: "Under 1g", min: 0, max: 1 },
  { key: "1-2", label: "1g – 2g", min: 1, max: 2 },
  { key: "2-3", label: "2g – 3g", min: 2, max: 3 },
  { key: "3-5", label: "3g – 5g", min: 3, max: 5 },
  { key: "5plus", label: "Above 5g", min: 5, max: Infinity },
] as const;

function weightInRange(weight: number, key: string) {
  const range = WEIGHT_RANGES.find((r) => r.key === key);
  if (!range) return false;
  return weight >= range.min && weight < range.max;
}

type Filters = {
  categories: string[];
  metals: string[];
  priceRanges: string[];
  weights: string[];
  sizes: string[];
  diamondOnly: boolean;
  signatureOnly: boolean;
};

const EMPTY_FILTERS: Filters = {
  categories: [],
  metals: [],
  priceRanges: [],
  weights: [],
  sizes: [],
  diamondOnly: false,
  signatureOnly: false,
};

function toggleInArray(list: string[], value: string) {
  return list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
}

// Checks a product against every filter group EXCEPT the one named in
// `ignoreGroup` — used to compute each filter option's own count against
// "everything else you've already picked," the way real storefront filter
// counts work (pick a category, and the metal counts update to match it).
function productMatches(p: Product, f: Filters, ignoreGroup?: keyof Filters, goldRate?: number) {
  const price = getDisplayPrice(p, goldRate);

  const categoryOk =
    ignoreGroup === "categories" || f.categories.length === 0 || f.categories.includes(p.category);

  const metalOk =
    ignoreGroup === "metals" ||
    f.metals.length === 0 ||
    p.metalOptions.some((m) => f.metals.includes(m.label));

  const priceOk =
    ignoreGroup === "priceRanges" ||
    f.priceRanges.length === 0 ||
    f.priceRanges.some((key) => priceInRange(price, key));

  const weightOk =
    ignoreGroup === "weights" ||
    f.weights.length === 0 ||
    f.weights.some((key) => weightInRange(p.goldWeightGrams, key));

  const sizeOk =
    ignoreGroup === "sizes" ||
    f.sizes.length === 0 ||
    (p.category === "Rings" && p.sizeOptions.some((s) => f.sizes.includes(s.label)));

  const diamondOk = ignoreGroup === "diamondOnly" || !f.diamondOnly || Boolean(p.diamond);

  const signatureOk = ignoreGroup === "signatureOnly" || !f.signatureOnly || Boolean(p.isSignature);

  return categoryOk && metalOk && priceOk && weightOk && sizeOk && diamondOk && signatureOk;
}

// Derives every filter option straight from the live catalogue (passed in as
// `products` — static + real published SKUs, see lib/products-server.ts) — a
// new product with a new metal, a new category, or a new ring size shows up
// as a new filter automatically, nothing here names today's SKUs.
function deriveFilterOptions(products: Product[]) {
  const categories: string[] = [];
  const metals: string[] = [];
  const sizesSet = new Set<number>();
  for (const p of products) {
    if (!categories.includes(p.category)) categories.push(p.category);
    for (const m of p.metalOptions) {
      if (!metals.includes(m.label)) metals.push(m.label);
    }
    if (p.category === "Rings") {
      for (const s of p.sizeOptions) {
        const n = Number(s.label);
        if (!Number.isNaN(n)) sizesSet.add(n);
      }
    }
  }
  return {
    categories,
    metals,
    sizes: Array.from(sizesSet).sort((a, b) => a - b),
  };
}

export default function ShopContent({
  products,
  goldRate,
}: {
  products: Product[];
  // [6 Dec 2026] Live 24K/10g gold rate — see components/new-arrivals-row.tsx's
  // comment on the same prop for why this is threaded down instead of fetched here.
  goldRate?: number;
}) {
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get("category");
  const collectionParam = searchParams.get("collection");
  const sortParam = searchParams.get("sort");
  const isSignatureCollection = collectionParam === "signature";
  const isBestsellers = sortParam === "bestsellers";
  const isNewArrivals = sortParam === "new";

  const { formatPrice } = useLocale();

  const options = useMemo(() => deriveFilterOptions(products), [products]);

  const normalizedInitialCategory =
    options.categories.find((c) => c.toLowerCase() === initialCategory?.toLowerCase()) ?? null;

  // 15 Dec 2026: "The Signature Collection" (homepage/collections link ->
  // /shop?collection=signature) and "Best Sellers" (?sort=bestsellers) both
  // reuse the same product.isSignature flag — but nothing in the admin forms
  // has ever set it to true for a real product (it defaults to false on
  // every Excel-batch import and every manual add), so clicking either one
  // filtered down to ZERO products and the page looked broken/empty. Rather
  // than removing the filter outright (which would make it permanently show
  // everything even once the client DOES start marking real signature
  // pieces later), only apply it when at least one product is actually
  // flagged — so today, with none flagged, both show the full catalogue
  // (what the client asked for), and the moment a product is marked
  // "Signature" in /admin/products, this starts filtering down to just
  // those pieces automatically, no code change needed then.
  const hasAnySignatureProduct = useMemo(
    () => products.some((p) => p.isSignature),
    [products]
  );

  const [filters, setFilters] = useState<Filters>({
    ...EMPTY_FILTERS,
    categories: normalizedInitialCategory ? [normalizedInitialCategory] : [],
    signatureOnly: (isSignatureCollection || isBestsellers) && hasAnySignatureProduct,
  });
  const [sort, setSort] = useState<SortOption>("featured");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Re-sync whenever the URL itself changes (e.g. clicking a homepage
  // banner while already sitting on /shop) — see the note in productMatches
  // above: Next.js reuses this component instance across /shop?... navigations,
  // so state seeded only at first mount would otherwise go stale.
  useEffect(() => {
    setFilters((prev) => ({
      ...prev,
      categories: normalizedInitialCategory ? [normalizedInitialCategory] : [],
      signatureOnly: (isSignatureCollection || isBestsellers) && hasAnySignatureProduct,
    }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [normalizedInitialCategory, isSignatureCollection, isBestsellers, hasAnySignatureProduct]);

  const filtered = useMemo(() => {
    let list = products.filter((p) => productMatches(p, filters, undefined, goldRate));
    if (sort === "price-low") {
      list = [...list].sort((a, b) => getDisplayPrice(a, goldRate) - getDisplayPrice(b, goldRate));
    } else if (sort === "price-high") {
      list = [...list].sort((a, b) => getDisplayPrice(b, goldRate) - getDisplayPrice(a, goldRate));
    }
    return list;
  }, [products, filters, sort]);

  const heading = isSignatureCollection
    ? "The Signature Collection"
    : isBestsellers
      ? "Best Sellers"
      : isNewArrivals
        ? "New Arrivals"
        : "Shop All";

  const activeFilterCount =
    filters.categories.length +
    filters.metals.length +
    filters.priceRanges.length +
    filters.weights.length +
    filters.sizes.length +
    (filters.diamondOnly ? 1 : 0) +
    (filters.signatureOnly ? 1 : 0);

  function clearAll() {
    setFilters(EMPTY_FILTERS);
  }

  const sidebar = (
    <div>
      <div className="flex items-center justify-between">
        <p className="flex items-center gap-2 text-[15px] font-semibold uppercase leading-[1.2] tracking-[0.1em] text-ink">
          Filters
          {activeFilterCount > 0 && (
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-antiquegold text-[13px] font-medium text-softwhite">
              {activeFilterCount}
            </span>
          )}
        </p>
        {activeFilterCount > 0 && (
          <button
            onClick={clearAll}
            className="text-[13px] font-medium uppercase leading-[1.2] tracking-[0.08em] text-antiquegold underline underline-offset-4"
          >
            Clear All
          </button>
        )}
      </div>

      <ExpandableFilterGroup
        title="Product Type"
        items={options.categories.map((cat) => {
          const count = products.filter(
            (p) => p.category === cat && productMatches(p, filters, "categories", goldRate)
          ).length;
          return (
            <FilterCheckbox
              key={cat}
              checked={filters.categories.includes(cat)}
              onChange={() =>
                setFilters((f) => ({ ...f, categories: toggleInArray(f.categories, cat) }))
              }
              label={cat}
              count={count}
            />
          );
        })}
      />

      {/* [28 Dec 2026, client] "comment down metal ... filter" — Metal
          filter hidden site-wide (Rings and every other category share this
          one sidebar component, so there's no separate "Rings" version to
          target). Commented out, not deleted, so it's a one-line revert if
          it's wanted back.
      <ExpandableFilterGroup
        title="Metal"
        items={options.metals.map((metal) => {
          const count = products.filter(
            (p) =>
              p.metalOptions.some((m) => m.label === metal) &&
              productMatches(p, filters, "metals", goldRate)
          ).length;
          return (
            <FilterCheckbox
              key={metal}
              checked={filters.metals.includes(metal)}
              onChange={() => setFilters((f) => ({ ...f, metals: toggleInArray(f.metals, metal) }))}
              label={metal}
              count={count}
            />
          );
        })}
      />
      */}

      <FilterGroup title="Price">
        {PRICE_RANGES.map((range) => {
          const count = products.filter(
            (p) =>
              priceInRange(getDisplayPrice(p, goldRate), range.key) &&
              productMatches(p, filters, "priceRanges", goldRate)
          ).length;
          return (
            <FilterCheckbox
              key={range.key}
              checked={filters.priceRanges.includes(range.key)}
              onChange={() =>
                setFilters((f) => ({ ...f, priceRanges: toggleInArray(f.priceRanges, range.key) }))
              }
              label={range.label}
              count={count}
            />
          );
        })}
      </FilterGroup>

      <FilterGroup title="Weight">
        {WEIGHT_RANGES.map((range) => {
          const count = products.filter(
            (p) =>
              weightInRange(p.goldWeightGrams, range.key) &&
              productMatches(p, filters, "weights", goldRate)
          ).length;
          return (
            <FilterCheckbox
              key={range.key}
              checked={filters.weights.includes(range.key)}
              onChange={() =>
                setFilters((f) => ({ ...f, weights: toggleInArray(f.weights, range.key) }))
              }
              label={range.label}
              count={count}
            />
          );
        })}
      </FilterGroup>

      {/* [28 Dec 2026, client] "comment down ... ring size and diamond
          filter" — both hidden the same way as Metal above (commented out,
          not deleted).
      {options.sizes.length > 0 &&
        (filters.categories.length === 0 || filters.categories.includes("Rings")) && (
          <ExpandableFilterGroup
            title="Ring Size"
            items={options.sizes.map((size) => {
              const label = String(size);
              const count = products.filter(
                (p) =>
                  p.category === "Rings" &&
                  p.sizeOptions.some((s) => s.label === label) &&
                  productMatches(p, filters, "sizes", goldRate)
              ).length;
              return (
                <FilterCheckbox
                  key={label}
                  checked={filters.sizes.includes(label)}
                  onChange={() => setFilters((f) => ({ ...f, sizes: toggleInArray(f.sizes, label) }))}
                  label={label}
                  count={count}
                />
              );
            })}
          />
        )}

      <ExpandableFilterGroup
        title="Diamond"
        items={[
          <FilterCheckbox
            key="diamond"
            checked={filters.diamondOnly}
            onChange={() => setFilters((f) => ({ ...f, diamondOnly: !f.diamondOnly }))}
            label="With Diamond"
            count={products.filter((p) => Boolean(p.diamond) && productMatches(p, filters, "diamondOnly", goldRate)).length}
          />,
        ]}
      />
      */}

      <ExpandableFilterGroup
        title="Collections"
        items={[
          <FilterCheckbox
            key="signature"
            checked={filters.signatureOnly}
            onChange={() => setFilters((f) => ({ ...f, signatureOnly: !f.signatureOnly }))}
            label="Signature Collection"
            count={
              products.filter((p) => Boolean(p.isSignature) && productMatches(p, filters, "signatureOnly", goldRate))
                .length
            }
          />,
        ]}
      />
    </div>
  );

  return (
    <main className="mx-auto max-w-7xl px-6 py-12 lg:px-10 lg:py-16">
      <div className="mb-8">
        <h1 className="font-display text-[29px] font-medium leading-[1.05] tracking-[-0.01em] text-ink sm:text-[39px]">
          {heading}
        </h1>
        <p className="mt-2 text-[16px] leading-[1.6] text-muted">{filtered.length} pieces</p>
      </div>

      <div className="mb-6 flex items-center justify-between gap-4 border-b border-line pb-5 lg:hidden">
        <button
          onClick={() => setMobileFiltersOpen(true)}
          className="flex items-center gap-2 border border-line px-4 py-2.5 text-[13px] font-medium uppercase leading-[1.2] tracking-[0.08em] text-ink"
        >
          Filters
          {activeFilterCount > 0 && (
            <span className="flex h-4 w-4 items-center justify-center rounded-full bg-antiquegold text-[12px] text-softwhite">
              {activeFilterCount}
            </span>
          )}
        </button>
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value as SortOption)}
          className="border border-line bg-ivory px-3 py-2 text-[13px] font-medium uppercase leading-[1.2] tracking-[0.08em] text-charcoal outline-none focus:border-ink"
        >
          <option value="featured">Featured</option>
          <option value="price-low">Price: Low to High</option>
          <option value="price-high">Price: High to Low</option>
        </select>
      </div>

      <div className="lg:grid lg:grid-cols-[240px_1fr] lg:gap-10">
        {/* Sidebar — desktop. Client reported (7 Oct 2026) that scrolling
            down the product grid made the filters disappear — the aside
            was a plain block in the grid, only as tall as its own filter
            list, so once you scrolled past that it was gone while the
            (much taller) product grid kept going. `sticky` pins it to the
            viewport as you scroll; `top-24` clears the site header (~76px)
            with a little breathing room; `max-h-[calc(100vh-6rem)]` +
            `overflow-y-auto` keeps it fully reachable and independently
            scrollable on short viewports instead of ever being clipped. */}
        {/* `no-scrollbar` (defined in app/globals.css, already used on the
            New Arrivals row) hides the native track+thumb bar here too —
            client found the themed dark/gold scrollbar inside the sidebar
            visually heavy next to the filter list (10 Oct 2026). Scrolling
            still works via wheel/trackpad/touch, just no visible bar. */}
        <aside className="no-scrollbar hidden lg:sticky lg:top-24 lg:block lg:max-h-[calc(100vh-6rem)] lg:self-start lg:overflow-y-auto">
          {sidebar}
        </aside>

        {/* Sidebar — mobile drawer */}
        {mobileFiltersOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <div
              className="absolute inset-0 bg-ink/40"
              onClick={() => setMobileFiltersOpen(false)}
            />
            <div className="absolute inset-y-0 left-0 w-[85vw] max-w-sm overflow-y-auto bg-white p-6 shadow-xl">
              <div className="mb-6 flex items-center justify-between">
                <p className="text-[15px] font-semibold uppercase leading-[1.2] tracking-[0.1em] text-ink">
                  Filters
                </p>
                <button
                  onClick={() => setMobileFiltersOpen(false)}
                  aria-label="Close filters"
                  className="text-2xl leading-none text-charcoal"
                >
                  ×
                </button>
              </div>
              {sidebar}
              <button
                onClick={() => setMobileFiltersOpen(false)}
                className="mt-8 w-full bg-ink py-3.5 text-[13px] font-medium uppercase leading-[1.2] tracking-[0.08em] text-white"
              >
                Show {filtered.length} Results
              </button>
            </div>
          </div>
        )}

        {/* Results */}
        <div>
          <div className="mb-6 hidden items-center justify-end lg:flex">
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as SortOption)}
              className="border border-line bg-ivory px-3 py-2 text-[13px] font-medium uppercase leading-[1.2] tracking-[0.08em] text-charcoal outline-none focus:border-ink sm:text-[14px]"
            >
              <option value="featured">Featured</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
            </select>
          </div>

          {filtered.length === 0 ? (
            <p className="py-20 text-center text-[16px] leading-[1.6] text-muted">
              No pieces found. Try clearing a few filters.
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-x-2 gap-y-8 sm:grid-cols-3 sm:gap-x-3 lg:grid-cols-3 lg:gap-x-6 lg:gap-y-12">
              {/* [1 Jan 2027, client] "individual cards update for every
                  product... thoda size increase karna hein" — applied
                  across the board (this grid is shared by every category,
                  Rings included, since there's one Shop page). Kept the
                  same products-per-row count at every breakpoint (client
                  said "jo best lage" when asked fewer-bigger-cards vs.
                  same-row-count, and a column-count cut would mean
                  noticeably fewer products per scroll, a bigger tradeoff
                  than "thoda" asked for). Instead: gaps trimmed a little
                  (more of the row's width goes to each card instead of the
                  space between them), the photo's own padding trimmed a
                  little (so more of the card is photo), and the caption
                  text/box bumped up a notch — together the cards read as
                  genuinely bigger without touching how many fit in a row. */}
              {filtered.map((product) => (
                <div
                  key={product.slug}
                  className="group relative transition-all duration-300 ease-out hover:z-10 hover:scale-[1.04] hover:shadow-[0_18px_40px_-14px_rgba(0,0,0,0.3)]"
                >
                  {/* Mobile product photos were cramped (9 Oct 2026, client
                      flagged): the card was a perfect square, and on a
                      2-per-row phone layout that left barely ~60px of
                      actual image height once the fixed-height caption
                      block and padding were subtracted. `aspect-[4/5]`
                      (portrait, not square) on mobile only gives the photo
                      roughly double the room; `sm:aspect-square` keeps
                      tablet/desktop exactly as before. Caption height
                      shrunk 88px -> 72px on mobile to match (text still
                      fits — category label + 2-line name + price). */}
                  <Link
                    href={`/product/${product.slug}`}
                    className="relative block aspect-[4/5] bg-white p-1.5 sm:aspect-square sm:p-2.5 lg:p-2"
                  >
                    <div className="relative h-[calc(100%-78px)] overflow-hidden sm:h-[calc(100%-112px)] lg:h-[calc(100%-88px)]">
                      <Image
                        src={product.images[0]}
                        alt={product.name}
                        fill
                        className="object-contain transition-transform duration-500 group-hover:scale-105"
                        sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
                      />
                    </div>
                    <div className="flex h-[78px] flex-col items-center justify-center overflow-hidden px-1 text-center sm:h-[112px] lg:h-[88px]">
                      <p className="text-[15px] font-semibold uppercase leading-[1.2] tracking-[0.14em] text-antiquegold sm:text-[16px]">
                        {product.category}
                      </p>
                      <p className="mt-1 line-clamp-2 w-full text-[16px] font-medium leading-[1.35] text-ink sm:text-[17px] lg:text-[16px]">
                        {product.name}
                      </p>
                      <p className="mt-1 text-[16px] leading-[1.35] text-muted">
                        {formatPrice(getDisplayPrice(product, goldRate))}
                      </p>
                    </div>
                  </Link>
                  <WishlistQuickButton slug={product.slug} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}

function FilterGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mt-6 border-t border-line pt-6 first:mt-6 first:border-t-0 first:pt-0">
      <p className="mb-3 font-display text-[18px] font-medium leading-[1.1] text-ink">{title}</p>
      <div className="space-y-3">{children}</div>
    </div>
  );
}

// Same as FilterGroup, but only shows the first `limit` options and hides the
// rest behind a "View More" toggle — for groups that can grow long (ring
// sizes, metals, categories as the catalogue grows). Price intentionally
// keeps using plain FilterGroup above since its 5 fixed ranges should always
// be fully visible.
function ExpandableFilterGroup({
  title,
  items,
  limit = 4,
}: {
  title: string;
  items: React.ReactNode[];
  limit?: number;
}) {
  const [expanded, setExpanded] = useState(false);
  const visible = expanded ? items : items.slice(0, limit);
  const hiddenCount = items.length - limit;

  return (
    <div className="mt-6 border-t border-line pt-6 first:mt-6 first:border-t-0 first:pt-0">
      <p className="mb-3 font-display text-[18px] font-medium leading-[1.1] text-ink">{title}</p>
      <div className="space-y-3">{visible}</div>
      {hiddenCount > 0 && (
        <button
          type="button"
          onClick={() => setExpanded((e) => !e)}
          className="mt-3 text-[13px] font-medium uppercase leading-[1.2] tracking-[0.08em] text-antiquegold underline underline-offset-4"
        >
          {expanded ? "View Less" : `View More (+${hiddenCount})`}
        </button>
      )}
    </div>
  );
}

function FilterCheckbox({
  checked,
  onChange,
  label,
  count,
}: {
  checked: boolean;
  onChange: () => void;
  label: string;
  count: number;
}) {
  return (
    <label
      className={`flex cursor-pointer items-center gap-2.5 text-[16px] leading-[1.35] ${
        count === 0 && !checked ? "text-muted/50" : "text-charcoal"
      }`}
    >
      <input
        type="checkbox"
        checked={checked}
        onChange={onChange}
        disabled={count === 0 && !checked}
        className="h-4 w-4 shrink-0 cursor-pointer border-line accent-[#B48851]"
      />
      <span>
        {label} <span className="text-muted">({count})</span>
      </span>
    </label>
  );
}

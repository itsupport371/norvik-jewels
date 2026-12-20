'use client';

import { useState, useMemo, useEffect, useRef } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import type { Product, OptionChoice } from '@/lib/mock-products';
import {
  CLARITY_GRADES,
  CLARITY_ALLOWED_COLORS,
  stockFor,
  COLOR_CHARGE_PERCENT,
  CLARITY_CHARGE_PERCENT,
  DIAMOND_QUALITY_TIERS,
} from '@/lib/mock-products';
import ProductSpecifications from '@/components/product-specifications';
import RelatedProducts from '@/components/related-products';
import { calculatePrice, MAKING_CHARGE_PER_GRAM } from '@/lib/pricing';
import { useWishlist } from '@/lib/wishlist-context';
import { useCart } from '@/lib/cart-context';
import { useLocale } from '@/lib/locale-context';

// Was a fixed constant (every product's diamond was hard-locked to SI1
// clarity, only Color was pickable) — now just the starting value of the
// `clarityKey` state below, since Clarity became user-selectable too (client
// asked to mirror how CaratLane's "Customise" panel lets you pick a real
// diamond-quality tier, not just a color swatch — Sep 2026).
const DEFAULT_CLARITY = 'SI1';

function extractKarat(metalLabel: string): 9 | 14 | 18 {
  const match = metalLabel.match(/^(\d+)/);
  const num = match ? parseInt(match[1], 10) : 18;
  if (num === 9 || num === 14 || num === 18) return num;
  return 18;
}

function CardGrid({
  label,
  cards,
  selected,
  onSelect,
}: {
  label: string;
  cards: { key: string; title: string; sublabel?: string; stock: string; selected: boolean }[];
  selected: string;
  onSelect: (key: string) => void;
}) {
  return (
    <div>
      <label className="mb-2.5 block text-[14px] font-semibold uppercase leading-[1.2] tracking-[0.14em] text-antiquegold sm:text-[15px]">
        {label}
      </label>
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
        {cards.map((card) => (
          <button
            key={card.key}
            type="button"
            onClick={() => onSelect(card.key)}
            className={`flex flex-col items-center gap-1.5 border px-2 py-3 text-center transition-colors ${
              card.key === selected
                ? 'border-ink bg-ink text-white'
                : 'border-line bg-ivory text-charcoal hover:border-ink'
            }`}
          >
            <span className="text-[15px] font-medium leading-[1.35]">{card.title}</span>
            {card.sublabel && (
              <span
                className={`text-[12px] leading-[1.2] ${
                  card.key === selected ? 'text-white/70' : 'text-muted'
                }`}
              >
                {card.sublabel}
              </span>
            )}
            {card.stock && (
              <span
                className={`mt-1 rounded-full px-2 py-0.5 text-[12px] ${
                  card.key === selected ? 'bg-ivory/15 text-white' : 'bg-[#F1EEE8] text-charcoal'
                }`}
              >
                {card.stock}
              </span>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}

export default function ProductConfigurator({
  product,
  related,
  goldRate24kPer10g,
}: {
  product: Product;
  related: Product[];
  // [6 Dec 2026] Used to be a direct import of the hardcoded
  // TEST_GOLD_RATE_24K_PER_10G constant. This is a client component, so it
  // can't fetch the live rate itself — its parent (app/product/[slug]/
  // page.tsx) fetches it server-side via lib/gold-rate.ts and passes it
  // down here. See lib/gold-rate.ts for the full story.
  goldRate24kPer10g: number;
}) {
  const router = useRouter();
  const [activeImage, setActiveImage] = useState(0);
  // "You May Also Like" is now hidden-by-default on both web and mobile —
  // client asked to drop the "Show More" text button and instead trigger it
  // from a small icon alongside Wishlist/Share, matching their look, with
  // the related grid only appearing once that icon is tapped (6 Oct 2026).
  // Lifted up here (was local state inside related-products.tsx) since the
  // trigger icon now lives in this component, not inside that one.
  const [showRelated, setShowRelated] = useState(false);
  // Fix (9 Oct 2026): client reported the mobile icon "doesn't open" You May
  // Also Like. It actually did toggle `showRelated` fine — the bug was
  // purely positional: on mobile the icon sits right under the main photo,
  // near the TOP of the page, but the related grid it reveals only renders
  // much further down (after the whole configurator + Specifications, in
  // normal single-column document order) — so nothing visibly changed
  // anywhere near where the shopper just tapped, and it read as broken.
  // Scrolling the revealed section into view on toggle makes the open
  // action actually visible instead of silently happening off-screen.
  const mobileRelatedRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (showRelated) {
      mobileRelatedRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [showRelated]);
  const [metalKey, setMetalKey] = useState(product.metalOptions[0].label);
  const [sizeKey, setSizeKey] = useState<string | null>(
    () => product.sizeOptions.find((o) => o.label === '9')?.label ?? null
  );
  const [added, setAdded] = useState(false);
  const { isWishlisted, toggleWishlist } = useWishlist();
  const { addToCart } = useCart();
  const { formatPrice } = useLocale();
  const wishlisted = isWishlisted(product.slug);
  const [customizing, setCustomizing] = useState(false);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [buyLoading, setBuyLoading] = useState(false);

  // `product.diamond` is the OLDER, narrower "full config" flag (shape/cut/
  // carat/certification options) — it's only ever set by hand, never by the
  // admin Excel importer (which always writes `diamond: null`, "fixed/pavé
  // design", even when the row has real diamondCaratTotal/diamondPieceCount
  // data — see app/admin/products/import/page.tsx). So `hasDiamond` below
  // is false for every imported product, rings included.
  const hasDiamond = Boolean(product.diamond);
  const [clarityKey, setClarityKey] = useState(DEFAULT_CLARITY);
  const [colorKey, setColorKey] = useState('D-F');

  // Rings-only CaratLane-style combined "Diamond Quality" tier (9 Oct
  // 2026) — see DIAMOND_QUALITY_TIERS in lib/mock-products.ts for why.
  // Separate state from clarityKey/colorKey above so non-ring categories
  // are completely untouched; 'GH-SI' as the default matches CaratLane's
  // own middle/"Classic" tier rather than their cheapest or priciest.
  //
  // Fix (10 Oct 2026): the tier picker was gated on `hasDiamond` (i.e.
  // `product.diamond`) just like the old Clarity/Color pickers were — but
  // since EVERY imported ring has `product.diamond: null` (see above), the
  // picker never rendered on any real catalogue ring, only on a
  // hand-built product with a full diamond config. CaratLane shows its
  // quality badge on every diamond ring, including plain fixed-pavé
  // designs with no swappable shape/cut/carat — so for rings specifically,
  // "has diamonds worth a quality tier" should mean "has real diamond
  // weight data" (`diamondCaratTotal > 0`, the same test
  // product-specifications.tsx already uses), not "has a full config".
  // Other categories are untouched — still gated on `hasDiamond` as
  // before, since that's a separate, pre-existing feature this request
  // never asked to change.
  //
  // Extended to Earrings too (10 Oct 2026, "earring ka bhi dekh le") —
  // checked CaratLane's earrings.html and an actual earring PDP's
  // Customisation panel, same single combined "Diamond" tier picker as
  // rings (see DIAMOND_QUALITY_TIERS comment in lib/mock-products.ts).
  // Kept the name `isRing` for a minimal diff on every other usage below —
  // it really means "this category uses the combined Diamond Quality tier
  // picker instead of separate Clarity/Color".
  const isRing = product.category === 'Rings' || product.category === 'Earrings';
  const hasAnyDiamond = (product.diamondCaratTotal ?? 0) > 0;
  // Default changed GH-SI -> IJ-SI (6 Nov 2026, client/Neha instruction:
  // "default IJSI rakh") — lowest Diamond Quality tier, so the PDP starts on
  // the lowest/most-affordable price by default.
  const [diamondQualityTier, setDiamondQualityTier] = useState('IJ-SI');

  const allowedColors = useMemo(
    () => CLARITY_ALLOWED_COLORS[clarityKey] ?? [],
    [clarityKey]
  );

  // Real sourcing constraint (see CLARITY_ALLOWED_COLORS in mock-products.ts):
  // not every Color is available at every Clarity. If the shopper picks a
  // Clarity that doesn't offer their currently-selected Color, fall back to
  // the first Color that IS available at the new Clarity, instead of leaving
  // them on a combination that was never actually purchasable.
  useEffect(() => {
    if (allowedColors.length > 0 && !allowedColors.includes(colorKey)) {
      setColorKey(allowedColors[0]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clarityKey]);

  useMemo(() => {
    if (!product.metalImages) return;
    const metalColor = product.metalOptions.find((m) => m.label === metalKey)?.metalColor;
    if (metalColor && product.metalImages[metalColor]) {
      const idx = product.images.indexOf(product.metalImages[metalColor]);
      if (idx !== -1) setActiveImage(idx);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [metalKey]);

  // ---------- Single source of truth for pricing ----------
  // Both the price shown at the top and the Specifications table below use
  // this exact same calculation, so they can never disagree. Every
  // selectable option (metal, size, diamond quality) feeds into it.
  const needsSize = product.sizeOptions.length > 1;
  const karat = extractKarat(metalKey);

  // Ring size changes gold weight — larger sizes use a bit more metal.
  // Fix (10 Oct 2026, "har ek size change pe 100 milli add kar wt" — was an
  // mm-difference-from-size-9 formula (0.03g per mm, a placeholder pending
  // real client data); replaced with what the client actually asked for: a
  // flat +0.1g (100 milligrams) per size STEP away from size 9 (the
  // default), using each size's position in the list — not the mm
  // measurement in its sublabel, which no longer factors in at all.
  const baselineIndex = product.sizeOptions.findIndex((o) => o.label === '9');
  const selectedIndex = product.sizeOptions.findIndex((o) => o.label === sizeKey);
  const sizeWeightDelta =
    needsSize && baselineIndex !== -1 && selectedIndex !== -1 ? (selectedIndex - baselineIndex) * 0.1 : 0;
  const effectiveGoldWeight = Math.max(0.1, product.goldWeightGrams + sizeWeightDelta);

  // Rings/Earrings (6 Nov 2026, client instruction: "lowest quality 120k and
  // quality increase 40k increase"): Diamond Quality is now priced with a
  // flat ₹/carat rate per tier — DIAMOND_QUALITY_TIERS[*].baseRatePerCarat
  // in lib/mock-products.ts (IJ-SI lowest ₹1,20,000/carat, +₹40,000/carat
  // per tier up to EF-VVS) — fed in as `diamondBaseRatePerCarat` below,
  // instead of the old flat ₹1L placeholder + a %. So colorChargePercent is
  // forced to 0 here for rings: the tier's old `priceChargePercent` would
  // otherwise stack a second markup on top of the new flat rate. Every
  // other category is untouched — still the separate Color+Clarity %
  // charges, gated on `hasDiamond` exactly as before; that base rate stays
  // the old 100000 placeholder pending client confirmation for those
  // categories specifically.
  const colorChargePercent = isRing
    ? 0
    : hasDiamond
      ? COLOR_CHARGE_PERCENT[colorKey] ?? 0
      : 0;
  const clarityChargePercent = hasDiamond && !isRing ? CLARITY_CHARGE_PERCENT[clarityKey] ?? 0 : 0;
  const diamondBaseRatePerCarat = isRing
    ? DIAMOND_QUALITY_TIERS.find((t) => t.key === diamondQualityTier)?.baseRatePerCarat ?? 120000
    : 100000; // placeholder — pending client confirmation (non-Ring/Earring categories)

  const rawPricing = calculatePrice({
    goldRate24kPer10g,
    desiredKarat: karat,
    goldWeightGrams: effectiveGoldWeight,
    makingChargePerGram: MAKING_CHARGE_PER_GRAM, // flat ₹1500/gm, client (30 Nov 2026)
    diamondCaratRequired: product.diamondCaratTotal ?? 0,
    diamondBaseRatePerCarat, // rings/earrings: tier-based flat rate; others: placeholder
    colorChargePercent, // 0 for rings now (quality priced via the base rate instead)
    clarityChargePercent, // now also reacts to selected Clarity (was always 0)
    cutChargePercent: 0,
    gstPercent: 3,
  });
  const goldRatePerGram = rawPricing.effectiveGoldRate;
  const goldValue = Math.round(rawPricing.goldValue);
  const diamondCharge = Math.round(rawPricing.diamondCharge);
  const makingCharge = Math.round(rawPricing.makingCharge);
  const subtotal = goldValue + diamondCharge + makingCharge;
  const gstAmount = Math.round(subtotal * 0.03);
  const grandTotal = subtotal + gstAmount;

  const canAddToBag = !needsSize || sizeKey !== null;

  // Combined "Diamond Quality" label — reused everywhere downstream (cart
  // line id/display, checkout summary, Specifications) so none of those
  // needed their own schema change. Rings (9 Oct 2026): the tier code
  // itself, e.g. "GH-SI" — a real CaratLane-style combined badge, not just
  // Color and Clarity joined with a separator. Every other category keeps
  // the previous "Color · Clarity" display (e.g. "D-F · SI1").
  const diamondQualityLabel = isRing
    ? hasAnyDiamond
      ? diamondQualityTier
      : null
    : hasDiamond
      ? `${colorKey} · ${clarityKey}`
      : null;

  // Separate Diamond Color / Diamond Clarity for the new Specifications
  // "Diamond Details" accordion (1 Dec 2026, client reference screenshots —
  // see product-specifications.tsx header comment) — same underlying data
  // as diamondQualityLabel above, just not pre-joined into one string.
  // Rings/Earrings: DIAMOND_QUALITY_TIERS already stores a real `colorRange`
  // (e.g. "I-J") and the tier key's own second segment is the clarity
  // bucket (e.g. "IJ-SI" -> "SI") — both real fields, not invented. Other
  // categories: colorKey/clarityKey are already the separate picker values.
  const diamondColorLabel = isRing
    ? hasAnyDiamond
      ? DIAMOND_QUALITY_TIERS.find((t) => t.key === diamondQualityTier)?.colorRange
      : undefined
    : hasDiamond
      ? colorKey
      : undefined;
  const diamondClarityLabel = isRing
    ? hasAnyDiamond
      ? diamondQualityTier.split('-')[1]
      : undefined
    : hasDiamond
      ? clarityKey
      : undefined;

  function handleAddToBag() {
    if (!canAddToBag) return;
    const id = [product.slug, metalKey, diamondQualityLabel ?? '', sizeKey ?? ''].join('|');
    addToCart({
      id,
      slug: product.slug,
      name: product.name,
      image: product.images[0],
      currency: product.currency,
      metalKey,
      colorKey: diamondQualityLabel ?? undefined,
      sizeKey: sizeKey ?? undefined,
      price: grandTotal,
      goldValue,
      diamondCharge,
      makingCharge,
      gstAmount,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  }

  async function handleBuyNow() {
    if (!canAddToBag || buyLoading) return;
    setBuyLoading(true);

    // Guest checkout: no login required to buy. Checkout collects an email
    // itself (pre-filled if the shopper happens to already be signed in),
    // so there's nothing to gate here anymore.
    const params = new URLSearchParams({
      slug: product.slug,
      metal: metalKey,
      price: String(grandTotal),
      // Passed through so the checkout page's Price Details block can show
      // Item Value / Making / GST for a "Buy Now" purchase without having
      // to re-run the pricing engine there.
      goldValue: String(goldValue),
      diamondCharge: String(diamondCharge),
      makingCharge: String(makingCharge),
      gstAmount: String(gstAmount),
    });
    if (diamondQualityLabel) params.set('color', diamondQualityLabel);
    if (sizeKey) params.set('size', sizeKey);

    router.push(`/checkout?${params.toString()}`);
  }

  async function handleShare() {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: product.name, url });
      } catch {
        // user cancelled — ignore
      }
    } else {
      await navigator.clipboard.writeText(url);
      alert('Link copied to clipboard');
    }
  }

  function toCards(options: OptionChoice[], selectedLabel: string) {
    return options.map((o) => ({
      key: o.label,
      title: o.label,
      sublabel: o.sublabel,
      stock: o.stock,
      selected: o.label === selectedLabel,
    }));
  }

  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-2 lg:gap-x-16 lg:gap-y-10">
      {/* Image gallery — first on mobile and desktop */}
      <div className="lg:col-start-1 lg:row-start-1">
        <div className="relative aspect-square overflow-hidden bg-white">
          <Image
            src={product.images[activeImage]}
            alt={product.name}
            fill
            priority
            className="object-contain"
            sizes="(min-width: 1024px) 45vw, 100vw"
          />
          {/* Prev/Next arrows directly on the main photo — client asked so
              shoppers can switch photos right there with one tap, instead of
              having to reach the thumbnail row below (which on a phone can
              mean scrolling first) (25 Sep 2026). Wraps at both ends; only
              shown when there's more than one photo to switch between. */}
          {product.images.length > 1 && (
            <>
              <button
                type="button"
                onClick={() =>
                  setActiveImage((i) => (i - 1 + product.images.length) % product.images.length)
                }
                aria-label="Previous photo"
                className="absolute left-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/85 text-ink shadow-md transition-colors hover:bg-white sm:h-10 sm:w-10"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M15 18l-6-6 6-6" />
                </svg>
              </button>
              <button
                type="button"
                onClick={() => setActiveImage((i) => (i + 1) % product.images.length)}
                aria-label="Next photo"
                className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/85 text-ink shadow-md transition-colors hover:bg-white sm:h-10 sm:w-10"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M9 6l6 6-6 6" />
                </svg>
              </button>
              <span className="absolute bottom-2 right-2 rounded-full bg-ink/60 px-2 py-0.5 text-[13px] font-medium leading-[1.2] text-white">
                {activeImage + 1} / {product.images.length}
              </span>
            </>
          )}

        </div>

        {/* Wishlist + Share on mobile/tablet — moved OFF the photo itself and
            into their own row underneath it (5 Oct 2026). They used to float
            absolutely at top-right of the image, directly above the "Next
            photo" arrow (also right-2, vertically centered) — on narrow
            phones the two stacked icon buttons there left very little
            clearance above the arrow and visually overlapped it. Taking them
            out of the absolute overlay entirely removes that risk for good,
            instead of just nudging pixel offsets around. `lg:hidden` since
            the price-row pair below (`hidden lg:flex`) takes over on
            desktop. Same handlers/state as that pair — just a second place
            to trigger them. */}
        <div className="mt-2 flex items-center justify-end gap-2 lg:hidden">
          <button
            onClick={() => toggleWishlist(product.slug)}
            aria-label="Add to wishlist"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-line text-ink transition-colors hover:border-ink"
          >
            <svg
              width="17"
              height="17"
              viewBox="0 0 24 24"
              fill={wishlisted ? '#B8935A' : 'none'}
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
            </svg>
          </button>
          <button
            onClick={handleShare}
            aria-label="Share this product"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-line text-ink transition-colors hover:border-ink"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
              <circle cx="18" cy="5" r="3" />
              <circle cx="6" cy="12" r="3" />
              <circle cx="18" cy="19" r="3" />
              <line x1="8.6" y1="10.5" x2="15.4" y2="6.5" />
              <line x1="8.6" y1="13.5" x2="15.4" y2="17.5" />
            </svg>
          </button>
          <button
            onClick={() => setShowRelated((v) => !v)}
            aria-label={showRelated ? 'Hide similar products' : 'Show similar products'}
            aria-pressed={showRelated}
            className={`flex h-9 w-9 items-center justify-center rounded-full border transition-colors ${
              showRelated ? 'border-ink bg-ink text-white' : 'border-line text-ink hover:border-ink'
            }`}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="3" width="7" height="7" rx="1" />
              <rect x="14" y="3" width="7" height="7" rx="1" />
              <rect x="3" y="14" width="7" height="7" rx="1" />
              <rect x="14" y="14" width="7" height="7" rx="1" />
            </svg>
          </button>
        </div>

        {/* Thumbnail strip — on mobile this now scrolls horizontally
            (`overflow-x-auto`) with `shrink-0` thumbnails instead of
            overflowing/clipping past the image's width when there are 4+
            photos (5 Oct 2026, found while fixing the overlap above). */}
        {product.images.length > 1 && (
          <div className="mt-3 flex gap-3 overflow-x-auto pb-1">
            {product.images.map((img, i) => (
              <button
                key={img}
                onClick={() => setActiveImage(i)}
                className={`relative h-20 w-20 shrink-0 overflow-hidden bg-white transition-opacity ${
                  activeImage === i ? 'opacity-100 ring-1 ring-black' : 'opacity-60 hover:opacity-90'
                }`}
              >
                <Image src={img} alt="" fill className="object-contain" sizes="80px" />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Details & configurator — second on mobile, right column on desktop */}
      <div className="lg:col-start-2 lg:row-start-1">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="font-sans text-[16px] font-medium leading-[1.35] text-ink sm:text-[17px]">
              {product.name}
            </h1>
            {/* [8 Dec 2026] Client: Tanmaniya (mangalsutra-style) pieces are
                sold as the pendant only, no chain included — note this on
                the product page ONLY, not on listing cards (shop/search/
                wishlist/home), per client's follow-up correction. Rendered
                here rather than baked into the stored `name`, so it never
                leaks onto any card that reuses product.name. */}
            {product.category === 'Tanmaniya' && (
              <p className="mt-1 text-[14px] text-muted">(No Chain, Only Pendant)</p>
            )}
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between gap-3">
          <span className="text-[17px] font-medium leading-[1.35] text-ink">
            {formatPrice(grandTotal)}
          </span>
          <div className="hidden gap-2 lg:flex">
            <button
              onClick={() => toggleWishlist(product.slug)}
              aria-label="Add to wishlist"
              className="flex h-10 w-10 items-center justify-center border border-line text-ink transition-colors hover:border-ink"
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill={wishlisted ? '#B8935A' : 'none'}
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
              </svg>
            </button>
            <button
              onClick={handleShare}
              aria-label="Share this product"
              className="flex h-10 w-10 items-center justify-center border border-line text-ink transition-colors hover:border-ink"
            >
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
                <circle cx="18" cy="5" r="3" />
                <circle cx="6" cy="12" r="3" />
                <circle cx="18" cy="19" r="3" />
                <line x1="8.6" y1="10.5" x2="15.4" y2="6.5" />
                <line x1="8.6" y1="13.5" x2="15.4" y2="17.5" />
              </svg>
            </button>
          </div>
        </div>

        <p className="mt-5 max-w-md text-[16px] leading-[1.6] text-charcoal sm:text-[17px]">
          {product.description}
        </p>

        {/* Compact summary bar — default view */}
        {!customizing && (
          <div className="mt-8 flex divide-x divide-line border border-line">
            {needsSize && (
              <div className="flex-1 px-3 py-3">
                <p className="text-[14px] font-semibold uppercase leading-[1.2] tracking-[0.14em] text-antiquegold sm:text-[15px]">Size</p>
                <p className="mt-0.5 text-[15px] font-medium leading-[1.35] text-ink sm:text-[16px]">
                  {sizeKey ?? 'Select'}
                </p>
              </div>
            )}
            <div className="flex-1 px-3 py-3">
              <p className="text-[14px] font-semibold uppercase leading-[1.2] tracking-[0.14em] text-antiquegold sm:text-[15px]">Metal</p>
              <p className="mt-0.5 truncate text-[15px] font-medium leading-[1.35] text-ink sm:text-[16px]">{metalKey}</p>
            </div>
            {/* `diamondQualityLabel` already self-encodes null vs. a real
                value for both rings (hasAnyDiamond) and other categories
                (hasDiamond) — see its definition above — so checking it
                directly here (instead of `hasDiamond`) is what makes this
                show up for imported rings too. */}
            {diamondQualityLabel && (
              <div className="flex-1 px-3 py-3">
                <p className="text-[14px] font-semibold uppercase leading-[1.2] tracking-[0.14em] text-antiquegold sm:text-[15px]">Diamond Quality</p>
                <p className="mt-0.5 text-[15px] font-medium leading-[1.35] text-ink sm:text-[16px]">{diamondQualityLabel}</p>
              </div>
            )}
            <button
              onClick={() => setCustomizing(true)}
              className="bg-[#B8935A] px-5 text-[13px] font-medium uppercase leading-[1.2] tracking-[0.08em] text-ink transition-opacity hover:opacity-90 sm:text-[14px]"
            >
              Customise
            </button>
          </div>
        )}

        {/* Size guide banner */}
        {!customizing && needsSize && (
          <div className="mt-3 flex items-center justify-between bg-[#F3EFFB] px-4 py-3">
            <p className="text-[16px] leading-[1.6] text-charcoal">Not sure about your ring size?</p>
            <button
              onClick={() => setSizeGuideOpen(true)}
              className="flex items-center gap-1.5 text-[13px] font-medium uppercase leading-[1.2] tracking-[0.08em] text-[#7C5CBF] transition-opacity hover:opacity-75"
            >
              Learn How
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <circle cx="12" cy="12" r="9" />
                <path d="M10 8.5l5 3.5-5 3.5z" fill="currentColor" stroke="none" />
              </svg>
            </button>
          </div>
        )}

        {/* Ring size guide modal */}
        {sizeGuideOpen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-ink/60 p-4"
            onClick={() => setSizeGuideOpen(false)}
          >
            <div
              className="relative max-h-[90vh] max-w-3xl overflow-auto bg-ivory p-2"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={() => setSizeGuideOpen(false)}
                aria-label="Close"
                className="absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-ivory text-ink shadow"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
              <Image
                src="/images/ring-size-guide.jpg"
                alt="Norvik Jewels ring size guide"
                width={1819}
                height={865}
                className="h-auto w-full"
              />
            </div>
          </div>
        )}

        {/* Expanded configurator */}
        {customizing && (
          <div className="mt-8 space-y-7">
            <CardGrid
              label="Choice of Metal"
              cards={toCards(product.metalOptions, metalKey)}
              selected={metalKey}
              onSelect={setMetalKey}
            />

            {/* Fix (10 Oct 2026): was `hasDiamond && product.diamond` — but
                `product.diamond` is always null for imported products (see
                `hasAnyDiamond` comment above), so this whole section,
                ring tier picker included, never rendered for any real
                catalogue ring. Rings now only need `hasAnyDiamond`; the
                non-ring Clarity/Color branch keeps the original, untouched
                `hasDiamond && product.diamond` check. */}
            {((isRing && hasAnyDiamond) || (!isRing && hasDiamond && product.diamond)) && (
              <div className="border-t border-line pt-7">
                <p className="mb-5 text-[14px] font-semibold uppercase leading-[1.2] tracking-[0.14em] text-antiquegold sm:text-[15px]">
                  Diamond Details
                </p>
                <div className="space-y-6">
                  {isRing ? (
                    /* Rings + Earrings (9-10 Oct 2026): one combined "Diamond
                       Quality" tier pill instead of separate Clarity + Color
                       pickers — client checked CaratLane's rings.html, then
                       earrings.html, and individual product pages on both
                       and asked to match that exactly: every piece there
                       shows one badge like "EF-VVS"/"FG-SI"/"GH-SI"/"IJ-SI",
                       never a separate Clarity selector. See
                       DIAMOND_QUALITY_TIERS in lib/mock-products.ts. */
                    <CardGrid
                      label="Diamond Quality"
                      cards={DIAMOND_QUALITY_TIERS.map((tier) => ({
                        key: tier.key,
                        title: tier.key,
                        sublabel: tier.sublabel,
                        stock: '',
                        selected: tier.key === diamondQualityTier,
                      }))}
                      selected={diamondQualityTier}
                      onSelect={setDiamondQualityTier}
                    />
                  ) : (
                    <>
                      {/* Clarity used to be fixed at SI1 (not shown here at all) —
                          now selectable, same as Color below, so "Diamond
                          Quality" is a real Clarity+Color choice instead of only
                          a color swatch (client asked to match how CaratLane's
                          own Customise panel lets shoppers pick a diamond
                          quality tier, not just a color — Sep 2026). Rings
                          moved off this two-step picker onto the combined
                          tier badge above (9 Oct 2026) — every other
                          category still uses it. */}
                      <CardGrid
                        label="Clarity"
                        cards={CLARITY_GRADES.map((grade) => ({
                          key: grade.value,
                          title: grade.value,
                          sublabel: grade.sublabel,
                          stock: '',
                          selected: grade.value === clarityKey,
                        }))}
                        selected={clarityKey}
                        onSelect={setClarityKey}
                      />
                      <CardGrid
                        label="Color"
                        cards={allowedColors.map((colorValue) => ({
                          key: colorValue,
                          title: colorValue,
                          stock: stockFor(clarityKey, colorValue),
                          selected: colorValue === colorKey,
                        }))}
                        selected={colorKey}
                        onSelect={setColorKey}
                      />
                    </>
                  )}
                </div>
              </div>
            )}

            {needsSize && (
              <div className="border-t border-line pt-7">
                <label className="mb-2.5 block text-[14px] font-semibold uppercase leading-[1.2] tracking-[0.14em] text-antiquegold sm:text-[15px]">
                  Select Size
                </label>
                <div className="grid grid-cols-4 gap-2 sm:grid-cols-5">
                  {product.sizeOptions.map((opt) => (
                    <button
                      key={opt.label}
                      onClick={() => setSizeKey(opt.label)}
                      className={`flex flex-col items-center gap-1 border px-2 py-2.5 text-center transition-colors ${
                        sizeKey === opt.label
                          ? 'border-ink bg-ink text-white'
                          : 'border-line text-charcoal hover:border-ink'
                      }`}
                    >
                      <span className="text-[15px] font-medium leading-[1.35]">{opt.label}</span>
                      {opt.sublabel && (
                        <span
                          className={`text-[12px] leading-[1.2] ${
                            sizeKey === opt.label ? 'text-white/70' : 'text-muted'
                          }`}
                        >
                          {opt.sublabel}
                        </span>
                      )}
                    </button>
                  ))}
                </div>
                {sizeKey === null && (
                  <p className="mt-2 text-[15px] leading-[1.35] text-muted">Select a size to continue.</p>
                )}
              </div>
            )}

            <button
              onClick={() => setCustomizing(false)}
              className="w-full border border-ink py-3 text-[13px] font-medium uppercase leading-[1.2] tracking-[0.08em] text-ink transition-colors hover:bg-ink/90 hover:text-white sm:text-[14px]"
            >
              Done
            </button>
          </div>
        )}

        <button
          onClick={handleBuyNow}
          disabled={!canAddToBag || buyLoading}
          className="mt-6 w-full bg-ink py-4 text-[13px] font-medium uppercase leading-[1.2] tracking-[0.08em] text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-30 sm:text-[14px]"
        >
          {buyLoading ? 'Please wait…' : 'Buy Now'}
        </button>

        <button
          onClick={handleAddToBag}
          disabled={!canAddToBag}
          className={`mt-3 w-full py-3.5 text-[13px] font-medium uppercase leading-[1.2] tracking-[0.08em] transition-colors sm:text-[14px] ${
            added
              ? 'border border-[#1F4D3D] text-[#1F4D3D]'
              : 'border border-ink text-ink hover:bg-ink/90 hover:text-white disabled:cursor-not-allowed disabled:opacity-30'
          }`}
        >
          {added ? 'Added to Bag ✓' : 'Add to Bag'}
        </button>

        {/* Specifications — moved IN-FLOW right after the Buy Box inside
            this same right column (14 Oct 2026, "specification thoda uper
            place kar and no blank spaces"). Was its own `lg:row-start-2`
            grid cell — that tied its vertical position to the grid's row
            height, which is set by the (usually taller) image in column 1,
            so on desktop it only started once the image's height was
            cleared, leaving dead white space below the Buy Box the whole
            time. Rendering it as a normal child of the column instead
            means it starts right after the Add to Bag button with no
            dependency on the image's height at all — higher up, no gap.
            Mobile order is unchanged: it already fell right here, after
            the buy box, before Related.
            30 Nov 2026: the "Certified 18K gold · Free insured shipping ·
            15-day returns" line that used to sit between the buttons and
            this section was removed entirely (client) — it was hardcoded
            to always say "18K" regardless of the product's actual/selected
            karat (9KT products were showing it too), and rather than make
            it dynamic the client asked for it gone outright. Spacing still
            reads fine without it since this section already has its own
            `mt-10` above. */}
        <ProductSpecifications
          product={product}
          colorKey={diamondQualityLabel ?? undefined}
          karat={karat}
          goldWeightGrams={effectiveGoldWeight}
          metalLabel={metalKey}
          diamondColorLabel={diamondColorLabel}
          diamondClarityLabel={diamondClarityLabel}
          goldRatePerGram={goldRatePerGram}
          goldValue={goldValue}
          diamondCharge={diamondCharge}
          makingCharge={makingCharge}
          gstAmount={gstAmount}
          grandTotal={grandTotal}
        />
      </div>

      {/* Related products — mobile only, icon-gated (6 Oct 2026): client
          wants it hidden-by-default and tap-to-reveal ONLY on phones; this
          copy sits inside the grid so on mobile (where the grid collapses
          to one column) it still falls in normal order right after
          Specifications. `lg:hidden` so desktop never renders this copy. */}
      <div ref={mobileRelatedRef} className="scroll-mt-20 lg:hidden">
        <RelatedProducts related={related} open={showRelated} />
      </div>

      {/* Related products — desktop, compulsory (6 Oct 2026): always visible
          on web, full-width (`lg:col-span-2` — this grid is only 2 columns
          at lg — so it naturally falls into its own row below everything
          else, directly under the Specifications table, instead of beside
          it in column 2 like before. `open` is hardcoded true since desktop
          no longer has a toggle for it at all — only the mobile icon above
          does. `hidden lg:block` so phones never render this copy; they get
          the icon-gated one right above instead. */}
      <div className="hidden lg:col-span-2 lg:block">
        <RelatedProducts related={related} open />
      </div>
    </div>
  );
}

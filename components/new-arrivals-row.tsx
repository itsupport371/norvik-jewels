'use client';

import { useEffect, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { getDisplayPrice, type Product } from '@/lib/mock-products';
import { useLocale } from '@/lib/locale-context';

// [10 Dec 2026] Client: "The Norvik Edit" should be a self-playing carousel
// with no visible nav buttons at all (previous version had thin-bordered
// antiquegold arrow squares — removed entirely, not just hidden), and on
// phones it should show exactly 2 cards at a time instead of the old
// 42%-width cards (~2.3 visible, an awkward partial third card peeking in).
//
// [18 Dec 2026] Client, screenshot of this section: "iski size badha ni
// hein norvik edits mein" — same "make it bigger" request already applied
// to the Shop by Category tiles (14 Dec 2026). The phone count (2 cards)
// is a deliberate, explicit requirement from 10 Dec above and is left
// untouched here — only tablet (3 -> 2) and desktop (4 -> 3) show fewer,
// wider cards now, which is what actually makes each photo bigger (the
// card's own aspect-square shape means a wider card is also a taller one).
//
// How this works:
//   - Card width is tuned per breakpoint so a whole number of cards (2 on
//     phones, 2 on tablets, 3 on desktop) fits the row exactly, accounting
//     for the gap between them (`calc(50% - Xpx)` etc., X = half the gap).
//   - `snap-x snap-mandatory` + `snap-start` on each card makes the browser
//     settle on a clean card boundary after any scroll (auto or manual),
//     so it never stops mid-card.
//   - A plain `setInterval` advances one "page" (one scroller-width) at a
//     time and loops back to the start when it reaches the end — no
//     external carousel library, same lightweight approach as
//     components/campaign-hero.tsx's `useCarousel`.
//   - Autoplay pauses while the visitor is actually touching/dragging the
//     row (pointerdown -> pointerup/pointercancel), so it doesn't fight a
//     manual swipe, and resumes after they let go.
const AUTOPLAY_INTERVAL_MS = 3500;

export default function NewArrivalsRow({
  products,
  goldRate,
}: {
  products: Product[];
  // [6 Dec 2026] Live 24K/10g gold rate, fetched server-side by app/page.tsx
  // via lib/gold-rate.ts and passed down — this is a client component so it
  // can't fetch it itself. getDisplayPrice() falls back to the last-known
  // manual rate if this is ever omitted.
  goldRate?: number;
}) {
  const { formatPrice } = useLocale();
  const scrollerRef = useRef<HTMLDivElement>(null);
  const pausedRef = useRef(false);

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el || products.length <= 1) return;

    const id = setInterval(() => {
      if (pausedRef.current) return;
      const atEnd = el.scrollLeft >= el.scrollWidth - el.clientWidth - 4;
      el.scrollTo({
        left: atEnd ? 0 : el.scrollLeft + el.clientWidth,
        behavior: 'smooth',
      });
    }, AUTOPLAY_INTERVAL_MS);

    return () => clearInterval(id);
  }, [products.length]);

  function pause() {
    pausedRef.current = true;
  }
  function resume() {
    pausedRef.current = false;
  }

  return (
    <div className="relative">
      {/* Single auto-playing row (not a wrapping grid) — client wanted the
          products to stay side-by-side, not stack into more rows, and to
          move on its own with no nav buttons at all. Native scrollbar
          hidden (no-scrollbar, in globals.css); snap makes it still feel
          precise without the old arrow buttons. Pausing on pointerdown
          lets a visitor swipe through manually on touch devices without
          autoplay yanking it away mid-gesture. */}
      <div
        ref={scrollerRef}
        onPointerDown={pause}
        onPointerUp={resume}
        onPointerCancel={resume}
        onPointerLeave={resume}
        className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth pb-2 sm:gap-5"
      >
        {products.map((product) => (
          <div
            key={product.slug}
            className="group relative w-[calc(50%-8px)] shrink-0 snap-start sm:w-[calc(50%-10px)] lg:w-[calc(33.333%-14px)]"
          >
            <Link
              href={`/product/${product.slug}`}
              className="relative block aspect-square overflow-hidden bg-white p-3"
            >
              <div className="relative h-[calc(100%-88px)] overflow-hidden sm:h-[calc(100%-104px)]">
                <Image
                  src={product.images[0]}
                  alt={product.name}
                  fill
                  className="object-contain transition-transform duration-500 group-hover:scale-105"
                  sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
                />
              </div>
              <div className="flex h-[88px] flex-col items-center justify-center overflow-hidden px-1 text-center sm:h-[104px]">
                <p className="text-[12px] font-medium uppercase leading-[1.2] tracking-[0.14em] text-antiquegold sm:text-[13px]">
                  {product.category}
                </p>
                <p className="mt-1 line-clamp-2 w-full text-[15px] font-medium leading-[1.35] text-inknavy sm:text-[16px]">
                  {product.name}
                </p>
                <p className="mt-1 text-[15px] leading-[1.35] text-inknavy/60">
                  {formatPrice(getDisplayPrice(product, goldRate))}
                </p>
              </div>
            </Link>
            {/* [9 Dec 2026] Client: no wishlist heart button on "The Norvik
                Edit" (homepage New Arrivals) cards — scoped to this
                carousel only, every other product grid (shop/search/
                wishlist) keeps it. */}
          </div>
        ))}
      </div>
    </div>
  );
}

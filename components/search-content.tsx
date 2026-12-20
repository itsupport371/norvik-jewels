"use client";

import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { getDisplayPrice, type Product } from "@/lib/mock-products";
import { useLocale } from "@/lib/locale-context";
import WishlistQuickButton from "@/components/wishlist-quick-button";

export default function SearchContent({
  products,
  goldRate,
}: {
  products: Product[];
  // [6 Dec 2026] Live 24K/10g gold rate — see components/new-arrivals-row.tsx's
  // comment on the same prop for why this is threaded down instead of fetched here.
  goldRate?: number;
}) {
  const searchParams = useSearchParams();
  const { formatPrice } = useLocale();
  const q = searchParams.get("q") ?? "";

  // [19 Dec 2026] Same word-boundary fix as components/search-trigger.tsx
  // (the header's quick-search dropdown) — see that file's comment. Plain
  // substring matching made every "Earrings" product a false positive for a
  // "ring" search (the letters "ring" sit inside "ear|rings"), diluting the
  // real Rings results on this page too. `\b` anchors the match to the
  // start of a word instead of anywhere inside one.
  const searchPattern = q.trim()
    ? new RegExp(`\\b${q.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`, "i")
    : null;

  const results = searchPattern
    ? products.filter(
        (p) =>
          searchPattern.test(p.name) ||
          searchPattern.test(p.category) ||
          searchPattern.test(p.description),
      )
    : [];

  return (
    <main className="mx-auto max-w-7xl px-6 py-12 lg:px-10 lg:py-16">
      <h1 className="font-display text-[29px] font-medium leading-[1.05] tracking-[-0.01em] text-ink sm:text-[39px]">
        Search results
      </h1>
      <p className="mt-2 text-[16px] leading-[1.6] text-muted">
        {q
          ? `${results.length} results for "${q}"`
          : "Type something to search"}
      </p>

      {q && results.length === 0 ? (
        <div className="py-20 text-center">
          <p className="text-[16px] leading-[1.6] text-muted">
            No pieces found matching &ldquo;{q}&rdquo;.
          </p>
          <Link
            href="/shop"
            className="mt-4 inline-block bg-ink px-6 py-3 text-[13px] font-medium uppercase leading-[1.2] tracking-[0.08em] text-white sm:text-[14px]"
          >
            Browse All
          </Link>
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-2 gap-x-5 gap-y-10 sm:grid-cols-3 lg:grid-cols-4">
          {results.map((product) => (
            <div key={product.slug} className="group relative">
              <Link href={`/product/${product.slug}`} className="block">
                <div className="relative aspect-square overflow-hidden bg-white">
                  <Image
                    src={product.images[0]}
                    alt={product.name}
                    fill
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                    sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
                  />
                </div>
                <p className="mt-3 text-[12px] font-medium uppercase leading-[1.2] tracking-[0.14em] text-antiquegold sm:text-[13px]">
                  {product.category}
                </p>
                <p className="mt-1 text-[15px] font-medium leading-[1.35] text-ink sm:text-[16px]">
                  {product.name}
                </p>
                <p className="mt-1 text-[15px] leading-[1.35] text-muted">
                  {formatPrice(getDisplayPrice(product, goldRate))}
                </p>
              </Link>
              <WishlistQuickButton slug={product.slug} />
            </div>
          ))}
        </div>
      )}
    </main>
  );
}

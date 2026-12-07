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

  const results = q.trim()
    ? products.filter(
        (p) =>
          p.name.toLowerCase().includes(q.toLowerCase()) ||
          p.category.toLowerCase().includes(q.toLowerCase()) ||
          p.description.toLowerCase().includes(q.toLowerCase()),
      )
    : [];

  return (
    <main className="mx-auto max-w-7xl px-6 py-12 lg:px-10 lg:py-16">
      <h1 className="font-display text-[26px] font-medium leading-[1.05] tracking-[-0.01em] text-ink sm:text-[36px]">
        Search results
      </h1>
      <p className="mt-2 text-[14px] leading-[1.6] text-muted">
        {q
          ? `${results.length} results for "${q}"`
          : "Type something to search"}
      </p>

      {q && results.length === 0 ? (
        <div className="py-20 text-center">
          <p className="text-[14px] leading-[1.6] text-muted">
            No pieces found matching &ldquo;{q}&rdquo;.
          </p>
          <Link
            href="/shop"
            className="mt-4 inline-block bg-ink px-6 py-3 text-[11px] font-medium uppercase leading-[1.2] tracking-[0.08em] text-white sm:text-[12px]"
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
                <p className="mt-3 text-[10px] font-medium uppercase leading-[1.2] tracking-[0.14em] text-antiquegold sm:text-[11px]">
                  {product.category}
                </p>
                <p className="mt-1 text-[13px] font-medium leading-[1.35] text-ink sm:text-[14px]">
                  {product.name}
                </p>
                <p className="mt-1 text-[13px] leading-[1.35] text-muted">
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

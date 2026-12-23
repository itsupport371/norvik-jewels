import Image from "next/image";
import Link from "next/link";
import SiteHeader from "@/components/site-header";
import SiteFooter from "@/components/site-footer";
import { getAllProductsServer } from "@/lib/products-server";

// [23 Dec 2026, client] "yaha products ke jo real photos usme se tu apne
// hisab se best lagade ye wale remove karke" — these 5 tiles were hardcoded
// to generic static /public/images files (product-ring-1.jpg,
// product-earring-1.jpg, swan-pendant-a-white.jpg, nose-pin-yellow.jpg),
// none of them an actual published catalogue product — and the Signature
// tile used the wide Signature-banner photo (hero-web-2.jpg) forced into
// an aspect-square crop, which just showed an unrecognisable sliver of it.
// Switched to the same "real published product wins, pinned name first,
// falls back to a Signature piece then just the first match" pattern
// already used (and client-approved) for the homepage's Shop by Category
// tiles (app/page.tsx, CATEGORY_TILES) — reusing the exact same pinned
// products chosen there, so the same piece represents a category
// everywhere on the site. A tile now simply doesn't render if that
// category has no published product with a photo yet, same as the
// homepage tiles, instead of ever showing a placeholder again.
// "Necklaces" tile's href also fixed from `/shop?category=necklaces` (not
// a real category value in the catalogue — always matched zero products)
// to `/shop?category=pendants`, since its photo now comes from a real
// Pendants product.
// [23 Dec 2026, follow-up, client] "necklaces ki jagah tanmaniya name" —
// that tile renamed from "Necklaces" (Pendants photo) to "Tanmaniya",
// now pointing at the real Tanmaniya category/href and using the same
// pinned Tanmaniya product already chosen for the homepage tile
// (Ribbon Bloom Tanmaniya), instead of a Pendants piece.
const COLLECTIONS = [
  {
    href: "/shop?collection=signature",
    label: "The Signature Collection",
    tagline: "One defining piece from every category.",
    category: undefined as string | undefined,
    pinnedName: undefined as string | undefined,
  },
  {
    href: "/shop?category=rings",
    label: "Rings",
    tagline: "Halo settings and solitaires in 18K gold.",
    category: "Rings" as string | undefined,
    pinnedName: "Infinity Weave Solitaire Ring" as string | undefined,
  },
  {
    href: "/shop?category=earrings",
    label: "Earrings",
    tagline: "Studs and hoops, trillion-cut to floral.",
    category: "Earrings" as string | undefined,
    pinnedName: "Luna Spiral Stud Earrings" as string | undefined,
  },
  {
    href: "/shop?category=tanmaniya",
    label: "Tanmaniya",
    tagline: "Traditional tanmaniya, finished in 18K gold.",
    category: "Tanmaniya" as string | undefined,
    pinnedName: "Ribbon Bloom Tanmaniya" as string | undefined,
  },
  {
    href: "/shop?category=nose pin",
    label: "Nose Pin",
    tagline: "Delicate gold studs, floral and classic.",
    category: "Nose Pin" as string | undefined,
    pinnedName: undefined as string | undefined,
  },
] as const;

export default async function CollectionsPage() {
  const products = await getAllProductsServer();

  const collectionTiles = COLLECTIONS.flatMap((c) => {
    if (!c.category) {
      // Signature tile — any published product marked Signature, not tied
      // to one category.
      const chosen =
        products.find((p) => p.isSignature && p.images?.[0]) ??
        products.find((p) => p.images?.[0]);
      return chosen ? [{ ...c, image: chosen.images[0] }] : [];
    }
    const inCategory = products.filter((p) => p.category === c.category && p.images?.[0]);
    const pinned = c.pinnedName ? inCategory.find((p) => p.name === c.pinnedName) : undefined;
    const chosen = pinned ?? inCategory.find((p) => p.isSignature) ?? inCategory[0];
    return chosen ? [{ ...c, image: chosen.images[0] }] : [];
  });

  return (
    <>
      <SiteHeader />
      <main className="bg-scandi">
        <section className="mx-auto max-w-7xl px-6 py-16 text-center lg:px-10 lg:py-20">
          <p className="mb-3 text-[14px] font-semibold uppercase leading-[1.2] tracking-[0.14em] text-antiquegold sm:text-[15px]">
            Norvik Jewels
          </p>
          <h1 className="font-display text-[37px] font-medium leading-[1] tracking-[-0.015em] text-inknavy sm:text-[50px]">
            Our Collections
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-[16px] leading-[1.6] text-inknavy/70 sm:text-[17px]">
            Every collection is designed in Dubai and finished by hand — pick a
            category to explore, or start with the pieces we love most.
          </p>
        </section>

        <section className="mx-auto max-w-7xl px-6 pb-20 lg:px-10">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {collectionTiles.map((c) => (
              <Link
                key={c.label}
                href={c.href}
                className="group relative block aspect-square overflow-hidden"
              >
                <Image
                  src={c.image}
                  alt={c.label}
                  fill
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                  sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-midnight/85 via-midnight/10 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-6">
                  <p className="font-display text-xl font-medium leading-[1.05] tracking-[-0.01em] text-softwhite">
                    {c.label}
                  </p>
                  <p className="mt-1 text-[15px] leading-[1.35] text-warmstone">
                    {c.tagline}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}

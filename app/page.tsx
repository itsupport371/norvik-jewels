import Link from "next/link";
import Image from "next/image";
import SiteHeader from "@/components/site-header";
import SiteFooter from "@/components/site-footer";
import CampaignHero from "@/components/campaign-hero";
import PhilosophySlider from "@/components/philosophy-slider";
import NewArrivalsRow from "@/components/new-arrivals-row";
import { getAllProductsServer } from "@/lib/products-server";
import { getLiveGoldRate24kPer10g } from "@/lib/gold-rate";

// Phase 5: now includes the real, admin-managed catalogue (published rows
// from Supabase) alongside the original static showcase products — see
// lib/products-server.ts. Needs the page to actually fetch data, so this
// can no longer be a plain static component.
export const dynamic = 'force-dynamic';

// 2 Nov 2026 (client): the "Shop by Category" tiles were showing all 8
// category labels with hardcoded local stock images, even for categories
// that have no real published products yet — client wants only the
// categories that actually exist in the catalogue, each tile using a real
// photo from one of its own products instead of a generic placeholder.
// `href`/`label` for all stay here since they're the fixed set of possible
// categories (lib/mock-products.ts `Product['category']`); which ones
// actually render, and which photo each uses, is computed per-request below
// from the real `products` list.
// [9 Dec 2026] Client picked one specific product per category to use as
// that tile's photo (`pinnedName`, exact `products.name` match) instead of
// whichever product happened to be Signature/first. Falls back to the old
// Signature-then-first logic below if the named product isn't found (e.g.
// renamed or unpublished), so a tile never just disappears.
// [11 Dec 2026] "Pendant Set" tile removed — client: "humko pendant set
// category nahi rakhni hein should be pendant only not pendant set". It's
// gone from the category type/admin form/Supabase check constraint too (see
// lib/mock-products.ts and supabase/migrations/0011_remove_pendant_set_category.sql).
// [11 Dec 2026, follow-up] Client: "jo bhi products name mein pendant set
// hein waha sirf pendant chahiye" — same thing, but in product NAMES this
// time, not just the category. The Pendants tile's own pinned product was
// named "Infinity Lattice Pendant Set", renamed to "Infinity Lattice
// Pendant" (see supabase/migrations/0012_rename_pendant_set_in_product_names.sql
// for the matching database rename) — updated here to match or this tile's
// pinnedName lookup would stop finding it and silently fall back to the old
// Signature-then-first logic.
// [15 Dec 2026, client, screenshot of this section] "nosepin next line
// center tanmaniya uper kar de" — with only 5 of these 7 categories having
// real published products today (Baby Earrings/Bracelet don't yet), the
// rendered row was Rings/Earrings/Pendants/Nose Pin on row one and
// Tanmaniya alone, stuck in the FIRST column of row two (the grid still
// has 4/2 columns, `justify-items-center` only centers a tile within its
// own cell, not the lone leftover tile across the whole row). Moved
// Tanmaniya ahead of Nose Pin here so Tanmaniya fills row one instead and
// Nose Pin is the one left over on its own row — paired with the
// col-span/justify-self centering added below in the render, which now
// actually centers whichever tile ends up alone.
const CATEGORY_TILES = [
  { href: '/shop?category=rings', label: 'Rings', pinnedName: 'Infinity Weave Solitaire Ring' as string | undefined },
  { href: '/shop?category=earrings', label: 'Earrings', pinnedName: 'Luna Spiral Stud Earrings' as string | undefined },
  { href: '/shop?category=pendants', label: 'Pendants', pinnedName: 'Infinity Lattice Pendant' as string | undefined },
  { href: '/shop?category=tanmaniya', label: 'Tanmaniya', pinnedName: 'Ribbon Bloom Tanmaniya' as string | undefined },
  { href: '/shop?category=baby earrings', label: 'Baby Earrings', pinnedName: undefined as string | undefined },
  { href: '/shop?category=nose pin', label: 'Nose Pin', pinnedName: undefined as string | undefined },
  { href: '/shop?category=bracelet', label: 'Bracelet', pinnedName: undefined as string | undefined },
] as const;

export default async function HomePage() {
  const products = await getAllProductsServer();
  const goldRate24kPer10g = await getLiveGoldRate24kPer10g();

  // Keep a tile only if at least one published product in that category has
  // a real photo, and use that product's own first image as the tile photo
  // — the client's `pinnedName` choice wins when that exact product is
  // found; otherwise falls back to a Signature piece, then just the first
  // match, so a tile never disappears just because a pinned product was
  // renamed or unpublished.
  const categoryTiles = CATEGORY_TILES.flatMap((tile) => {
    const inCategory = products.filter((p) => p.category === tile.label && p.images?.[0]);
    const pinned = tile.pinnedName ? inCategory.find((p) => p.name === tile.pinnedName) : undefined;
    const chosen = pinned ?? inCategory.find((p) => p.isSignature) ?? inCategory[0];
    return chosen ? [{ ...tile, image: chosen.images[0] }] : [];
  });

  return (
    <>
      {/* 6 Dec 2026 (client): "original hi ye sarowksi aur wo sab hata de
          wo apna normal carousel with read more wala hi wapis karde" —
          reverted the whole Swarovski / Lab Grown Diamonds hero redesign
          (2 Dec 2026, tried several directions: a floating collection-picker
          card, a two-panel split hero, then a single-photo hero with the
          two collection cards). Back to the original CampaignHero carousel.
          See components/homepage-split-hero.tsx and
          components/homepage-collection-tabs.tsx — left in the codebase,
          just no longer rendered here (same "kept, not deleted" pattern
          used elsewhere in this file for removed sections); the two
          /collections/swarovski and /collections/lab-grown-diamonds
          placeholder pages are left in place too, just unlinked from the
          homepage now.
          [10 Dec 2026] `transparentOnHero` removed again — client reported
          the header menu wasn't visible ("header menu is not visible in
          desktop view"). It was floating with no background box of its own
          until scrolled, which only reads fine when the hero photo directly
          behind it happens to be plain/open at that exact viewport width;
          the new client-supplied hero photos don't guarantee that at every
          width (their open background sits in a different place than the
          old photo's did), so the logo/nav sat directly on the model's hair
          at several widths and effectively disappeared. SiteHeader now
          renders the same way it does on every other page — solid white
          background, sticky — removing that whole class of bug for good. */}
      <SiteHeader />
      <main className="bg-ivory">
        <CampaignHero />

        {/* Philosophy — now a 3-slide carousel (30 Oct 2026, client request),
            see components/philosophy-slider.tsx for the 3 texts and why. */}
        <PhilosophySlider />

        {/* Shop by Collection — row layout, Soft White cards. Sits right
            after the campaign hero now — the "Our Philosophy" quote section
            and the second product hero carousel (HeroCarousel, still in
            components/hero-carousel.tsx if it's ever wanted back) were both
            removed per client request. */}
        <section id="shop-collection" className="mx-auto max-w-7xl px-6 py-20 lg:px-10">
          <div className="mb-10 text-center">
            <p className="mb-3 text-[14px] font-semibold uppercase leading-[1.2] tracking-[0.14em] text-antiquegold sm:text-[15px]">
              Explore
            </p>
            <h2 className="font-display text-[29px] font-medium leading-[1.05] tracking-[-0.01em] text-inknavy sm:text-[39px]">
              Shop by Category
            </h2>
          </div>
          {/* Was `flex flex-wrap justify-center` — wrapped strictly by
              available width (6 fit on one line, then 2 dropped to a second,
              awkward-looking row). A fixed grid always breaks evenly: 2 per
              row on phones (4 tiny circles side by side was too cramped),
              4 per row from `sm:` up, so 8 categories read as a clean 2x4. */}
          {/* [8 Dec 2026] Tiles sized up per client request ("shop by category
              size increase") — circles went from 96/128/144px to
              112/160/192px across the three breakpoints; gaps and the label
              max-width widened to match so the bigger circles don't crowd.
              [14 Dec 2026, client, screenshot of this section] "shop by
              category badha size products ki" — sized up again:
              112/160/192px → 144/192/224px. Gaps and the label max-width
              widened again to match, same reasoning as 8 Dec. */}
          <div className="grid grid-cols-2 justify-items-center gap-x-12 gap-y-14 sm:grid-cols-4 sm:gap-x-14 lg:gap-x-20">
            {categoryTiles.map((c, i) => {
              // A tile left alone on the last row (nothing beside it to
              // share the row with) otherwise sits in the grid's first
              // column instead of the row's center — span the full row and
              // center it just for that one tile. Checked independently for
              // the 2-col (mobile) and 4-col (sm+) grid since the category
              // count changes over time as new categories get real photos,
              // and a tile can be "alone" at one breakpoint but not the
              // other (e.g. 6 tiles: alone on a 4-col row, paired on 2-col).
              const isLast = i === categoryTiles.length - 1;
              const aloneOnTwoCol = isLast && categoryTiles.length % 2 === 1;
              const aloneOnFourCol = isLast && categoryTiles.length % 4 === 1;
              const spanClasses = [
                aloneOnTwoCol ? 'col-span-2 justify-self-center' : '',
                aloneOnFourCol ? 'sm:col-span-4' : '',
              ]
                .filter(Boolean)
                .join(' ');
              return (
              <Link key={c.label} href={c.href} className={`group flex flex-col items-center gap-3 text-center ${spanClasses}`}>
                <div className="relative h-36 w-36 overflow-hidden rounded-full sm:h-48 sm:w-48 lg:h-56 lg:w-56">
                  <Image
                    src={c.image}
                    alt={`${c.label} collection`}
                    fill
                    className="object-cover transition-transform duration-500 group-hover:scale-110"
                    sizes="(min-width: 1024px) 224px, (min-width: 640px) 192px, 144px"
                  />
                </div>
                <span className="max-w-[160px] text-[15px] font-medium leading-[1.35] text-inknavy transition-colors duration-300 group-hover:text-antiquegold sm:text-[16px]">
                  {c.label}
                </span>
              </Link>
              );
            })}
          </div>
        </section>

        {/* Collections teaser section removed (30 Oct 2026, client request)
            — was "Different expressions. A shared light." / "Discover the
            collections", added from the content brief's Homepage
            "Collections" block, right after the category tiles above. */}

        {/* Signature Collection banner — background changed from split
            navy/white to fully white, and the static photo swapped for a
            looping yellow-gold product video (28 Dec 2026, client: "yeh
            pura white mein hi chahiye... instead of photo vaha koi video
            place karde"). Text colors below were flipped from light (for
            the old navy panel) to dark, since the whole section is now on
            a white/scandi background. */}
        <section className="grid grid-cols-1 bg-scandi lg:grid-cols-2">
          <div className="relative min-h-[360px] overflow-hidden lg:order-2 lg:min-h-[560px]">
            {/* [30 Dec 2026, client] "red pendant wala video wo badi screen
                mein cut raha hein" — root cause: the video is a square
                (1000x1000) 360deg turntable clip, but this column's box
                keeps growing wider (50vw) while its height stays pinned by
                min-h, so on large/wide screens the box becomes far wider
                than it is tall. `object-cover` was filling that box by
                cropping the video's left/right edges, cutting the chain and
                sometimes the pendant itself. Switched to `object-contain`
                (always shows the full square frame, letterboxed instead of
                cropped) rather than pinning the box to a 1:1 aspect ratio
                like the earlier photo-crop fixes on this page — the video's
                own background is studio white, same as this section's
                background, so the letterbox bars are invisible instead of
                showing as a visible bar the way they would on a non-white
                clip. */}
            <video
              src="/videos/signature-collection.mp4"
              poster="/images/signature-collection-poster.jpg"
              autoPlay
              muted
              loop
              playsInline
              className="absolute inset-0 h-full w-full object-contain"
            />
            {/* [31 Dec 2026, client] "square jaisa blinking effect beech
                mein" — this gradient overlay was left over from the old
                split navy/white banner (it blended the photo into the dark
                panel). Now that both sides are white, it was just a tinted
                white patch sitting on top of part of the centered,
                letterboxed (object-contain) video — as the turntable video
                rotated, jewellery passing behind that tint read as a
                flicker. Removed outright: there's no seam left to blend. */}
          </div>
          <div className="flex flex-col items-start justify-center px-8 py-20 lg:order-1 lg:pl-[max(5rem,calc(50vw_-_640px))] lg:pr-20">
            {/* [31 Dec 2026, client] "norvik edit kitna andar hein... sab
                screen mein proper dikhna chahiye" — this banner is the one
                full-bleed section on the page (its grid has no max-w-7xl
                cap, unlike "Shop by Category" and "The Norvik Edit" below
                it, which both use `mx-auto max-w-7xl` and so re-center with
                a growing side margin on very wide screens). Because this
                column's own left padding was a flat `lg:px-20` (80px), its
                text drifted further and further left of those sections'
                text as the viewport grew past ~1360px, instead of lining up
                with them. `lg:pl-[max(5rem,calc(50vw_-_640px))]` makes the
                left padding grow at the same rate as max-w-7xl's own side
                margin once the viewport is wide enough to trigger it (the
                two formulas agree exactly at the 1360px breakpoint where
                that cap kicks in), while never going below the original
                5rem on narrower large screens. The video side is left
                full-bleed on purpose — only the text needs to line up with
                the page's reading column. */}
            <p className="mb-4 text-[14px] font-semibold uppercase leading-[1.2] tracking-[0.14em] text-antiquegold sm:text-[15px]">
              Norvik Signature
            </p>
            {/* Headline/body/CTA updated per content brief (28 Oct 2026) —
                eyebrow kept as "Norvik Signature" per the brief's own note to
                retain the current staging collection name until a renamed
                collection is approved. */}
            <h2 className="font-display mb-6 text-[37px] font-medium leading-[1] tracking-[-0.015em] text-inknavy sm:text-[50px]">
              For the moments that stay.
            </h2>
            <p className="mb-9 max-w-md text-[16px] leading-[1.6] text-charcoal sm:text-[17px]">
              A little more presence. A detail you return to. Gold that gives a
              moment a form, so you can carry it beyond the day.
            </p>
            {/* Links to /shop (all products), not /shop?collection=signature
                (30 Oct 2026, client: "jo products daale hein wo saare
                signature hein" — every product in the catalogue right now
                IS the Signature edit, so filtering down to a `collection`
                field would just show the same thing, if not less). */}
            <Link
              href="/shop"
              className="border border-antiquegold px-8 py-3.5 text-[13px] font-medium uppercase leading-[1.2] tracking-[0.08em] text-inknavy transition-colors hover:bg-antiquegold hover:text-scandi sm:text-[14px]"
            >
              Explore Signature
            </Link>
          </div>
        </section>

        {/* The Norvik Edit — content brief (28 Oct 2026), Homepage "Curated
            jewellery" block. Reuses the New Arrivals row that was hidden on
            3 Oct 2026 (kept, not deleted, per that comment) and the
            `products` already fetched above — real published/static
            catalogue, not invented. Renamed per the brief's own
            implementation note: "Use real approved jewellery and
            photographs. No invented Best Sellers or New Arrivals claims." */}
        <section className="bg-scandi px-6 py-20 lg:px-10">
          <div className="mx-auto max-w-7xl">
            <div className="mb-10 flex items-end justify-between border-b border-warmstone pb-6">
              <div>
                <h2 className="font-display text-[29px] font-medium leading-[1.05] tracking-[-0.01em] text-inknavy sm:text-[39px]">
                  The Norvik Edit
                </h2>
                <p className="mt-2 max-w-sm text-[15px] leading-[1.5] text-charcoal sm:text-[16px]">
                  A few pieces to begin with. The rest of the story is yours.
                </p>
              </div>
              <Link
                href="/shop"
                className="whitespace-nowrap text-[13px] font-medium uppercase leading-[1.2] tracking-[0.08em] text-inknavy underline underline-offset-4 transition-colors hover:text-antiquegold sm:text-[14px]"
              >
                Explore all jewellery
              </Link>
            </div>
            <NewArrivalsRow products={products} goldRate={goldRate24kPer10g} />
          </div>
        </section>

        {/* Craftsmanship section removed (30 Oct 2026, client request) —
            was the earring photo + "Every piece, considered." block,
            replaced below with the content brief's Founder teaser and
            Client Care introduction (also 30 Oct 2026). */}

        {/* Founder teaser — content brief (28 Oct 2026), Homepage section.
            Reworked 30 Oct 2026 (client sent a reference image: text left,
            portrait right) from the earlier centered text-only version —
            same split layout already used by the Signature banner above.
            "Co-founder" changed to "Founder" site-wide (4 Nov 2026). Her own
            portrait (public/images/founder-portrait.jpg) was tried here too,
            but client preferred the original campaign photo on this
            homepage spot specifically ("purani blue background wali photo
            better thi cover page pe") — kept her real portrait on the
            /our-world Founder section only, reverted this one back. CTA
            points at the Founder Story section on /our-world
            (id="co-founder" kept as the anchor id — internal, not shown to
            visitors), not a standalone page — there wasn't one.
            [12 Dec 2026, client via Kabir Vora: "tshirt wali founder story
            banner"] This section reused slide 1's hero photo
            (campaign-navy-desktop.jpg) as a placeholder; now has its own
            dedicated photo instead — black t-shirt, gold whale/mermaid-tail
            motif set (necklace pendant, bracelet, earring, ring), hand near
            chin. Saved as its own file (founder-story-banner.jpg) rather
            than reusing a hero-slide filename, so the two sections can be
            swapped independently going forward.
            [23 Dec 2026, client] "ye abhi bhi pura photo nahi dekh raha
            especially badi screen mein" — `lg:aspect-auto` let the image
            column's height follow the TEXT column's content height while
            its width kept growing with the viewport (it's 50vw). On a
            normal laptop that's a mild crop; on a wide monitor the column
            becomes very wide and short (e.g. ~1280x575 at a 2560px screen),
            so object-cover had to zoom in hard to cover it and the
            necklace pendant/bracelet ran off the bottom edge — worse the
            bigger the screen, exactly what was reported. Replaced
            `lg:aspect-auto` with the photo's own real aspect ratio
            (1672x941) so the container's shape always matches the photo
            and object-cover never has anything to crop — the full photo
            now shows at every desktop width, not just the ones this was
            last tested at. Mobile's `aspect-[4/3]` is untouched (not what
            was reported broken, and still a deliberate tighter mobile
            crop). */}
        <section className="grid grid-cols-1 lg:grid-cols-2">
          <div className="flex flex-col items-start justify-center bg-white px-8 py-16 lg:px-16">
            <p className="mb-3 text-[14px] font-semibold uppercase leading-[1.2] tracking-[0.14em] text-antiquegold sm:text-[15px]">
              Founder&rsquo;s Story
            </p>
            <h2 className="font-display mb-5 max-w-md text-[33px] font-medium leading-[1.08] tracking-[-0.01em] text-ink sm:text-[41px]">
              A life between two worlds.
            </h2>
            <p className="mb-6 max-w-md text-[16px] leading-[1.6] text-charcoal sm:text-[17px]">
              Norvik began with a feeling: that the quiet of Sweden and the warmth
              of Dubai could belong in the same piece of jewellery.
            </p>
            <Link
              href="/our-world#co-founder"
              className="text-[13px] font-medium uppercase leading-[1.2] tracking-[0.08em] text-ink underline underline-offset-4 hover:text-antiquegold sm:text-[14px]"
            >
              Read the founder&rsquo;s story
            </Link>
          </div>
          <div className="relative aspect-[4/3] lg:aspect-[1672/941]">
            <Image
              src="/images/founder-story-banner.jpg"
              alt="Neha S Shah, Founder, Norvik Jewels"
              fill
              className="object-cover object-[60%_25%]"
              sizes="(min-width: 1024px) 50vw, 100vw"
            />
          </div>
        </section>

        {/* Client Care introduction — content brief (28 Oct 2026), Homepage
            section. CTA points at the dedicated /client-care page (added
            30 Oct 2026) — see that file's own comment for why. */}
        <section className="bg-scandi px-6 py-20 text-center lg:px-10">
          <h2 className="font-display mx-auto max-w-lg text-[29px] font-medium leading-[1.15] tracking-[-0.01em] text-inknavy sm:text-[37px]">
            Beauty deserves clarity.
          </h2>
          <p className="mx-auto mt-5 max-w-lg text-[16px] leading-[1.6] text-charcoal sm:text-[17px]">
            Know the gold. Understand the stone. Find the right fit. We make
            room for the questions that help a piece feel truly yours.
          </p>
          {/* Was /contact (30 Oct 2026 fix, client: "client care wala
              content daala hi nahi hein hamara jo contact form mein wahi
              hein") — now points to the new /client-care page, which has
              the brief's actual "Why Norvik" content (gold/stones/fit
              guidance), not just the plain contact form. */}
          <Link
            href="/client-care"
            className="mt-7 inline-block text-[13px] font-medium uppercase leading-[1.2] tracking-[0.08em] text-inknavy underline underline-offset-4 transition-colors hover:text-antiquegold sm:text-[14px]"
          >
            Visit Client Care
          </Link>
        </section>

        {/* Newsletter — commented out for now (3 Oct 2026), client asked to
            remove this section too. Kept here (not deleted) so it can go
            back exactly as it was by uncommenting. Note: this form never
            had a submit handler wired up (no onSubmit/API call) even when
            it was showing — "Subscribe" didn't actually collect emails
            anywhere; worth flagging if/when this comes back.
        <section className="bg-ink px-6 py-20 text-center">
          <p className="mx-auto mb-3 text-[14px] font-semibold uppercase leading-[1.2] tracking-[0.14em] text-antiquegold sm:text-[15px]">
            Stay in the Know
          </p>
          <h2 className="font-display mx-auto mb-8 max-w-md text-[33px] font-medium leading-[1.08] tracking-[-0.01em] text-white sm:text-[41px]">
            New collections, bespoke stories, and early access — in your inbox.
          </h2>
          <form className="mx-auto flex max-w-sm flex-col gap-3 sm:flex-row">
            <input
              type="email"
              placeholder="your@email.com"
              className="flex-1 border border-white/20 bg-transparent px-4 py-3 text-[16px] leading-[1.6] text-white outline-none placeholder:text-white/40 focus:border-white sm:text-[17px]"
            />
            <button
              type="submit"
              className="whitespace-nowrap bg-ivory px-6 py-3 text-[13px] font-medium uppercase leading-[1.2] tracking-[0.08em] text-ink transition-opacity hover:opacity-90 sm:text-[14px]"
            >
              Subscribe
            </button>
          </form>
        </section>
        */}
      </main>
      <SiteFooter />
    </>
  );
}

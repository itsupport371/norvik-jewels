import Image from 'next/image';
import Link from 'next/link';

// Homepage hero — third redesign in this round (2 Dec 2026). First was a
// small floating "Choose Your Collection" card (overlap bugs, fixed by
// moving it into flow, then shrinking it). Second was a full-screen
// two-panel split — one half per collection, each its own full-bleed photo
// — which the client rejected outright with a detailed spec for something
// else: a single hero photo (model + jewellery, kept on the right, fully
// visible), a large editorial headline on the left, and two EQUAL,
// side-by-side collection cards directly under that headline — "do not
// create two full-height image halves", "do not place the collection names
// at the bottom", "do not use a product-only image for one collection and a
// model image for the other".
//
// This is a single static hero (not the old CampaignHero's 2-slide
// carousel) using the same base photo/copy as that carousel's first slide —
// simpler and more predictable than carousel state, which is also most of
// why the last two overlap bugs were hard to pin down (content height
// varied by slide). Still filed under the old `homepage-split-hero.tsx`
// path/name (wired into app/page.tsx already) rather than renamed, to keep
// this change to its own content instead of also touching the import.
//
// No real Swarovski / Lab Grown Diamonds catalogue exists yet (same
// constraint as every version before this one) — both cards are plain
// text + a button, no product imagery of their own, which is also what the
// spec's "clean text, short descriptions, prominent Explore Collection
// buttons" calls for.
const COLLECTIONS = [
  {
    key: 'swarovski',
    label: 'Swarovski',
    tagline: 'Brilliance that speaks without words.',
    href: '/collections/swarovski',
  },
  {
    key: 'lab-grown-diamonds',
    label: 'Lab Grown Diamonds',
    tagline: 'Created for a brilliance that lasts.',
    href: '/collections/lab-grown-diamonds',
  },
] as const;

export default function HomepageSplitHero() {
  return (
    <section className="relative flex h-[92vh] min-h-[660px] w-full items-center overflow-hidden bg-ink">
      <Image
        src="/images/campaign-navy-desktop.jpg"
        alt="Norvik Jewels fine jewellery"
        fill
        priority
        className="hidden object-cover object-[75%_35%] sm:block"
        sizes="100vw"
      />
      <Image
        src="/images/campaign-navy-mobile.jpg"
        alt="Norvik Jewels fine jewellery"
        fill
        priority
        className="object-cover object-[68%_50%] sm:hidden"
        sizes="100vw"
      />

      {/* Left-to-right scrim, not a full-frame darken — keeps the model and
          her jewellery clearly visible on the right (spec: "keep the model
          photograph on the right side, with the jewelry visible") while the
          text column on the left stays readable. */}
      <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/75 to-ink/20 sm:from-ink/95 sm:via-ink/50 sm:to-transparent" />

      <div className="relative z-10 w-full px-6 py-14 sm:px-16 lg:px-24">
        <div className="max-w-xl">
          <p className="mb-4 text-[10px] font-medium uppercase leading-[1.2] tracking-[0.14em] text-antiquegold sm:text-[11px]">
            Norvik Jewels
          </p>
          <h1 className="font-display mb-8 text-[32px] font-medium leading-[1.02] tracking-[-0.015em] text-ivory sm:text-[44px] lg:text-[54px]">
            Some light stays with you.
          </h1>

          {/* Two equal-weight collection cards, directly under the
              headline — same size, same treatment, side by side at every
              width (the spec dropped the earlier mobile-stack allowance and
              asked for both "fully visible without scrolling"). */}
          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            {COLLECTIONS.map((c) => (
              <div
                key={c.key}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-white/15 bg-white/5 p-4 backdrop-blur-sm sm:p-5"
              >
                <div>
                  <h2 className="font-display mb-2 text-[14px] font-medium uppercase leading-[1.2] tracking-[0.02em] text-ivory sm:text-[16px]">
                    {c.label}
                  </h2>
                  <p className="text-[11px] leading-[1.5] text-ivory/75 sm:text-[12.5px]">
                    {c.tagline}
                  </p>
                </div>
                <Link
                  href={c.href}
                  className="inline-block self-start rounded-full bg-antiquegold px-4 py-2 text-[9.5px] font-semibold uppercase leading-[1.2] tracking-[0.06em] text-midnight transition-opacity hover:opacity-90 sm:px-5 sm:text-[10.5px]"
                >
                  Explore Collection
                </Link>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

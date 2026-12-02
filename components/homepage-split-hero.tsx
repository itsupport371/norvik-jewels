'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';

// Homepage hero — fourth version in this round (2 Dec 2026).
//
// v1: a small floating "Choose Your Collection" card (overlap bugs, fixed
// by moving it into flow, then shrinking it).
// v2: a full-screen two-panel split, one half per collection — rejected:
// "do not create two full-height image halves", "do not place the
// collection names at the bottom", "do not use a product-only image for
// one collection and a model image for the other".
// v3: single static photo + editorial headline + two equal collection
// cards directly below it — approved on content/layout, but the client
// then asked to bring back the ORIGINAL two-slide carousel (the navy and
// gold campaign photos that used to cycle on components/campaign-hero.tsx
// before this hero was rebuilt) underneath that same headline+cards
// content: "keep original photos same as earlier with carousel usme ye
// daal" (put this [the headline+cards] into it [the carousel]).
//
// So: the carousel mechanics (SLIDES array, useCarousel hook, crossfade)
// are carried over verbatim from campaign-hero.tsx — same two photo pairs,
// same object-positions, same 5s interval / 1s crossfade — but the
// headline and the two collection cards are NOT per-slide content any
// more; they sit on top as a constant foreground, independent of which
// photo is showing, which is what v3 established and nothing here asked to
// change. campaign-hero.tsx itself is left on disk, unimported, consistent
// with this codebase's established "kept, not deleted" pattern.
//
// No real Swarovski / Lab Grown Diamonds catalogue exists yet — both cards
// are plain text + a button, no product imagery of their own.
type Slide = {
  desktopImage: string;
  desktopPosition: string;
  mobileImage: string;
  mobilePosition: string;
};

const SLIDES: Slide[] = [
  {
    desktopImage: '/images/campaign-navy-desktop.jpg',
    desktopPosition: 'object-[75%_35%]',
    mobileImage: '/images/campaign-navy-mobile.jpg',
    mobilePosition: 'object-[68%_50%]',
  },
  {
    desktopImage: '/images/campaign-gold-desktop.jpg',
    desktopPosition: 'object-[75%_22%]',
    mobileImage: '/images/campaign-gold-mobile.jpg',
    mobilePosition: 'object-[62%_42%]',
  },
];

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

function useCarousel(count: number, intervalMs = 5000) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (count <= 1) return;
    const id = setInterval(() => {
      setIndex((i) => (i + 1) % count);
    }, intervalMs);
    return () => clearInterval(id);
  }, [count, intervalMs]);

  return [index, setIndex] as const;
}

export default function HomepageSplitHero() {
  const [index, setIndex] = useCarousel(SLIDES.length);

  return (
    <section className="relative h-[92vh] min-h-[640px] w-full overflow-hidden bg-ink">
      {SLIDES.map((slide, i) => (
        <div
          key={slide.desktopImage}
          className="absolute inset-0 transition-opacity duration-1000"
          style={{ opacity: i === index ? 1 : 0 }}
        >
          <Image
            src={slide.desktopImage}
            alt="Norvik Jewels fine jewellery"
            fill
            priority={i === 0}
            className={`hidden object-cover sm:block ${slide.desktopPosition}`}
            sizes="100vw"
          />
          <Image
            src={slide.mobileImage}
            alt="Norvik Jewels fine jewellery"
            fill
            priority={i === 0}
            className={`object-cover sm:hidden ${slide.mobilePosition}`}
            sizes="100vw"
          />
        </div>
      ))}

      {/* Left-to-right scrim, not a full-frame darken — keeps whichever
          model/jewellery photo is active clearly visible on the right
          while the text column on the left stays readable, on both the
          navy and the gold slide. */}
      <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/75 to-ink/20 sm:from-ink/95 sm:via-ink/50 sm:to-transparent" />

      <div className="relative z-10 flex h-full w-full items-center px-6 py-14 sm:px-16 lg:px-24">
        <div className="max-w-xl">
          <p className="mb-4 text-[10px] font-medium uppercase leading-[1.2] tracking-[0.14em] text-antiquegold sm:text-[11px]">
            Norvik Jewels
          </p>
          <h1 className="font-display mb-8 text-[32px] font-medium leading-[1.02] tracking-[-0.015em] text-ivory sm:text-[44px] lg:text-[54px]">
            Some light stays with you.
          </h1>

          {/* Two equal-weight collection cards, directly under the
              headline — constant across both slides (not part of the
              per-slide image map above), so they don't flicker or shift
              when the carousel changes. */}
          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            {COLLECTIONS.map((c) => (
              // Luxury-glow treatment (2 Dec 2026, client: "iska ui thoda
              // luxury glowing kar de"): a soft antiquegold-tinted border +
              // ambient glow shadow instead of a flat white border, a thin
              // gold accent rule above the label (same device used on the
              // very first collection-picker card, components/homepage-
              // collection-tabs.tsx), and the glow intensifying on hover so
              // the card itself feels like it's catching light, not just
              // the button.
              <div
                key={c.key}
                className="group flex flex-col justify-between gap-4 rounded-2xl border border-antiquegold/25 bg-white/5 p-4 shadow-[0_0_26px_rgba(180,136,81,0.14)] backdrop-blur-md transition-all duration-300 hover:border-antiquegold/50 hover:bg-white/10 hover:shadow-[0_0_42px_rgba(180,136,81,0.3)] sm:p-5"
              >
                <div>
                  <span className="mb-3 block h-px w-8 bg-antiquegold/80 transition-all duration-300 group-hover:w-12 group-hover:bg-antiquegold" aria-hidden="true" />
                  <h2 className="font-display mb-2 text-[14px] font-medium uppercase leading-[1.2] tracking-[0.02em] text-ivory sm:text-[16px]">
                    {c.label}
                  </h2>
                  <p className="text-[11px] leading-[1.5] text-ivory/75 sm:text-[12.5px]">
                    {c.tagline}
                  </p>
                </div>
                <Link
                  href={c.href}
                  className="inline-block self-start rounded-full bg-antiquegold px-4 py-2 text-[9.5px] font-semibold uppercase leading-[1.2] tracking-[0.06em] text-midnight shadow-[0_0_16px_rgba(180,136,81,0.4)] transition-all duration-300 hover:opacity-90 hover:shadow-[0_0_26px_rgba(180,136,81,0.6)] sm:px-5 sm:text-[10.5px]"
                >
                  Explore Collection
                </Link>
              </div>
            ))}
          </div>

          {/* Dots — same style as the original carousel, so there's still
              a visible, clickable way to tell two photos are cycling and
              to jump between them, now that the per-slide heading/CTA
              that used to imply this are gone. */}
          {SLIDES.length > 1 && (
            <div className="mt-6 flex gap-2">
              {SLIDES.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setIndex(i)}
                  aria-label={`Go to slide ${i + 1}`}
                  className={`h-1.5 rounded-full transition-all ${
                    i === index ? 'w-6 bg-[#D9BE93]' : 'w-1.5 bg-ivory/40'
                  }`}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

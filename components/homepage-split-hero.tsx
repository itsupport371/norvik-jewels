'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';

// Homepage hero — full redesign (2 Dec 2026, client sent a detailed written
// spec after several rounds on the smaller "Choose Your Collection" card:
// a full-screen two-panel split, Swarovski left / Lab Grown Diamonds right,
// each its own editorial photo with a hover zoom + dim interaction, no
// brand/swan/diamond icons, plain text CTAs — "I want a completely
// different hero design", replacing the old CampaignHero carousel on the
// homepage entirely (CampaignHero itself is left in place, just no longer
// imported by app/page.tsx, the same "kept, not deleted" pattern already
// used elsewhere in this codebase for removed sections).
//
// No real Swarovski / Lab Grown Diamonds catalogue exists yet (same
// constraint as the picker this replaces), so both panels reuse real
// existing campaign photography already shipped on the site rather than
// stock/invented imagery: the gold campaign portrait (already used as
// CampaignHero's own second slide) for Swarovski, and the diamond-ring
// macro shot (already used on the login/signup pages) for Lab Grown
// Diamonds — picked for the warm-gold/cool-navy contrast between the two
// halves the spec asked for, not because either photo is actually branded
// Swarovski or lab-grown stock.
//
// Header: this hero assumes `app/page.tsx` renders `<SiteHeader />` WITHOUT
// `transparentOnHero` here — the client's spec explicitly says "hero must
// begin below the navbar, not overlap it", and the transparent/fixed header
// used by the old hero is exactly what caused the last two rounds of
// overlap bugs. A plain sticky header (HeaderChrome's non-transparent
// branch) occupies real space in the page's flow, so this section simply
// starts after it — no padding/offset guessing needed.
type Panel = {
  key: 'swarovski' | 'lab-grown-diamonds';
  label: string;
  tagline: string;
  href: string;
  desktopImage: string;
  desktopPosition: string;
  mobileImage: string;
  mobilePosition: string;
};

const PANELS: Panel[] = [
  {
    key: 'swarovski',
    label: 'Swarovski',
    tagline: 'Brilliance that speaks without words.',
    href: '/collections/swarovski',
    desktopImage: '/images/campaign-gold-desktop.jpg',
    desktopPosition: 'object-[75%_22%]',
    mobileImage: '/images/campaign-gold-mobile.jpg',
    mobilePosition: 'object-[62%_42%]',
  },
  {
    key: 'lab-grown-diamonds',
    label: 'Lab Grown Diamonds',
    tagline: 'Created for a brilliance that lasts.',
    href: '/collections/lab-grown-diamonds',
    desktopImage: '/images/auth-visual-desktop.jpg',
    desktopPosition: 'object-[78%_50%]',
    mobileImage: '/images/auth-visual-mobile.jpg',
    mobilePosition: 'object-[65%_62%]',
  },
];

export default function HomepageSplitHero() {
  const [hovered, setHovered] = useState<Panel['key'] | null>(null);

  return (
    <section className="relative flex w-full flex-col overflow-hidden lg:h-[92vh] lg:min-h-[640px] lg:flex-row">
      {PANELS.map((panel) => {
        const isDimmed = hovered !== null && hovered !== panel.key;
        return (
          <Link
            key={panel.key}
            href={panel.href}
            onMouseEnter={() => setHovered(panel.key)}
            onMouseLeave={() => setHovered(null)}
            onFocus={() => setHovered(panel.key)}
            onBlur={() => setHovered(null)}
            className="group relative block h-[58vh] min-h-[440px] w-full overflow-hidden lg:h-full lg:w-1/2"
          >
            <Image
              src={panel.desktopImage}
              alt={`${panel.label} collection`}
              fill
              priority
              className={`hidden object-cover transition-transform duration-700 ease-out sm:block ${panel.desktopPosition} ${
                isDimmed ? '' : 'group-hover:scale-105'
              }`}
              sizes="50vw"
            />
            <Image
              src={panel.mobileImage}
              alt={`${panel.label} collection`}
              fill
              priority
              className={`object-cover transition-transform duration-700 ease-out sm:hidden ${panel.mobilePosition}`}
              sizes="100vw"
            />

            {/* Readability scrim — darkest at the bottom where the text
                sits, same technique as the old CampaignHero's own gradient. */}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-midnight/90 via-midnight/25 to-transparent" />

            {/* Hover interaction: the half NOT being hovered dims slightly;
                the hovered half's image scales up instead (above). Keeps
                both effects to a single shared transition duration so they
                read as one motion rather than two separate ones. */}
            <div
              className={`pointer-events-none absolute inset-0 bg-midnight transition-opacity duration-500 ${
                isDimmed ? 'opacity-40' : 'opacity-0'
              }`}
            />

            <div className="relative z-10 flex h-full flex-col items-start justify-end p-8 sm:p-12 lg:p-16">
              <h2 className="font-display mb-3 text-[26px] font-medium uppercase leading-[1.05] tracking-[0.03em] text-ivory sm:text-[32px] lg:text-[36px]">
                {panel.label}
              </h2>
              <p className="mb-6 max-w-[260px] text-[13px] italic leading-[1.6] text-ivory/80 sm:max-w-xs sm:text-[14px]">
                {panel.tagline}
              </p>
              {/* Plain text CTA, not a boxed button (client: "clean
                  typography and simple text-based buttons only") — the only
                  glass touch is the barely-there blurred backdrop directly
                  behind this one line, not a card around the whole block. */}
              <span className="inline-flex items-center gap-2 rounded-full px-1 py-1 text-[11px] font-medium uppercase tracking-[0.12em] text-antiquegold backdrop-blur-sm transition-colors duration-300 group-hover:text-champagnegold sm:text-[12px]">
                Explore Collection
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="shrink-0 transition-transform duration-300 group-hover:translate-x-1"
                  aria-hidden="true"
                >
                  <line x1="5" y1="12" x2="19" y2="12" />
                  <polyline points="12 5 19 12 12 19" />
                </svg>
              </span>
            </div>
          </Link>
        );
      })}
    </section>
  );
}

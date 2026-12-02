import Link from 'next/link';

// Homepage collection picker (1 Dec 2026, client — sent an Ajio screenshot
// of its top AJIO/AJIO LUXE/AJIOGRAM/SHEIN tab switcher: "aisa home page pe
// chahiye hamare two hi options honge Swarovski and lab grown diamonds...
// on website without no data in it normal routing on page"). Two plain
// links — no real Swarovski / Lab Grown Diamonds catalogue behind them yet,
// each just routes to a short "coming soon" page
// (app/collections/swarovski, app/collections/lab-grown-diamonds) so the
// click goes somewhere real instead of a dead link or 404.
//
// Restyled twice since: first a flat pill bar below the header, then a
// frosted-glass card with a guessed `absolute top-24` offset over the hero
// — which overlapped the hero's own heading text once the real copy/photo
// loaded ("proper set up kar atleast text to dikhne chahiye", 2 Dec 2026).
// Now a plain block (no positioning of its own) — components/campaign-hero.tsx
// renders it as a normal flow sibling directly above the slide text, inside
// the same bottom-anchored flex column, so it's always pushed up by however
// tall that text is and can never overlap it again.
const TABS = [
  { label: 'Swarovski', href: '/collections/swarovski' },
  { label: 'Lab Grown Diamonds', href: '/collections/lab-grown-diamonds' },
] as const;

export default function HomepageCollectionTabs() {
  return (
    <div className="w-full max-w-[280px] rounded-3xl border border-white/20 bg-black/20 px-7 py-8 shadow-2xl backdrop-blur-md sm:max-w-[320px] sm:px-8 sm:py-9">
      <span className="mb-4 block h-px w-10 bg-antiquegold" aria-hidden="true" />
      <p className="mb-5 text-[10px] font-medium uppercase leading-[1.2] tracking-[0.18em] text-ivory/80 sm:text-[11px]">
        Choose Your Collection
      </p>
      <div className="flex flex-col gap-3">
        {TABS.map((tab) => (
          <Link
            key={tab.href}
            href={tab.href}
            className="group flex items-center justify-between gap-3 rounded-full border border-white/25 bg-white/5 px-6 py-3.5 text-[11px] font-medium uppercase leading-[1.2] tracking-[0.1em] text-ivory backdrop-blur-sm transition-colors hover:border-antiquegold hover:bg-antiquegold hover:text-midnight sm:text-[12px]"
          >
            {tab.label}
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="shrink-0 transition-transform group-hover:translate-x-0.5"
              aria-hidden="true"
            >
              <line x1="5" y1="12" x2="19" y2="12" />
              <polyline points="12 5 19 12 12 19" />
            </svg>
          </Link>
        ))}
      </div>
    </div>
  );
}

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
// Sizing history: a first flat pill bar below the header, then a frosted
// card with a GUESSED `absolute top-24` offset (overlapped the heading once
// real copy loaded), then the same card moved into the hero's own
// bottom-anchored flex column so its position was no longer guessed — but
// at that size (~280px tall) it was simply too tall for the real gap
// between the header and where the heading sits, and ate into the header
// itself (2 Dec 2026 screenshot). This version is the actual fix: same
// card, same flow position (see components/campaign-hero.tsx), but roughly
// half the height — tighter padding, smaller type, smaller gaps — so it
// fits the available space with room to spare instead of needing a taller
// hero or a hand-tuned offset.
const TABS = [
  { label: 'Swarovski', href: '/collections/swarovski' },
  { label: 'Lab Grown Diamonds', href: '/collections/lab-grown-diamonds' },
] as const;

export default function HomepageCollectionTabs() {
  return (
    <div className="w-full max-w-[250px] rounded-2xl border border-white/20 bg-black/25 px-5 py-4 shadow-xl backdrop-blur-md sm:max-w-[300px] sm:px-6 sm:py-5">
      <span className="mb-2 block h-px w-8 bg-antiquegold" aria-hidden="true" />
      <p className="mb-3 text-[11px] font-medium uppercase leading-[1.2] tracking-[0.16em] text-ivory/80 sm:text-[12px]">
        Choose Your Collection
      </p>
      <div className="flex flex-col gap-2">
        {TABS.map((tab) => (
          <Link
            key={tab.href}
            href={tab.href}
            className="group flex items-center justify-between gap-3 rounded-full border border-white/25 bg-white/5 px-5 py-2.5 text-[12px] font-medium uppercase leading-[1.2] tracking-[0.08em] text-ivory backdrop-blur-sm transition-colors hover:border-antiquegold hover:bg-antiquegold hover:text-midnight sm:text-[13px]"
          >
            {tab.label}
            <svg
              width="12"
              height="12"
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

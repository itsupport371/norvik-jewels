import Link from 'next/link';

// Homepage collection tabs (1 Dec 2026, client — sent an Ajio screenshot of
// its top AJIO/AJIO LUXE/AJIOGRAM/SHEIN tab switcher: "aisa home page pe
// chahiye hamare two hi options honge Swarovski and lab grown diamonds...
// on website without no data in it normal routing on page"). Two plain
// links styled as pill tabs — no real Swarovski / Lab Grown Diamonds
// catalogue behind them yet, each just routes to a short "coming soon"
// page (app/collections/swarovski, app/collections/lab-grown-diamonds) so
// the click goes somewhere real instead of a dead link or 404.
//
// Sits right under the homepage's fixed, transparent-on-hero header (see
// app/page.tsx, components/header-chrome.tsx) and above the campaign hero.
// `pt-[72px] sm:pt-20` is a spacer matching that header's own height so
// this block clears it instead of being hidden underneath it — the header
// is `position: fixed` and contributes no height to the page's own flow.
const TABS = [
  { label: 'Swarovski', href: '/collections/swarovski' },
  { label: 'Lab Grown Diamonds', href: '/collections/lab-grown-diamonds' },
] as const;

export default function HomepageCollectionTabs() {
  return (
    <div className="relative z-10 bg-ink pt-[72px] sm:pt-20">
      <div className="mx-auto flex max-w-7xl gap-3 overflow-x-auto px-6 py-3.5 lg:px-10">
        {TABS.map((tab, i) => (
          <Link
            key={tab.href}
            href={tab.href}
            className={`whitespace-nowrap rounded-full px-5 py-2.5 text-[11px] font-semibold uppercase leading-[1.2] tracking-[0.05em] transition-colors sm:text-[12px] ${
              i === 0
                ? 'bg-antiquegold text-ink'
                : 'border border-ivory/40 text-ivory hover:border-antiquegold hover:text-antiquegold'
            }`}
          >
            {tab.label}
          </Link>
        ))}
      </div>
    </div>
  );
}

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
// Restyled 2 Dec 2026 (client: "ye dono ui mein proper kar... maja nahi
// aaya" after seeing the first flat version live) — centred instead of
// left-stuck, more breathing room, a soft gold shadow under the active pill
// and the same border/hover-invert pattern + letter-spacing already used by
// the site's own CTAs (e.g. "Explore Signature" on the homepage) instead of
// a generic bold/tight label, so these read as part of the brand rather
// than a bolted-on widget.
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
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-3 border-b border-ivory/10 px-6 py-5 sm:gap-4 sm:py-6 lg:px-10">
        {TABS.map((tab, i) => (
          <Link
            key={tab.href}
            href={tab.href}
            className={`whitespace-nowrap rounded-full border px-7 py-3 text-[11px] font-medium uppercase leading-[1.2] tracking-[0.08em] transition-colors sm:px-8 sm:text-[12px] ${
              i === 0
                ? 'border-antiquegold bg-antiquegold text-midnight shadow-[0_6px_18px_-4px_rgba(180,136,81,0.55)]'
                : 'border-antiquegold/50 text-ivory hover:border-antiquegold hover:bg-antiquegold hover:text-midnight'
            }`}
          >
            {tab.label}
          </Link>
        ))}
      </div>
    </div>
  );
}

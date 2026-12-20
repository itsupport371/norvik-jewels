'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import type { Product } from '@/lib/mock-products';

// [19 Dec 2026, client] "search option proper kar homepage wala ui way mein
// and sab way mein" — reproduced on the live site at every width tried, 375px
// phone through 1920px desktop: opening this used to slide a bar out
// sideways from the icon's own position (28 Sep / 3 Oct rebuilds, then a
// 10 Oct patch that only widened the anchor below `lg`). The icon sits
// right next to the main nav with very little room, so at `lg` and up the
// bar always overlapped live nav links (Tanmaniya/Pendants/Our World,
// depending on width) no matter how wide the window was — "there's always
// room on desktop" (the 10 Oct comment this replaces) turned out not to be
// true at any width actually tested. Below `lg` it anchored to just the
// icon-actions row's own narrow width instead, showing as a small floating
// box over the hero rather than a proper full-width bar.
//
// Rebuilt again, differently this time: instead of growing from the icon's
// own position, it now drops straight down as one full-width bar anchored to
// the WHOLE header row (that row is `relative` now — see the comment in
// header-chrome.tsx). Nothing else is ever positioned there, so this can't
// overlap the nav or anything else regardless of how long the nav gets or
// how narrow the screen is — same behaviour at every breakpoint, not a
// separate desktop/mobile special case each with its own failure mode.
//
// Also restyled from a plain grey `border-line`/`bg-white`/`text-muted` look
// (which didn't match anything else in this header) to the same
// warmstone/inknavy/antiquegold tokens the rest of the header chrome already
// uses, and the quick-result rows below now show the category in antiquegold
// uppercase the same way the full /search results page already does
// (components/search-content.tsx) — previously the two didn't match each
// other.
export default function SearchTrigger({
  light = false,
  products,
}: {
  light?: boolean;
  products: Product[];
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const router = useRouter();
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    function onClickOutside(e: MouseEvent) {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        close();
      }
    }
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, [open]);

  // [19 Dec 2026, client] "ring search karne pe 2 earring and 3 ring aa rahe
  // hein jab ki saari ring aani chahiye" — plain `.includes()` matches "ring"
  // as a substring ANYWHERE, including in the middle of an unrelated word —
  // "Earrings" contains the letters "ring" starting right after "ear", so
  // every earring product was a false-positive match for a "ring" search,
  // crowding real ring products out of this dropdown's 5-slot preview. Fixed
  // by requiring the query to start at a word boundary (`\b`) instead of
  // appearing anywhere — "Rings" still matches (the word starts with
  // "ring"), "Earrings" no longer does (the match would start mid-word,
  // inside "ear|rings"). Same fix applied in components/search-content.tsx
  // (the full /search results page) so both stay consistent.
  const searchPattern = query.trim()
    ? new RegExp(`\\b${query.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`, 'i')
    : null;

  // [20 Dec 2026, client] "jo options dikha raha hein wo half of the banner
  // cover kar raha hein" — 5 full-size rows (48px thumbnail + roomy padding)
  // plus the input bar added up to a dropdown tall enough to cover half the
  // hero. Trimmed to 4 rows and tightened each row's own size below instead
  // of just capping the height — a cap alone would've just hidden the same
  // bulk behind a scrollbar rather than actually shrinking it. A "View all
  // results" link now covers whatever this trimmed preview leaves out.
  const totalMatches = searchPattern
    ? products.filter(
        (p) =>
          searchPattern.test(p.name) ||
          searchPattern.test(p.category) ||
          searchPattern.test(p.description)
      )
    : [];
  // [20 Dec 2026, client, 2nd pass] "ye dekh half of the banner cover kar
  // raha hein" — screenshot showed the 4-row-with-thumbnails version from
  // the first pass still reaching nearly halfway down the hero on an
  // ordinary laptop window (the hero's 92vh means its actual pixel height
  // depends on how tall the browser window is, and this wasn't shrunk
  // enough for a shorter one). Trimmed again, more aggressively this time —
  // see the row markup below for what changed.
  const results = totalMatches.slice(0, 3);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (query.trim()) {
      router.push(`/search?q=${encodeURIComponent(query.trim())}`);
      close();
    }
  }

  function close() {
    setOpen(false);
    setQuery('');
  }

  function toggleOpen() {
    if (open) {
      close();
      return;
    }
    setOpen(true);
    // Explicit click (mobile tap, or a desktop click instead of a hover) —
    // focus once the bar has had a moment to grow, so the caret doesn't
    // appear while the box is still mid-animation.
    window.setTimeout(() => inputRef.current?.focus(), 160);
  }

  return (
    <div
      className="flex items-center"
      ref={rootRef}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      {/* `inset-x-0` resolves against the header row's own `relative`
          (header-chrome.tsx), so this always spans that row's full width —
          same content width the logo/nav already sit inside — regardless of
          how long the nav is or how narrow the screen is. Height-animated
          (not width, now that it's always full width) via `max-h-*`, which
          only needs a fixed value since the bar's own height is fixed. */}
      <div className="absolute inset-x-0 top-full z-50">
        <div
          className={`overflow-hidden border-warmstone bg-scandi shadow-sm transition-[max-height] duration-300 ease-out ${
            open ? 'max-h-16 border-b' : 'max-h-0 border-b-0'
          }`}
        >
          <form
            onSubmit={handleSubmit}
            className="mx-auto flex max-w-7xl items-center gap-3 px-6 py-3 lg:px-10"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              className="shrink-0 text-inknavy/60"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="M21 21l-4.3-4.3" />
            </svg>
            <input
              ref={inputRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search for rings, earrings, necklaces…"
              className="w-full min-w-0 flex-1 border-0 bg-transparent text-[15px] leading-[1.6] text-inknavy outline-none appearance-none placeholder:text-inknavy/50"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="shrink-0 text-inknavy/60 transition-colors hover:text-inknavy"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            )}
          </form>
        </div>

        {/* Results — a plain sibling of the max-height wrapper above (not
            nested inside it), so the suggestion list isn't clipped while the
            bar is mid-animation. Only rendered once fully open, so it never
            flashes mid-slide. */}
        {open && query.trim() && (
          <div className="border-t border-warmstone bg-scandi shadow-lg">
            <div className="mx-auto max-w-7xl px-6 lg:px-10">
              {results.length > 0 ? (
                <>
                  {/* [20 Dec 2026] No thumbnails any more (they were most of
                      each row's height) and category + name now share ONE
                      line instead of stacking on two — the full /search page
                      a click away still shows real product photos, this is
                      just a fast text list to jump from. 3 short rows now
                      add well under 100px, not the ~230px the 4-row
                      thumbnail version added. */}
                  <div className="py-1">
                    {results.map((p) => (
                      <Link
                        key={p.slug}
                        href={`/product/${p.slug}`}
                        onClick={close}
                        className="flex items-baseline gap-2 truncate rounded px-1.5 py-1 text-[14px] leading-[1.4] transition-colors hover:bg-softwhite"
                      >
                        <span className="shrink-0 text-[11px] font-medium uppercase tracking-[0.1em] text-antiquegold">
                          {p.category}
                        </span>
                        <span className="truncate font-medium text-inknavy">{p.name}</span>
                      </Link>
                    ))}
                  </div>
                  {/* Rest of the matches (beyond this short preview) live on
                      the full results page instead of growing this dropdown
                      any taller. */}
                  <Link
                    href={`/search?q=${encodeURIComponent(query.trim())}`}
                    onClick={close}
                    className="block border-t border-warmstone/60 py-1.5 text-center text-[12px] font-medium uppercase leading-[1.2] tracking-[0.1em] text-inknavy/70 transition-colors hover:text-antiquegold"
                  >
                    View all {totalMatches.length} result{totalMatches.length === 1 ? '' : 's'}
                  </Link>
                </>
              ) : (
                <p className="py-2 text-[14px] leading-[1.6] text-inknavy/60">
                  No results for &ldquo;{query}&rdquo;
                </p>
              )}
            </div>
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={toggleOpen}
        aria-label="Search"
        aria-expanded={open}
        className={
          light
            ? 'text-ivory transition-colors hover:text-antiquegold'
            : 'text-charcoal transition-colors hover:text-antiquegold'
        }
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
          <circle cx="11" cy="11" r="7" />
          <path d="M21 21l-4.3-4.3" />
        </svg>
      </button>
    </div>
  );
}

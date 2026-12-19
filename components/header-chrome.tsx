'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import WishlistBadge from '@/components/wishlist-badge';
import CartBadge from '@/components/cart-badge';
import SearchTrigger from '@/components/search-trigger';
import LocaleSwitcher from '@/components/locale-switcher';
import type { Product } from '@/lib/mock-products';

// 30 Oct 2026 (client content pass, "Ecommerce_Mann_2"): header nav no
// longer has a "Shop" dropdown — client asked to show the main categories
// directly in the nav line instead ("shop ki jagah saare options dikha line
// wise ring earring tanmaniya pendants"). Hardcoded to these 4 named
// categories, not all the live ones — Nose Pin, Baby Earrings and Bracelet
// are still reachable from the Shop page's own filters, just not from the
// header. Module-level (not derived from `products`) since the client named
// these specifically, unlike the old SHOP_CATEGORIES list this replaces.
// ("Pendant Set" used to be in that "not in header" list too — removed
// entirely as a category, 11 Dec 2026, see lib/mock-products.ts.)
const NAV_CATEGORIES = [
  { label: 'Rings', href: '/shop?category=rings' },
  { label: 'Earrings', href: '/shop?category=earrings' },
  { label: 'Tanmaniya', href: '/shop?category=tanmaniya' },
  { label: 'Pendants', href: '/shop?category=pendants' },
];

export default function HeaderChrome({
  accountHref,
  isLoggedIn,
  transparentOnHero = false,
  products,
}: {
  accountHref: string;
  isLoggedIn: boolean;
  transparentOnHero?: boolean;
  products: Product[];
}) {
  // On pages with a full-bleed hero (currently just the homepage), the header
  // starts transparent so it has no background box of its own while
  // floating over the hero — then solidifies to the normal white
  // header-with-border as soon as the visitor scrolls or hovers over it.
  // [10 Dec 2026] CampaignHero's own backdrop is now plain white (client:
  // "pura white hi rakh carousel... instead change text color" — darkening
  // the new banner photos was reverted in favour of just recolouring the
  // hero's own text), so the dark-logo/ivory-text styling this header used
  // to show while `!solid` (meant for a dark photo behind it) would now be
  // invisible against that white backdrop. Every `solid ? A : B` below has
  // been collapsed to just `A` — this header reads as "solid-styled" at all
  // times now, `transparentOnHero` only still controls whether it carries
  // its own background box/border before the visitor scrolls (see the JSX
  // below), not text/logo colour.
  const [scrolled, setScrolled] = useState(!transparentOnHero);
  const [hovered, setHovered] = useState(false);

  // Mobile/tablet nav — the desktop <nav> below is `hidden lg:flex`, so
  // under 1024px only the logo and icon actions were showing (no way to
  // reach Shop/Collections/New Arrivals/etc. at all). This adds a hamburger
  // button that opens a slide-in drawer with the same links.
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!transparentOnHero) return;
    function onScroll() {
      setScrolled(window.scrollY > 10);
    }
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [transparentOnHero]);

  // Lock background scroll while the mobile drawer is open.
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [mobileMenuOpen]);

  function closeMobileMenu() {
    setMobileMenuOpen(false);
  }

  const solid = !transparentOnHero || scrolled || hovered;

  return (
    <div
      className={transparentOnHero ? 'fixed inset-x-0 top-0 z-50' : ''}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Utility bar */}
      <div
        className={`items-center justify-between border-b px-6 text-[13px] transition-all duration-300 lg:px-10 ${
          transparentOnHero && !solid ? 'hidden' : 'hidden lg:flex'
        } ${
          solid
            ? 'border-warmstone bg-scandi py-2 text-inknavy/80'
            : 'border-transparent bg-transparent py-2 text-inknavy/80'
        }`}
      >
        <div className="flex items-center gap-1.5">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <circle cx="12" cy="10" r="3" />
            <path d="M12 21s-7-6.5-7-11a7 7 0 0 1 14 0c0 4.5-7 11-7 11z" />
          </svg>
          <span>Delivering to India</span>
        </div>
        <div className="flex items-center gap-1.5 text-antiquegold">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M3 7h13v10H3z" />
            <path d="M16 10h3l2 3v4h-5" />
            <circle cx="7.5" cy="17.5" r="1.5" />
            <circle cx="17.5" cy="17.5" r="1.5" />
          </svg>
          <span>Free insured shipping on all orders</span>
        </div>
        <div className="flex items-center gap-5">
          <LocaleSwitcher />
        </div>
      </div>

      {/* Main header */}
      <header
        className={`z-50 w-full border-b transition-colors duration-300 ${transparentOnHero ? '' : 'sticky top-0'} ${
          solid ? 'border-warmstone bg-scandi' : 'border-transparent bg-transparent'
        }`}
      >
        {/* [19 Dec 2026] `relative` added here — this whole row is now the
            positioning anchor for SearchTrigger's dropdown bar (see that
            file's own comment for why). It used to anchor to a small
            `relative` div around just the icon cluster below, which is why
            the open search bar always overlapped the nav next to it. */}
        <div className="relative mx-auto flex max-w-7xl items-center justify-between px-6 py-4 lg:px-10">
          <div className="flex items-center gap-3">
            {/* Hamburger — opens the mobile drawer below. Only the desktop
                <nav> exists otherwise, and it's hidden under lg, so without
                this the whole nav was unreachable on phones/tablets. */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open menu"
              className="flex items-center text-inknavy transition-colors lg:hidden"
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                <path d="M3 6h18" />
                <path d="M3 12h18" />
                <path d="M3 18h18" />
              </svg>
            </button>

            {/* Logo */}
            {/* [14 Dec 2026, client, screenshot of this header] "logo mein to
                abhi bhi jewels nahi padh paa raha hoon" — the JEWELS subtext
                had already been enlarged inside the source PNG itself
                (logo-full-jewels-light.png), but at this component's actual
                rendered size (h-10/h-11 — only 40-44px tall for the whole
                icon+NORVIK+JEWELS lockup) it was still too small to read, no
                matter how big it is inside the source file. Bumped the
                rendered size instead (h-10/h-11 → h-14/h-16), width/height
                props scaled to match the same aspect ratio. */}
            <Link href="/" className="flex items-center">
              <Image
                src="/images/logo-full-jewels-light.png"
                alt="Norvik Jewels"
                width={380}
                height={126}
                className="h-14 w-auto sm:h-16"
              />
            </Link>
          </div>

          {/* Nav — placeholder links until those pages are built */}
          <nav
            className="hidden items-center gap-8 text-[15px] font-medium uppercase leading-[1.2] tracking-[0.02em] text-inknavy/85 transition-colors duration-300 lg:flex"
          >
            {NAV_CATEGORIES.map((cat) => (
              <Link key={cat.href} href={cat.href} className="transition-colors hover:text-antiquegold">
                {cat.label}
              </Link>
            ))}
            {/* Commented out for now (3 Oct 2026) — client asked to hide
                these two nav links until they're ready to be shown again,
                keeping the code here for later rather than deleting it.
            <Link href="/shop?sort=new" className="transition-colors hover:text-antiquegold">
              New Arrivals
            </Link>
            <Link href="/shop?sort=bestsellers" className="transition-colors hover:text-antiquegold">
              Best Sellers
            </Link>
            */}
            {/* "Collections" link removed (30 Oct 2026, client request) —
                was /collections, a curated-collections page separate from
                product categories; still reachable from the homepage
                "Discover the collections" section, just not the header.
                "About Norvik" also removed per client's "do mein se koi ek"
                (keep only one of Our World / About Norvik) — kept Our World
                to match the new content brief's nav/footer naming. /about
                itself still exists, just not linked from here any more. */}
            <Link href="/our-world" className="transition-colors hover:text-antiquegold">
              Our World
            </Link>
            {/* Added (30 Oct 2026, client: "bespoke kaha hein?") — she'd
                asked to pull the bespoke link out of the hero banner, then
                asked where it had gone; picked header nav when asked where
                it should be prominent. */}
            <Link href="/bespoke" className="transition-colors hover:text-antiquegold">
              Bespoke
            </Link>
          </nav>

          {/* Icon actions. [19 Dec 2026] `relative` removed here — it used
              to anchor SearchTrigger's dropdown below `lg` (10 Oct 2026 fix),
              but that only widened the overlap to this narrow icon cluster
              instead of fixing it; the dropdown now anchors to the whole
              header row above instead (see that div's own comment), so this
              one doesn't need to be a positioning context any more. */}
          <div
            className="flex items-center gap-3 text-inknavy/80 transition-colors duration-300 sm:gap-5"
          >
            {/* Below 1024px the utility bar above (which carries this on
                desktop) is hidden entirely, and until now the only other
                place to reach language/currency was inside the hamburger
                drawer — easy to miss, and an extra tap to open. Showing the
                same trigger here means phone/tablet visitors see it right in
                the header, no drawer needed (25 Sep 2026). `lg:hidden` so it
                isn't shown twice once the utility bar takes over at 1024px. */}
            <div className="lg:hidden">
              <LocaleSwitcher />
            </div>
            <SearchTrigger products={products} />
            <Link href={accountHref} aria-label="Account" className="relative transition-colors hover:text-antiquegold">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
                <circle cx="12" cy="8" r="4" />
                <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
              </svg>
              {isLoggedIn && (
                <span className="absolute -right-0.5 -top-0.5 h-1.5 w-1.5 rounded-full bg-antiquegold" />
              )}
            </Link>
            <Link href="/wishlist" aria-label="Wishlist" className="relative block transition-colors hover:text-antiquegold">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
              </svg>
              <WishlistBadge />
            </Link>
            <Link href="/cart" aria-label="Cart" className="relative transition-colors hover:text-antiquegold">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
                <path d="M6 6h15l-1.5 9h-12z" />
                <circle cx="9" cy="20" r="1" />
                <circle cx="18" cy="20" r="1" />
              </svg>
              <CartBadge />
            </Link>
          </div>
        </div>
      </header>

      {/* Mobile drawer — slides in from the left, shows the same links as
          the desktop <nav>. Rendered outside <header> so its fixed overlay
          isn't affected by the header's own transform/transition classes. */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-[60] lg:hidden">
          <button
            type="button"
            aria-label="Close menu"
            className="absolute inset-0 bg-inknavy/50"
            onClick={closeMobileMenu}
          />
          <div className="absolute left-0 top-0 flex h-full w-[82%] max-w-sm flex-col overflow-y-auto bg-scandi shadow-xl">
            <div className="flex items-center justify-between border-b border-warmstone px-6 py-4">
              <Image
                src="/images/logo-full-jewels-light.png"
                alt="Norvik Jewels"
                width={320}
                height={106}
                className="h-12 w-auto"
              />
              <button type="button" onClick={closeMobileMenu} aria-label="Close menu" className="text-inknavy">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                  <path d="M6 6l12 12" />
                  <path d="M18 6L6 18" />
                </svg>
              </button>
            </div>

            {/* Client (Sep 2026): all these mobile-drawer links except the
                category submenu were forced ALL CAPS by this `uppercase`
                utility (a CSS text-transform, which cascades to every
                descendant unless a child overrides it — the category
                submenu below already opts out with its own `normal-case`).
                Dropped it here so every link matches that same Title Case
                the categories already use, instead of one being different
                from the rest. */}
            <nav className="flex flex-col px-6 py-2 text-[15px] font-medium leading-[1.2] tracking-[0.06em] text-inknavy">
              {/* Flat category links (30 Oct 2026) — replaces the old
                  collapsible "Shop" section, same reasoning as the desktop
                  nav above. */}
              {NAV_CATEGORIES.map((cat) => (
                <Link
                  key={cat.href}
                  href={cat.href}
                  onClick={closeMobileMenu}
                  className="border-b border-warmstone/60 py-3.5"
                >
                  {cat.label}
                </Link>
              ))}
              {/* Commented out for now (3 Oct 2026) — same as the desktop
                  nav above, kept for later rather than deleted.
              <Link href="/shop?sort=new" onClick={closeMobileMenu} className="border-b border-warmstone/60 py-3.5">
                New Arrivals
              </Link>
              <Link href="/shop?sort=bestsellers" onClick={closeMobileMenu} className="border-b border-warmstone/60 py-3.5">
                Best Sellers
              </Link>
              */}
              {/* Collections + About Norvik removed (30 Oct 2026) — same as
                  the desktop nav above. */}
              <Link href="/our-world" onClick={closeMobileMenu} className="border-b border-warmstone/60 py-3.5">
                Our World
              </Link>
              <Link href="/bespoke" onClick={closeMobileMenu} className="border-b border-warmstone/60 py-3.5">
                Bespoke
              </Link>
            </nav>
          </div>
        </div>
      )}
    </div>
  );
}

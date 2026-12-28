import Link from "next/link";
import { getAllProductsServer } from "@/lib/products-server";
import CookiePreferencesLink from "@/components/cookie-preferences-link";

// 2 Nov 2026 — full content recheck against the brief ("Ecommerce_Mann_2"),
// Footer section (rows 130-138). The structural audit found the Footer was
// missing an entire "Client Care" column (Contact/Delivery/Returns/Size
// guide/Jewellery care/FAQs/Track order) even though that content now
// exists on /client-care — same kind of gap as the earlier missing
// Philosophy section, just in the footer this time. Rebuilt against the
// brief's own column list rather than patched in place:
//   Brand    — row 130 ("Born between two suns.") + row 131 supporting line
//   Explore  — row 132, filtered to categories with real published
//              products (same rule app/page.tsx already applies to the
//              homepage's "Shop by Category" tiles) so this never shows a
//              category with nothing in it
//   Our World— row 133, three links into the one editorial page's own
//              sections (brief's own suggestion: "link to sections in one
//              editorial page rather than duplicate thin pages")
//
// 30 Nov 2026 — Client Care and Legal columns rebuilt again, this time to
// match the footer mockup in the client's own policy docx
// (Norvik_Jewels_Policies.docx, media/image1.png): "Client Care" now links
// the 5 customer-facing policy pages instead of the old /client-care page
// anchors, and "Legal" is renamed "Legal & Privacy" with all 9 policies
// from that docx. The old /client-care anchor links (Size Guide, FAQs,
// Track Order) are no longer in the footer to match that mockup exactly —
// that page and /account still exist and work, just aren't linked from
// here anymore. Bottom line switched from the old UAE entity text to the
// real registered company (NORVIK JEWELS PRIVATE LIMITED, CIN, "Incorporated
// in India") per the same docx, and the phone number updated to the new
// India support number confirmed by the client.
const EXPLORE_CATEGORIES = [
  { href: '/shop?category=rings', label: 'Rings' },
  { href: '/shop?category=earrings', label: 'Earrings' },
  { href: '/shop?category=pendants', label: 'Pendants' },
  { href: '/shop?category=bracelet', label: 'Bracelet' },
  { href: '/shop?category=tanmaniya', label: 'Tanmaniya' },
] as const;

export default async function SiteFooter() {
  const products = await getAllProductsServer();
  const liveCategories = EXPLORE_CATEGORIES.filter((c) =>
    products.some((p) => p.category === c.label && p.images?.[0])
  );

  return (
    <footer className="bg-ink text-white/70">
      {/* Was capped at max-w-7xl (~1280px) — on any screen wider than that
          (most laptops/monitors) it left a huge dead navy margin on both
          sides while the rest of the page used its own width, which is what
          read as "bohot space" on the left/right (client, Sep 2026). Padding
          now scales with the screen instead of a hard width cap, so the
          footer's content actually spreads across the available width; kept
          a very generous max-w only as a sanity ceiling for ultra-wide
          monitors, not as the normal constraint. */}
      <div className="mx-auto w-full max-w-[1920px] px-6 py-16 sm:px-10 lg:px-16 xl:px-24">
        <div className="grid grid-cols-2 gap-10 lg:grid-cols-5 lg:gap-12">
          <div className="col-span-2 lg:col-span-1">
            <span className="font-display text-lg font-medium tracking-[0.22em] text-white">
              NORVIK
            </span>
            <p className="mt-1 text-[12px] font-medium tracking-[0.3em] text-[#B8935A]">
              JEWELS
            </p>
            <p className="mt-4 text-[16px] leading-[1.6] text-white/70">
              Born between two suns.
            </p>
            <p className="mt-2 text-[15px] leading-[1.6] text-white/50">
              The calm of the North. The warmth of the East. Held in 18K
              gold.
            </p>
          </div>

          <div>
            <h4 className="mb-4 text-[13px] font-medium uppercase leading-[1.2] tracking-[0.14em] text-white">
              Explore
            </h4>
            <ul className="space-y-2.5 text-[16px] leading-[1.6] text-white/60">
              <li>
                <Link href="/shop" className="hover:text-white">
                  All Jewellery
                </Link>
              </li>
              {liveCategories.map((c) => (
                <li key={c.label}>
                  <Link href={c.href} className="hover:text-white">
                    {c.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/bespoke" className="hover:text-white">
                  Bespoke
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="mb-4 text-[13px] font-medium uppercase leading-[1.2] tracking-[0.14em] text-white">
              Our World
            </h4>
            <ul className="space-y-2.5 text-[16px] leading-[1.6] text-white/60">
              <li>
                <Link href="/our-world" className="hover:text-white">
                  Our Story
                </Link>
              </li>
              <li>
                <Link href="/our-world#philosophy" className="hover:text-white">
                  Our Philosophy
                </Link>
              </li>
              <li>
                <Link href="/our-world#co-founder" className="hover:text-white">
                  Founder&apos;s Story
                </Link>
              </li>
              {/* [28 Dec 2026, client: "career page add and form"] New
                  /careers page needs a real link somewhere or it's an
                  unreachable dead page — added here since it's brand/company
                  content, same as the other three links in this column. */}
              <li>
                <Link href="/careers" className="hover:text-white">
                  Careers
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="mb-4 text-[13px] font-medium uppercase leading-[1.2] tracking-[0.14em] text-white">
              Client Care
            </h4>
            <ul className="space-y-2.5 text-[16px] leading-[1.6] text-white/60">
              <li>
                <Link href="/contact" className="hover:text-white">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link href="/policies/shipping-delivery" className="hover:text-white">
                  Shipping &amp; Delivery
                </Link>
              </li>
              <li>
                <Link href="/policies/returns-refunds" className="hover:text-white">
                  Returns &amp; Refunds
                </Link>
              </li>
              <li>
                <Link href="/policies/warranty-care" className="hover:text-white">
                  Warranty &amp; Jewellery Care
                </Link>
              </li>
              <li>
                <Link href="/policies/exchange-buyback" className="hover:text-white">
                  Exchange &amp; Buyback
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="mb-4 text-[13px] font-medium uppercase leading-[1.2] tracking-[0.14em] text-white">
              Legal &amp; Privacy
            </h4>
            <ul className="space-y-2.5 text-[16px] leading-[1.6] text-white/60">
              <li>
                <Link href="/policies/terms" className="hover:text-white">
                  Terms &amp; Conditions
                </Link>
              </li>
              <li>
                <Link href="/policies/privacy" className="hover:text-white">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/policies/cookie-policy" className="hover:text-white">
                  Cookie Policy
                </Link>
              </li>
              <li>
                <Link href="/policies/bespoke-order" className="hover:text-white">
                  Bespoke Order Policy
                </Link>
              </li>
              <li>
                <Link href="/policies/grievance-redressal" className="hover:text-white">
                  Grievance Redressal
                </Link>
              </li>
              <li>
                <CookiePreferencesLink className="text-white/60 hover:text-white" />
              </li>
            </ul>
          </div>
        </div>

        {/* Physical address still not shown on the storefront (6 Nov 2026,
            client instruction: "address mat show kar website mein"); the
            full registered address is published on the policy pages instead
            (Terms §2, Grievance Redressal §7).
            [11 Dec 2026, client] This row used to split copyright/CIN
            (left) and phone/email (right) on a wide screen. Client sent two
            annotated screenshots: "Remove" over the phone/email line and
            "Centre align" over the copyright/CIN block — the phone/email
            line is gone now (still reachable via the "Contact Us" link
            above and the policy pages), and with only the one block left,
            the whole row is just centered rather than split/justified.
            [11 Dec 2026, client follow-up] "CIN: ... Incorporated in India
            ek ke niche ek" — that one line is now its own two lines (CIN
            number, then "Incorporated in India"), instead of being joined
            with "·". */}
        <div className="mt-14 flex flex-col items-center gap-1 border-t border-white/10 pt-6 text-center text-[15px] leading-[1.35] text-white/40">
          <p>
            © {new Date().getFullYear()} Norvik Jewels Private Limited. All
            rights reserved.
          </p>
          <p>CIN: U47733PN2026PTC262332</p>
          <p>Incorporated in India</p>
        </div>
      </div>
    </footer>
  );
}

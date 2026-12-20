import SiteHeader from '@/components/site-header';
import SiteFooter from '@/components/site-footer';
import Link from 'next/link';

// Placeholder landing page for the new homepage "Lab Grown Diamonds" tab
// (1 Dec 2026 — see components/homepage-collection-tabs.tsx). No Lab Grown
// Diamonds catalogue exists yet; this just gives the tab a real page to
// route to instead of a dead link. Client asked specifically for a plain
// white page here (2 Dec 2026: "ek alag white page pe route kar text dekh
// lena tu apne hisab se") — bg-scandi (#FFFFFF) + dark text, copy is our own
// call until real Lab Grown Diamonds product/collection details are
// confirmed.
export const metadata = {
  title: 'Lab Grown Diamonds | Norvik Jewels',
  description: 'The Norvik Lab Grown Diamonds edit — coming soon.',
};

export default function LabGrownDiamondsPage() {
  return (
    <>
      <SiteHeader />
      <main>
        <section className="flex min-h-[70vh] flex-col items-center justify-center bg-scandi px-6 py-24 text-center lg:py-32">
          <p className="mb-3 text-[14px] font-semibold uppercase leading-[1.2] tracking-[0.14em] text-antiquegold sm:text-[15px]">
            Lab Grown Diamonds
          </p>
          <h1 className="font-display mx-auto max-w-2xl text-[33px] font-medium leading-[1.08] tracking-[-0.01em] text-inknavy sm:text-[44px]">
            Our Lab Grown Diamonds edit is on its way.
          </h1>
          <p className="mx-auto mt-4 max-w-lg text-[16px] leading-[1.6] text-charcoal sm:text-[17px]">
            Certified, sustainably created diamonds — the same brilliance, a
            more conscious origin. In the meantime, explore the rest of our
            jewellery.
          </p>
          <Link
            href="/shop"
            className="mt-8 inline-block bg-inknavy px-8 py-3.5 text-[13px] font-medium uppercase leading-[1.2] tracking-[0.08em] text-white transition-opacity hover:opacity-90 sm:text-[14px]"
          >
            Explore Jewellery
          </Link>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}

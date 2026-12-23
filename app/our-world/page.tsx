import Image from "next/image";
import Link from "next/link";
import SiteHeader from "@/components/site-header";
import SiteFooter from "@/components/site-footer";

export const metadata = {
  title: 'Our World | Norvik Jewels',
  description:
    "Enter the world of Norvik Jewels, born between two suns. Discover how the calm of Sweden and Dubai's warmth shape our approach to gold jewellery.",
};

// Captions are the content brief's ("Ecommerce_Mann_2", 28 Oct 2026, section
// 4 "Our World") own "Image captions" — written to pair with the Philosophy
// block just above this grid, not the old generic per-product descriptions
// that were here before (31 Oct 2026: client flagged the brief's "Our World"
// Philosophy content was missing from the live page entirely).
const EDITORIAL = [
  {
    image: "/images/hero-web-1.jpg",
    caption: "A considered curve.",
  },
  {
    image: "/images/hero-web-4.jpg",
    caption: "Light, held close.",
  },
  {
    image: "/images/hero-web-5.jpg",
    caption: "Gold in its own rhythm.",
  },
];

export default function OurWorldPage() {
  return (
    <>
      <SiteHeader />
      <main>
        {/* Hero */}
        <section className="relative flex h-[46vh] min-h-[360px] w-full items-center justify-center overflow-hidden bg-midnight text-center">
          <Image
            src="/images/hero-web-3.jpg"
            alt="Our World"
            fill
            className="object-cover opacity-60"
            sizes="100vw"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-midnight/90 via-midnight/40 to-midnight/20" />
          <div className="relative px-6">
            <p className="mb-3 text-[14px] font-semibold uppercase leading-[1.2] tracking-[0.14em] text-antiquegold sm:text-[15px]">
              Our World
            </p>
            <h1 className="font-display mx-auto max-w-xl text-[37px] font-medium leading-[1] tracking-[-0.015em] text-softwhite sm:text-[50px]">
              Where their light meets.
            </h1>
          </div>
        </section>

        {/* Intro — content brief ("Ecommerce_Mann_2"), section 4, rows
            37-40. 2 Nov 2026 content recheck: this was still the old
            pre-brief hero/intro copy (generic shipping line, "sweden"
            typo'd for Dubai) even though the Philosophy/Co-Founder
            sections below it were already fixed — easy to miss since the
            page "looks done" once you scroll past the top. */}
        <section className="bg-scandi px-6 py-16 text-center lg:py-20">
          <div className="mx-auto max-w-2xl space-y-4 text-[16px] leading-[1.6] text-inknavy/75 sm:text-[17px]">
            <p>
              There are places that change the way we see. Sweden gave Norvik
              a love of calm proportions, clear lines, and the beauty of
              enough. Dubai gave it warmth, radiance, and a deep connection to
              gold.
            </p>
            <p>
              We bring these feelings together through design. The curve is
              considered. The detail has a purpose. The light has room to
              move. What remains is a piece with a character of its own, and
              space for the person who will wear it.
            </p>
            <p>
              Jewellery becomes meaningful in the life around it. The hand
              that fastens it. The person who gives it. The morning you
              choose it for yourself. At Norvik, we begin with gold and leave
              room for that meaning to grow.
            </p>
          </div>
          <Link
            href="/collections"
            className="mt-7 inline-block border border-antiquegold px-8 py-3.5 text-[13px] font-medium uppercase leading-[1.2] tracking-[0.08em] text-inknavy transition-colors hover:bg-antiquegold hover:text-softwhite sm:text-[14px]"
          >
            Explore the Collections
          </Link>
        </section>

        {/* Philosophy — content brief (28 Oct 2026, "Ecommerce_Mann_2"),
            section 4 "Our World". This block ("Philosophy heading" /
            "Philosophy paragraph") was in the brief but never made it onto
            this page — client flagged it 31 Oct 2026. Not the same text as
            the homepage's own Philosophy slider (components/philosophy-slider.tsx,
            "Some things are felt before they are seen.") — that's the
            brief's homepage section 2 copy; this is the brief's separate
            Our World section 4 copy, paired with the Image captions on the
            editorial grid right below.
            id="philosophy" added here (31 Oct 2026) so the footer's "Our
            Philosophy" link (components/site-footer.tsx) can point straight
            at /our-world#philosophy and land on THIS section specifically —
            previously it pointed at the homepage's own /#philosophy, which
            is a different block; client wanted it on the editorial page
            instead, scrolled to the section, not just dropped at the same
            top-of-page spot plain "Our World" nav already goes to. */}
        <section id="philosophy" className="bg-scandi px-6 pb-16 pt-16 text-center lg:pb-20">
          <p className="mb-3 text-[14px] font-semibold uppercase leading-[1.2] tracking-[0.14em] text-antiquegold sm:text-[15px]">
            Philosophy
          </p>
          <h2 className="font-display mx-auto max-w-lg text-[29px] font-medium leading-[1.15] tracking-[-0.01em] text-inknavy sm:text-[37px]">
            Luxury lives in what is left out.
          </h2>
          <p className="mx-auto mt-5 max-w-lg text-[16px] leading-[1.6] text-inknavy/75 sm:text-[17px]">
            Restraint creates room for a feeling to come through. We are
            drawn to forms that are clear, details that feel considered, and
            a presence that belongs naturally to the person wearing it.
          </p>
        </section>

        {/* Editorial grid */}
        <section className="bg-scandi px-6 pb-20 lg:px-10">
          <div className="mx-auto grid max-w-7xl grid-cols-1 gap-5 sm:grid-cols-3">
            {EDITORIAL.map((e) => (
              <div
                key={e.image}
                className="group relative aspect-[3/4] overflow-hidden"
              >
                <Image
                  src={e.image}
                  alt={e.caption}
                  fill
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                  sizes="(min-width: 640px) 33vw, 100vw"
                />
                {/* [22 Dec 2026, client] Caption was sized/contrasted for the
                    old dark navy-velvet photos — on the new bright
                    white-satin photos the same thin white text on a faint
                    fade was close to unreadable ("text proper dikhna
                    chahiye"). Text bumped up and made bolder, and the
                    gradient backing made taller and solid near the bottom
                    (midnight/95 instead of /80, with a /60 mid-stop instead
                    of jumping straight to transparent) so there's always a
                    properly dark band behind the caption regardless of how
                    light the photo underneath is. */}
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-midnight/95 via-midnight/60 to-transparent pb-5 pt-16">
                  <p className="px-5 text-[19px] font-medium leading-[1.3] text-softwhite sm:text-[21px]">
                    {e.caption}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Founder Story — content brief (28 Oct 2026, "Ecommerce_Mann_2"),
            section 5. Added here (not a standalone page — none existed) so
            the homepage's "Read the founder's story" link
            (/our-world#co-founder) has a real destination. Reworked 30 Oct
            2026 into the same 2-column (text + photo) layout as the
            homepage Founder teaser (app/page.tsx). "Co-founder" changed to
            "Founder" site-wide (4 Nov 2026, client instruction), and the
            placeholder campaign photo swapped for her own portrait
            (public/images/founder-portrait.jpg, client-supplied). Sign-off
            name used exactly as given in the brief.
            [11 Dec 2026, client] "next isme se ye photo remove kar de and
            then text alignment center kar dena" — portrait removed
            entirely (file left in place, unused, per the project's usual
            "never delete, just stop referencing" pattern) along with the
            2-column grid it needed; this is now a single centered column,
            matching how the page's other text-only sections (e.g. the
            closing brand line below) are already centered. */}
        <section id="co-founder" className="bg-white px-6 pb-6 pt-16 text-center lg:pb-8 lg:pt-20">
          <div className="mx-auto flex max-w-2xl flex-col items-center">
            <p className="mb-3 text-[14px] font-semibold uppercase leading-[1.2] tracking-[0.14em] text-antiquegold sm:text-[15px]">
              Founder
            </p>
            <h2 className="font-display mb-6 text-[31px] font-medium leading-[1.1] tracking-[-0.01em] text-ink sm:text-[39px]">
              A life between two worlds.
            </h2>
            <div className="space-y-4 text-[16px] leading-[1.7] text-charcoal sm:text-[17px]">
              <p>
                When I moved to Sweden, I was not planning to create a jewellery
                house. But living there changed the way I understood beauty. I
                began to notice the confidence of clear lines, the care within a
                proportion, and the strength of leaving only what was essential.
                Beauty could be quiet and still leave a lasting impression.
              </p>
              <p>
                My years in Dubai introduced me to another expression of luxury.
                I was drawn to its warmth, its attention to detail, and the
                confidence with which it celebrates beauty. Gold carried a
                presence that felt both expressive and personal.
              </p>
              <p>
                Over time, I found myself drawn to the space between these two
                perspectives. Could a piece hold the richness of Dubai and the
                restraint of Scandinavian design? Could it feel luxurious the
                moment you put it on, and entirely natural to the way you are?
              </p>
              <p>
                That question became the beginning of Norvik Jewels. As a
                founder, I wanted to bring these two feelings together in
                gold: clear in its form, considered in its details, and warm in
                the way it meets the person wearing it.
              </p>
              <p>
                For me, luxury is a feeling of balance. A piece has a presence
                of its own, while leaving room for your individuality. Its
                meaning grows through the life you wear it in: the moment you
                chose it, the person who gave it, the memories it comes to
                hold.
              </p>
              <p>
                My hope is that you find a piece that feels unmistakably yours.
                Something you enjoy wearing, and come to feel part of yourself.
                Because the most beautiful jewellery becomes part of your
                story. And, in time, part of you.
              </p>
            </div>
            <p className="mt-6 text-[16px] leading-[1.6] text-ink">
              Neha S Shah
              <br />
              <span className="text-[14px] text-charcoal">Founder, Norvik Jewels</span>
            </p>
          </div>
        </section>

        {/* Closing brand line + pull-quote — brief rows 51-52, missing
            entirely before the 2 Nov 2026 content recheck.
            [23 Dec 2026, client] "ye gap kum kar de" — this section and the
            Founder section above it are both bg-white with no divider, so
            their py-16/py-20 top+bottom padding was stacking into one huge
            (128-160px) blank gap between the sign-off and this section's
            eyebrow. Split so each section keeps generous padding on its
            *outer* edge (away from the other) but a much smaller padding on
            the edge facing the other section. */}
        <section className="bg-white px-6 pb-16 pt-6 text-center lg:pb-20 lg:pt-8">
          <p className="text-[14px] font-semibold uppercase leading-[1.2] tracking-[0.14em] text-antiquegold sm:text-[15px]">
            Norvik Jewels
          </p>
          <p className="font-display mt-2 text-[22px] font-medium leading-[1.2] tracking-[-0.01em] text-ink sm:text-[27px]">
            Modern luxury. Unmistakably yours.
          </p>
          <blockquote className="mx-auto mt-8 max-w-lg text-[19px] italic leading-[1.5] text-charcoal sm:text-[21px]">
            &ldquo;I wanted to bring the richness of Dubai and the restraint
            of Scandinavian design into gold that feels entirely your
            own.&rdquo;
          </blockquote>
        </section>

        {/* CTA strip */}
        <section className="bg-midnight px-6 py-16 text-center">
          <p className="mb-3 text-[14px] font-semibold uppercase leading-[1.2] tracking-[0.14em] text-antiquegold sm:text-[15px]">
            Free Insured Shipping
          </p>
          <h2 className="font-display mx-auto mb-8 max-w-md text-[33px] font-medium leading-[1.08] tracking-[-0.01em] text-softwhite sm:text-[41px]">
            Wherever you are, Norvik ships to you.
          </h2>
          <Link
            href="/shop"
            className="inline-block border border-antiquegold px-8 py-3.5 text-[13px] font-medium uppercase leading-[1.2] tracking-[0.08em] text-softwhite transition-colors hover:bg-antiquegold hover:text-midnight sm:text-[14px]"
          >
            Explore the Shop
          </Link>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}

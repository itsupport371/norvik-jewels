'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';

type Slide = {
  // Client now supplies a dedicated portrait crop for phones alongside the
  // landscape desktop shot (previously this was one 16:9 image stretched
  // across every breakpoint, which is what was cropping the model's face —
  // an eye in particular — out on narrow phones). Each gets its own tuned
  // object-position based on where the face actually sits in that crop.
  desktopImage: string;
  desktopPosition: string;
  mobileImage: string;
  mobilePosition: string;
  eyebrow: string;
  heading: [string, string];
  // Full brief body copy — not rendered up front on the hero (30 Oct 2026,
  // client: paragraph made the banner look cluttered), shown instead behind
  // a short "Read more" toggle when `showReadMore` is set. 2 Nov 2026
  // (client): "Read more" used to navigate to /our-world — client wants it
  // to reveal this same `body` text right here on the banner instead, no
  // page change.
  body: string;
  showReadMore?: boolean;
  ctaLabel: string;
  ctaHref: string;
  // Brief row 18 ("Secondary hero link") — gated on a monitored bespoke
  // enquiry route existing, which it now does (/bespoke, 30 Oct 2026).
  // Added 2 Nov 2026 content recheck, understated on purpose (plain text
  // link, not a second solid button) so it doesn't compete with the main
  // CTA above it.
  secondaryText?: string;
  secondaryLabel?: string;
  secondaryHref?: string;
};

// 30 Oct 2026 (client): back to a 2-slide carousel like the original —
// slide 1 carries the new approved "sun" hero copy from the content brief
// (28 Oct 2026, "Ecommerce_Mann_2"); slide 2 restores the original "Details
// That Endure" rings slide that was here before that brief was applied (the
// other original slide, "Radiance, Redefined.", shared the same navy photo
// now used by slide 1, so it isn't brought back alongside it — would've
// been a duplicate image across two slides).
const SLIDES: Slide[] = [
  {
    desktopImage: '/images/campaign-navy-desktop.jpg',
    // [9 Dec 2026] New model photo (client-supplied, black dress/ring+
    // earrings+necklace+bracelet shot). Only one crop was supplied this
    // time (no separate portrait version), so the same file is used for
    // both desktop and mobile — just the object-position is tuned per
    // breakpoint. She sits in the right ~40% of this 16:9 frame (face/
    // jewellery around x 72-82%, y 10-45%); the open background on the left
    // is where the text block sits on desktop. Positions verified by
    // rendering both crops before committing.
    desktopPosition: 'object-[72%_30%]',
    mobileImage: '/images/campaign-navy-mobile.jpg',
    // Same photo, narrower crop — biased further right/down than the
    // desktop position so her face+jewellery stay in frame once the open
    // background on the sides gets cropped away on a phone-width screen.
    mobilePosition: 'object-[78%_42%]',
    eyebrow: 'NORVIK JEWELS',
    heading: ['Some light', 'stays with you.'],
    body: "One sun lingers through a Swedish summer night. The other leaves Arabia glowing as the day draws to a close. In Norvik's 18K gold, their quiet and warmth become something intimate — a piece whose meaning grows with you.",
    showReadMore: true,
    ctaLabel: 'Explore the collections',
    ctaHref: '/collections',
    secondaryText: 'Begin with something personal.',
    secondaryLabel: 'Enquire about a bespoke piece',
    secondaryHref: '/bespoke',
  },
  {
    // 30 Oct 2026: client replaced "Details That Endure" with the content
    // brief's "Supporting brand story" copy instead. CTA changed from
    // "Explore Rings" to "Enter our world" since this slide isn't
    // ring-specific any more. No eyebrow label, matching the reference image
    // she sent (just heading + full body paragraph, no small uppercase line
    // above it).
    // [9 Dec 2026] New model photo (client-supplied, navy turtleneck/
    // earrings+ring shot), replacing the old gold/rings image. Same single
    // crop used for both breakpoints again — face/jewellery sits around x
    // 76-87%, y 6-45% of this 16:9 frame. Positions verified by rendering
    // both crops before committing.
    desktopImage: '/images/campaign-gold-desktop.jpg',
    desktopPosition: 'object-[76%_25%]',
    mobileImage: '/images/campaign-gold-mobile.jpg',
    mobilePosition: 'object-[80%_40%]',
    eyebrow: '',
    heading: ['Born between', 'two suns.'],
    body: 'One shines through the night in a Swedish summer. The other pours gold across Arabia every evening. Norvik lives where their light meets — in 18K gold that holds the calm of the North and the fire of the East.',
    showReadMore: true,
    ctaLabel: 'Enter our world',
    ctaHref: '/our-world',
  },
];

function useCarousel(count: number, intervalMs = 5000) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (count <= 1) return;
    const id = setInterval(() => {
      setIndex((i) => (i + 1) % count);
    }, intervalMs);
    return () => clearInterval(id);
  }, [count, intervalMs]);

  return [index, setIndex] as const;
}

// This is now the very first section on the homepage, so it's the one the
// transparent-over-hero header floats above (see components/header-chrome.tsx).
export default function CampaignHero() {
  const [index, setIndex] = useCarousel(SLIDES.length);
  // 2 Nov 2026: "Read more" now expands the paragraph in place instead of
  // navigating (see the Slide type comment). Tracked per slide index, and
  // reset to fully collapsed every time the active slide changes (autoplay
  // or the dots) — otherwise an expanded paragraph from a previous visit to
  // this slide would still be showing the next time it comes around.
  const [expanded, setExpanded] = useState<Record<number, boolean>>({});

  useEffect(() => {
    setExpanded({});
  }, [index]);

  return (
    <section className="relative h-[92vh] min-h-[640px] w-full overflow-hidden bg-scandi">
      {SLIDES.map((slide, i) => (
        <div
          key={slide.desktopImage}
          className="absolute inset-0 transition-opacity duration-1000"
          style={{ opacity: i === index ? 1 : 0 }}
        >
          <Image
            src={slide.desktopImage}
            alt="Norvik Jewels fine jewellery"
            fill
            priority={i === 0}
            className={`hidden object-cover sm:block ${slide.desktopPosition}`}
            sizes="100vw"
          />
          <Image
            src={slide.mobileImage}
            alt="Norvik Jewels fine jewellery"
            fill
            priority={i === 0}
            className={`object-cover sm:hidden ${slide.mobilePosition}`}
            sizes="100vw"
          />
        </div>
      ))}

      {/* [10 Dec 2026] Client: "pura white hi rakh carousel don't change
          this instead change text color" — the dark bottom/left scrims
          added 9 Dec (to make ivory text read against these photos' open
          white background) are reverted entirely. The photo stays exactly
          as supplied, untouched.
          [10 Dec 2026, follow-up] Client reported the mobile crop ("mobile
          view kuch bhi text and dikh raha") — turns out `mobilePosition`
          for both slides sits right on top of the model's dark hair/dress
          (the mobile crop is a much narrower vertical slice of the same
          photo than desktop sees, so the open plain-background area visible
          on desktop isn't visible on a phone at all — there's no object-
          position value that shows both the open background AND keeps her
          face/jewellery in frame on that narrow a slice). So dark text,
          which reads fine on desktop's open background, went straight back
          to being nearly invisible on mobile for the same reason the old
          ivory text was invisible on desktop. Fix: text below is ivory
          (light) by default — correct for the mobile crop — and switches to
          dark (inknavy/charcoal) at `sm:` and up, where the desktop crop's
          open background takes over. Still just a text-colour change, never
          the photo, per the client's instruction — just applied per
          breakpoint since the two crops have opposite-brightness backdrops.
          The CTA button is untouched by any of this — it's always had its
          own solid dark fill, so it was never affected by what's behind it.
          header-chrome.tsx was also changed: it no longer floats
          transparent over this hero at all (see that file's own comment) —
          its background wasn't reliably over open space either. */}

      {/* Scroll cue — nudges visitors down past this hero to the shop grid below. */}
      <button
        type="button"
        onClick={() => {
          document.getElementById('shop-collection')?.scrollIntoView({ behavior: 'smooth' });
        }}
        aria-label="Scroll to shop collection"
        className="absolute bottom-8 right-6 hidden flex-col items-center gap-2 text-inknavy/70 transition-colors hover:text-inknavy sm:right-16 sm:flex lg:right-24"
      >
        <span className="text-[10px] font-medium uppercase leading-[1.2] tracking-[0.14em]">
          Scroll to Explore
        </span>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="animate-bounce">
          <path d="M12 4v14" />
          <path d="M6 13l6 6 6-6" />
        </svg>
      </button>

      <div className="absolute inset-0 flex flex-col items-start justify-end px-6 pb-24 text-left sm:px-16 lg:px-24">
        <div className="relative flex min-h-[260px] w-full max-w-2xl flex-col items-start justify-end">
          {/* 30 Oct 2026 fix: both slides' text blocks are `absolute
              inset-0` siblings with no z-index — the one rendered later in
              the array (slide 2) sat on top in the stacking order
              regardless of its opacity, so its invisible area could
              intercept clicks over slide 1's own links/buttons. Fixed with
              the same pointer-events toggle already used in
              components/philosophy-slider.tsx — keep this even though the
              bespoke secondary link that surfaced it was removed below, the
              underlying overlap bug is still there for slide 1's other
              links (e.g. "Read more"). */}
          {SLIDES.map((slide, i) => (
            <div
              key={slide.desktopImage}
              className="absolute inset-0 flex flex-col items-start justify-end transition-opacity duration-1000"
              style={{ opacity: i === index ? 1 : 0, pointerEvents: i === index ? 'auto' : 'none' }}
            >
              {slide.eyebrow && (
                <p className="mb-4 text-[10px] font-medium uppercase leading-[1.2] tracking-[0.14em] text-antiquegold sm:text-[11px]">
                  {slide.eyebrow}
                </p>
              )}
              <h1 className="font-display w-full max-w-2xl break-words text-[44px] font-medium leading-[0.98] tracking-[-0.02em] text-ivory sm:text-[clamp(64px,5vw,72px)] sm:leading-[0.95] sm:text-inknavy">
                {slide.heading[0]}
                <br />
                {slide.heading[1]}
              </h1>
              {/* A slide with `showReadMore` set shows a short "Read more"
                  toggle instead of its paragraph up front (30 Oct 2026,
                  client: the paragraph made that banner look cluttered).
                  Clicking it reveals the same `body` text right here (2 Nov
                  2026, client: it used to navigate to /our-world — she
                  wants it to just expand in place, no page change) and
                  turns into a "Read less" to collapse it again. A slide
                  without `showReadMore` just shows its `body` in full,
                  same as the original slides did. */}
              {slide.showReadMore && !expanded[i] ? (
                <button
                  type="button"
                  onClick={() => setExpanded((prev) => ({ ...prev, [i]: true }))}
                  className="mt-4 inline-block text-left text-[12px] font-medium uppercase leading-[1.2] tracking-[0.1em] text-ivory/90 underline underline-offset-4 transition-colors hover:text-ivory sm:text-[13px] sm:text-charcoal sm:hover:text-inknavy"
                >
                  Read more
                </button>
              ) : (
                slide.body && (
                  <>
                    <p className="mt-5 max-w-md text-[14px] leading-[1.6] text-ivory/90 sm:text-[15px] sm:text-charcoal">
                      {slide.body}
                    </p>
                    {slide.showReadMore && (
                      <button
                        type="button"
                        onClick={() => setExpanded((prev) => ({ ...prev, [i]: false }))}
                        className="mt-3 inline-block text-left text-[12px] font-medium uppercase leading-[1.2] tracking-[0.1em] text-ivory/90 underline underline-offset-4 transition-colors hover:text-ivory sm:text-[13px] sm:text-charcoal sm:hover:text-inknavy"
                      >
                        Read less
                      </button>
                    )}
                  </>
                )
              )}
              <Link
                href={slide.ctaHref}
                className="mt-8 inline-block bg-ink px-8 py-3.5 text-[11px] font-medium uppercase leading-[1.2] tracking-[0.08em] text-ivory transition-opacity hover:opacity-90 sm:text-[12px]"
              >
                {slide.ctaLabel}
              </Link>
              {slide.secondaryLabel && slide.secondaryHref && (
                <p className="mt-4 text-[13px] leading-[1.5] text-ivory/80 sm:text-charcoal/80">
                  {slide.secondaryText}{' '}
                  <Link
                    href={slide.secondaryHref}
                    className="font-medium text-ivory underline decoration-antiquegold underline-offset-4 hover:text-antiquegold sm:text-inknavy"
                  >
                    {slide.secondaryLabel}
                  </Link>
                </p>
              )}
            </div>
          ))}
        </div>

        {/* Dots — only meaningful with more than one slide. */}
        {SLIDES.length > 1 && (
          <div className="mt-8 flex gap-2">
            {SLIDES.map((_, i) => (
              <button
                key={i}
                onClick={() => setIndex(i)}
                aria-label={`Go to slide ${i + 1}`}
                className={`h-1.5 rounded-full transition-all ${
                  i === index ? 'w-6 bg-antiquegold' : 'w-1.5 bg-ivory/40 sm:bg-inknavy/25'
                }`}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

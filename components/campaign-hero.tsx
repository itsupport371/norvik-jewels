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
    // [12 Dec 2026] Client (via Kabir Vora, relayed by client as "Top
    // Banner") sent a new photo for this slide — navy blazer, sapphire +
    // pearl flower-motif set (earring, necklace pendant, bracelet), sitting
    // in a chair. Again only one crop was supplied (no separate portrait
    // version), so the same file is reused for both desktop and mobile —
    // only the object-position differs per breakpoint. She sits in the
    // right half of this 16:9 frame (face around x 73-85%, y 5-35%;
    // necklace pendant x 68-75%, y 55-70%); open background on the left
    // for the text block on desktop. Positions verified by rendering both
    // crops against the real hero container (h-[92vh] min-h-[640px], not a
    // generic aspect box — see the slide-2 history below for why that
    // distinction matters) before committing: full face/eye/lips kept in
    // frame at every width, per the client's standing "pura face dikhe"
    // preference from the slide-2 saga.
    desktopPosition: 'object-[75%_20%]',
    mobileImage: '/images/campaign-navy-mobile.jpg',
    // Same photo, biased further right so the full face/earring/necklace
    // stay in frame once the open background on the sides is cropped away
    // on a phone-width screen; also brings the bracelet into frame at the
    // bottom-right.
    mobilePosition: 'object-[78%_20%]',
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
    // [11 Dec 2026, client] "blue girl wala banner mein photo thoda left
    // side align karo... taaki mobile and desktop mein proper dikhe" — on a
    // phone, this is a much narrower vertical slice of the same photo than
    // desktop sees (same reason slide 1's mobile crop needed the same
    // treatment back on 10 Dec), so `mobilePosition`'s old 80% put almost
    // nothing but her face/shoulder in frame — zero open background left
    // for the text to sit on. First tried 62%, checked only in an offline
    // render — but on the LIVE site at 390/360/414px wide (this hero is
    // h-[92vh] min-h-[640px], not the shorter height the offline test
    // assumed) that undershot badly: it showed mostly blank white
    // background with just a sliver of hair/ear at the very edge, client's
    // "cut off" screenshot.
    // [11 Dec 2026, follow-up] Moved to 78% next — but at that x the raised
    // hand/ring sits right on top of the "Born between" heading text itself
    // (visible in the client's next screenshot, same "cut ho rahi hein"
    // complaint — this time the TEXT reading as interrupted by the hand,
    // not the photo missing). Re-tested live across x=66–78%: the hand
    // clears the heading/CTA button cleanly only at 66% and below, while
    // 66% still keeps the earring, ear and a good slice of the face in
    // frame with open space on the left — confirmed clean at 360/390/414px.
    // [11 Dec 2026, follow-up 2] Client's next screenshot of 66% still
    // showed it as "cut" — but that screenshot had Chrome DevTools docked
    // open on the right, eating ~120px of the actual page width, so the
    // real content area she was looking at wasn't a genuine phone width/
    // aspect at all (not reproducible on an actual phone or in a proper
    // device-emulation view). Re-checked on true phone widths
    // (360/390/414px, no devtools involved): 66% under-showed the face
    // compared to 72%, which brings the eye/nose/lips fully into frame
    // while the hand/ring still stays clear of the heading and the "Enter
    // our world" button at all three widths — settled on 72% as the
    // better balance.
    // [11 Dec 2026, follow-up 3] Client sent a genuine phone screenshot
    // (Android Chrome, status bar visible) of 72% and called it "ganda"
    // (messy/ugly) — at that x the crop is an extreme close-up of just the
    // eye/ear with her hand right up against the "Born between" text, which
    // reads as cramped rather than elegant. Tried shrinking the hero's
    // height instead of shifting x (reasoning: a shorter box reveals a
    // wider slice of the photo) — tested in an offline render against the
    // real image file, but that made it WORSE: a wider slice at the same x
    // pulls in more of her hand/arm on the right, not more breathing room.
    // Pulled back to 64% thinking a partial 3/4 angle (plus open space)
    // would read as less cramped.
    // [11 Dec 2026, follow-up 4] Client pushed back immediately and in
    // plain words: "pura face dikhe" — she wants the FULL face shown, full
    // stop, not a partial angle; 64% read to her as "aur cut" (even more
    // cut than before) precisely because it deliberately showed less face
    // than 72% did. So the "ganda" complaint on 72% was never about how
    // much face was visible — that part was right — it was specifically
    // about the hand sitting close to the text. Back to 72%, which is the
    // confirmed-good value for showing the full face (eye/nose/lips) at
    // 360/390/414px with the hand still clear of the heading and the
    // "Enter our world" button. Not going lower than this again — any x
    // below ~70% starts cropping the face itself, which is now confirmed
    // to be the one thing she doesn't want. Desktop already had plenty of
    // open space at 76% (checked at 800/1024/1440px wide — no change
    // needed there), so only `mobilePosition` moved.
    // [12 Dec 2026] Client (via Kabir Vora, "Top Banner") sent a new photo
    // for this slide too — black dress, diamond flower-motif set (earring,
    // necklace pendant, bracelet), both hands raised near her face (one
    // with a ring). Replaces the navy-turtleneck photo the long "blue girl"
    // mobile-position saga above was about; none of those tuned values
    // carry over since it's a different photo with a different
    // composition. Same single-crop-for-both-breakpoints pattern as slide
    // 1 above (only one crop supplied). Face/jewellery sits in the right
    // ~30% of this 16:9 frame (face x 80-100%, y 15-50%; raised hand/ring x
    // 45-60%, y 15-60%) — on a narrow phone crop there isn't room for both
    // the face and the raised hand in frame at once, so per the client's
    // explicit "pura face dikhe" preference from the slide-2 history above,
    // full face wins and the hand is cropped rather than the reverse.
    // Positions verified by rendering against the real hero container
    // (h-[92vh] min-h-[640px]) before committing.
    desktopImage: '/images/campaign-gold-desktop.jpg',
    desktopPosition: 'object-[70%_30%]',
    mobileImage: '/images/campaign-gold-mobile.jpg',
    mobilePosition: 'object-[80%_25%]',
    // [15 Dec 2026, client] "ek pe norvik jewels hein mujhe dono carousel
    // pe chahiye" — this slide originally matched a reference image with no
    // eyebrow line at all (see the 30 Oct 2026 note above); client now
    // wants the "NORVIK JEWELS" eyebrow on both slides, not just slide 1.
    eyebrow: 'NORVIK JEWELS',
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
          view kuch bhi text and dikh raha") — tried making mobile text ivory
          (light) instead of dark, reasoning that `mobilePosition`'s narrow
          vertical slice sits mostly over dark hair/dress. header-chrome.tsx
          was changed too: it no longer floats transparent over this hero at
          all (see that file's own comment) — its background wasn't
          reliably over open space either.
          [11 Dec 2026] Client: "mobile mein still text nahi dikh raha white
          hein isiliye usko dark blue kar de" — on her actual phone the
          ivory text wasn't working either (the mobile crop isn't uniformly
          dark the way the 9 Dec test render assumed — it varies by exact
          device width/aspect, landing on lighter skin tones in places too).
          Rather than keep guessing a single colour that depends on exactly
          which bit of a photo sits behind it, every piece of text below is
          back to one dark colour (inknavy/charcoal, matching the desktop
          look) at every breakpoint, PLUS a soft light `text-shadow` halo
          that's only active below `sm:` (removed entirely at `sm:` and up,
          where it's not needed) — it's invisible on the open white
          background but gives the dark text enough of a light "glow" to
          stay readable wherever the mobile crop happens to be darker
          (hair/dress), without requiring the text colour itself to track
          which part of the photo it's sitting over. Still never touches the
          photo itself, per the client's original instruction — purely a
          text treatment. The CTA button is untouched by any of this — it's
          always had its own solid dark fill, so it was never affected by
          what's behind it.
          [17 Dec 2026] Client: "text jo hein banner home page mein usko
          white karde but only in mobile version desktop version
          unchanged" — explicit this time, so mobile goes back to white
          (ivory) text, but ONLY below `sm:` — every class below now has an
          `sm:` override restoring the exact dark colour it already had, so
          desktop is byte-for-byte unaffected. The light halo from 11 Dec
          (meant to help DARK text read against a sometimes-dark mobile
          crop) would do nothing for white text — worse, it'd wash out
          further over the photo's lighter areas — so it's flipped to a
          soft DARK halo instead, same reasoning as before just mirrored:
          keeps the white text legible wherever the mobile crop happens to
          be light (skin tone, open background) without needing to track
          which exact bit of the photo sits underneath. Left the small gold
          "NORVIK JEWELS" eyebrow line as-is (antiquegold, unchanged on
          mobile too) — it's a brand accent colour, not body copy, and
          already reads fine with its own halo; flag to the client if they
          want that one white too. */}

      {/* Scroll cue — nudges visitors down past this hero to the shop grid below.
          [17 Dec 2026, client] "usko white kar de" — this was `hidden` below
          `sm:` (desktop/tablet only); client noticed it missing on her phone
          and asked for it. Now shown at every breakpoint, in white (ivory)
          on mobile with the same dark halo treatment as the rest of this
          hero's mobile text (so it reads over any part of the photo), and
          unchanged (dark, no halo) at `sm:` and up — same mobile-only
          pattern as the heading/body text above. */}
      <button
        type="button"
        onClick={() => {
          document.getElementById('shop-collection')?.scrollIntoView({ behavior: 'smooth' });
        }}
        aria-label="Scroll to shop collection"
        className="absolute bottom-8 right-6 flex flex-col items-center gap-2 text-ivory/90 [text-shadow:0_1px_10px_rgba(0,0,0,0.55)] transition-colors hover:text-ivory sm:right-16 sm:text-inknavy/70 sm:hover:text-inknavy sm:[text-shadow:none] lg:right-24"
      >
        <span className="text-[12px] font-medium uppercase leading-[1.2] tracking-[0.14em]">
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
                <p className="mb-4 text-[14px] font-semibold uppercase leading-[1.2] tracking-[0.14em] text-antiquegold [text-shadow:0_1px_10px_rgba(255,255,255,0.85)] sm:text-[15px] sm:[text-shadow:none]">
                  {slide.eyebrow}
                </p>
              )}
              <h1 className="font-display w-full max-w-2xl break-words text-[48px] font-medium leading-[0.98] tracking-[-0.02em] text-ivory [text-shadow:0_2px_14px_rgba(0,0,0,0.55)] sm:text-[clamp(68px,5vw,76px)] sm:leading-[0.95] sm:text-inknavy sm:[text-shadow:none]">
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
                  className="mt-4 inline-block text-left text-[14px] font-medium uppercase leading-[1.2] tracking-[0.1em] text-ivory [text-shadow:0_1px_10px_rgba(0,0,0,0.55)] underline underline-offset-4 transition-colors hover:text-ivory/80 sm:text-charcoal sm:text-[15px] sm:hover:text-inknavy sm:[text-shadow:none]"
                >
                  Read more
                </button>
              ) : (
                slide.body && (
                  <>
                    <p className="mt-5 max-w-md text-[16px] leading-[1.6] text-ivory [text-shadow:0_1px_10px_rgba(0,0,0,0.55)] sm:text-charcoal sm:text-[17px] sm:[text-shadow:none]">
                      {slide.body}
                    </p>
                    {slide.showReadMore && (
                      <button
                        type="button"
                        onClick={() => setExpanded((prev) => ({ ...prev, [i]: false }))}
                        className="mt-3 inline-block text-left text-[14px] font-medium uppercase leading-[1.2] tracking-[0.1em] text-ivory [text-shadow:0_1px_10px_rgba(0,0,0,0.55)] underline underline-offset-4 transition-colors hover:text-ivory/80 sm:text-charcoal sm:text-[15px] sm:hover:text-inknavy sm:[text-shadow:none]"
                      >
                        Read less
                      </button>
                    )}
                  </>
                )
              )}
              <Link
                href={slide.ctaHref}
                className="mt-8 inline-block bg-ink px-8 py-3.5 text-[13px] font-medium uppercase leading-[1.2] tracking-[0.08em] text-ivory transition-opacity hover:opacity-90 sm:text-[14px]"
              >
                {slide.ctaLabel}
              </Link>
              {slide.secondaryLabel && slide.secondaryHref && (
                // [18 Dec 2026, client] "badi screen mein ye bespoke wala
                // aise ho raha hein ye nahi hona chahiye" — on common desktop
                // sizes (confirmed by rendering the real hero markup/photo
                // offline at 1280x720 through 1920x1080 — i.e. ordinary
                // laptop/monitor widths, NOT unusually large screens) this
                // line previously stretched the full `max-w-2xl` (672px)
                // column width, which reaches far enough right to run under
                // the model's jacket sleeve/shoulder at those common
                // viewport heights. Only exceptionally wide/ultrawide
                // viewports (2560px+) had enough clearance for the full-width
                // line, so the bug was invisible there. Capping this one
                // line's own width (not the whole column, which still needs
                // its 672px for the heading) makes it wrap onto two shorter
                // lines instead, keeping both comfortably in the open
                // background to the left at every desktop size re-tested
                // (1280x720 up through 2560x1200) — mobile untouched since no
                // max-width is applied below `sm:`.
                <p className="mt-4 text-[15px] leading-[1.5] text-ivory/90 [text-shadow:0_1px_10px_rgba(0,0,0,0.55)] sm:max-w-xs sm:text-charcoal/80 sm:[text-shadow:none]">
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
                className={`h-1.5 rounded-full shadow-[0_0_6px_rgba(255,255,255,0.6)] transition-all sm:shadow-none ${
                  i === index ? 'w-6 bg-antiquegold' : 'w-1.5 bg-inknavy/30'
                }`}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

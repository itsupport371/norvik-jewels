import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      // [14 Dec 2026, client] "sir keh rahe hein website mein texts size
      // choti hein to sab jagah text size proper bada kar de" — site-wide
      // text was reading too small. Most of the site uses literal Tailwind
      // arbitrary pixel sizes (text-[13px], text-[26px], etc.), which were
      // bumped directly in each file (roughly +2px for 9-20px labels/body
      // copy, +3px for 22-38px subheadings, +4px for 40px+ display
      // headings). This fontSize override covers the remaining spots that
      // use Tailwind's named sizes instead (text-sm, text-base, text-lg...
      // mostly form labels/inputs in auth-form.tsx, checkout-content.tsx,
      // bespoke-form.tsx, contact-form.tsx) — same roughly-+2px bump,
      // line-heights scaled to match, so those stay consistent with
      // everything else that was resized by hand.
      fontSize: {
        xs: ['14px', '20px'],
        sm: ['16px', '22px'],
        base: ['18px', '26px'],
        lg: ['20px', '28px'],
        xl: ['22px', '30px'],
        '2xl': ['26px', '34px'],
        '3xl': ['32px', '38px'],
      },
      colors: {
        ivory: '#FFFFFF',
        paper: '#FFFFFF',
        ink: '#0B1626',
        charcoal: '#1B2A3D',
        muted: '#6B7280',
        line: '#E2DFD6',
        linestrong: '#C9C4B4',
        gold: '#B8935A',

        // ---- NORVIK JEWELS locked palette (Developer UI Handoff, Aug 2026) ----
        // Commerce sections stay light (scandi/softwhite), brand-story sections
        // stay dark (midnight/deepmidnight). Gold stays a restrained accent.
        midnight: '#091528', // Primary dark — hero, essence, storytelling, dark strips
        deepmidnight: '#050812', // Deepest dark — footer, overlays
        scandi: '#FFFFFF', // Primary light — header, category, product grids, PDP
        softwhite: '#FCFBF9', // Product surface — image tiles, cards, forms
        antiquegold: '#B48851', // Primary accent — labels, thin lines, arrows, small CTAs
        champagnegold: '#CFA772', // Highlight accent — premium highlights / selected icons
        warmstone: '#E0D8CF', // Divider/border — 1px rules
        inknavy: '#161D2D', // Dark text — headlines, nav, product info on ivory
      },
      fontFamily: {
        display: ['var(--font-display)', 'serif'],
        sans: ['var(--font-sans)', 'sans-serif'],
      },
      letterSpacing: {
        wide2: '0.04em',
        wide3: '0.08em',
      },
    },
  },
  plugins: [],
};

export default config;

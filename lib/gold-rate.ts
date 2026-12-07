import { createClient } from '@/lib/supabase/server';
import { TEST_GOLD_RATE_24K_PER_10G } from '@/lib/pricing';

// Live gold rate (6 Dec 2026). Client confirmed both the API and the
// formula to use:
//   API: gold-api.com, endpoint GET /price/XAU/INR (free tier, no key
//        needed for this endpoint — see the gold-api-review.pdf sent
//        earlier this session for the full write-up).
//   Formula (client's handwritten note): Rate = (XAU/USD x USD/INR) /
//        31.1034768 x 10. gold-api.com's own `price` field for XAU/INR is
//        already XAU/USD x USD/INR (it does that conversion internally and
//        just also reports the USD/INR factor it used as `exchangeRate`),
//        so the cron job below only has to do the remaining /31.1034768*10
//        step — see app/api/cron/update-gold-rate/route.ts.
//
// A Vercel Cron job hits that route every 6 hours, fetches the live price,
// computes the 24K-per-10g rate with this exact formula, and writes it into
// the `app_settings` table (supabase/migrations/0010_gold_rate_settings.sql)
// — NOT into this file and NOT into a hardcoded constant, so every page
// that prices a product always reads whatever the most recent successful
// fetch produced. An admin can also override it by hand from
// /admin/settings (components/admin-gold-rate-panel.tsx).
//
// This function is what every page reads instead of the old hardcoded
// TEST_GOLD_RATE_24K_PER_10G constant. If the table read fails for ANY
// reason (network hiccup, row missing, bad data), it falls back to that
// same constant so a pricing page can never throw or show a broken price —
// it just quietly keeps using the last value it trusts. Same "never break,
// just fall back" philosophy as every other live-data read in this project
// (see lib/products-server.ts).
export async function getLiveGoldRate24kPer10g(): Promise<number> {
  try {
    const supabase = createClient();
    const { data, error } = await supabase
      .from('app_settings')
      .select('gold_rate_24k_per_10g')
      .eq('id', 1)
      .maybeSingle();

    const rate = data?.gold_rate_24k_per_10g;
    if (error || typeof rate !== 'number' || !Number.isFinite(rate) || rate <= 0) {
      if (error) {
        console.error('getLiveGoldRate24kPer10g: DB read failed, using fallback rate', error);
      }
      return TEST_GOLD_RATE_24K_PER_10G;
    }

    return rate;
  } catch (err) {
    console.error('getLiveGoldRate24kPer10g: unexpected error, using fallback rate', err);
    return TEST_GOLD_RATE_24K_PER_10G;
  }
}

// 1 troy ounce in grams — client's own formula uses this exact figure.
const TROY_OZ_TO_GRAM = 31.1034768;

// Shared by both routes that can trigger a live refresh:
//   - app/api/cron/update-gold-rate/route.ts (scheduled, every few hours)
//   - app/api/admin/refresh-gold-rate/route.ts (admin's own "Refresh Now"
//     button on /admin/settings)
// Fetches gold-api.com's XAU/INR price and applies the client's formula:
//   Rate = (XAU/USD x USD/INR) / 31.1034768 x 10
// gold-api.com's `price` field for /price/XAU/INR is already XAU/USD x
// USD/INR (it does that multiplication server-side and separately reports
// the USD/INR factor it used as `exchangeRate`), so this only needs the
// remaining /31.1034768*10 step. Returns null on ANY failure — bad status,
// unexpected shape, network error — never throws, so a caller can just
// treat null as "skip this run, keep the old value."
export async function fetchSpotRateFromApi(): Promise<number | null> {
  try {
    const res = await fetch('https://api.gold-api.com/price/XAU/INR', { cache: 'no-store' });
    if (!res.ok) {
      console.error(`fetchSpotRateFromApi: gold-api.com returned ${res.status}`);
      return null;
    }
    const data = await res.json();
    const pricePerTroyOzInr = Number(data?.price);
    if (!Number.isFinite(pricePerTroyOzInr) || pricePerTroyOzInr <= 0) {
      console.error('fetchSpotRateFromApi: unexpected response shape', data);
      return null;
    }
    const rate24kPer10g = (pricePerTroyOzInr / TROY_OZ_TO_GRAM) * 10;
    return Math.round(rate24kPer10g * 100) / 100;
  } catch (err) {
    console.error('fetchSpotRateFromApi: fetch failed', err);
    return null;
  }
}

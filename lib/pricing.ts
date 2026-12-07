/**
 * Norvik Jewels pricing engine.
 *
 * Formula (from client, Aug 2026; Making Charges switched from a % to a flat
 * per-gram rate on 30 Nov 2026 — see below):
 *   RSP = (Gold Rate x Gold Weight) + Making Charges + Diamond Charges + GST
 *   Gold Rate = (MCX 24K Rate / 24) x Desired Karat
 *   Making Charges = Rate/gram x Gold Weight
 *   Diamond Charges = (Base rate/carat x Carat Required) + Color/Clarity/Cut variable charges
 *   GST = 3% always added on top of subtotal; catalog prices are shown GST-exclusive.
 *
 * IMPORTANT — currently using a fixed test gold rate (see TEST_GOLD_RATE_24K
 * below), not a live MCX feed. Swap in a live rate once:
 *   1. Real product data replaces the mock catalogue, and
 *   2. An MCX rate API provider is chosen (Metals.Dev / Metals-API / other).
 *
 * OPEN QUESTIONS for the client before this goes live:
 *   - Is the MCX rate quoted per gram or per 10 grams? (affects the /24 step)
 *   - Exact Color / Clarity / Cut variable charge percentages
 */

export type PricingInput = {
  goldRate24kPer10g: number; // MCX 24K rate, quoted per 10 grams (standard MCX convention)
  desiredKarat: 9 | 14 | 18;
  goldWeightGrams: number;
  makingChargePerGram: number; // ₹/gram of gold weight — client (30 Nov 2026): "making charges karne hein 1500/gm", flat across all categories, replacing the old 12%-of-gold-value placeholder
  diamondCaratRequired: number; // total carat weight, e.g. 0.385
  diamondBaseRatePerCarat: number; // e.g. 100000 for ₹1L/carat
  colorChargePercent: number; // additive % on diamond base value
  clarityChargePercent: number;
  cutChargePercent: number;
  gstPercent: number; // e.g. 3
};

export type PricingResult = {
  effectiveGoldRate: number;
  goldValue: number;
  makingCharge: number;
  diamondBaseValue: number;
  diamondVariableCharge: number;
  diamondCharge: number;
  subtotalExGst: number;
  gstAmount: number;
  finalPrice: number;
};

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

export function calculatePrice(input: PricingInput): PricingResult {
  // MCX rate is per 10 grams — convert to per-gram, then apply karat purity.
  // ⚠️ UNCONFIRMED with client — verify before going live. If the rate turns
  // out to be quoted per gram instead, remove the "/ 10" below.
  const goldRatePerGram24k = input.goldRate24kPer10g / 10;
  const effectiveGoldRate = (goldRatePerGram24k / 24) * input.desiredKarat;
  const goldValue = effectiveGoldRate * input.goldWeightGrams;

  // Making Charges = Rate/gram x Gold Weight (flat ₹1500/gm, client, 30 Nov 2026 —
  // was a 12%-of-gold-value placeholder before this)
  const makingCharge = input.makingChargePerGram * input.goldWeightGrams;

  // Diamond Charges = base carat value + Color/Clarity/Cut variable charges
  const diamondBaseValue = input.diamondBaseRatePerCarat * input.diamondCaratRequired;
  const variablePercent =
    input.colorChargePercent + input.clarityChargePercent + input.cutChargePercent;
  const diamondVariableCharge = (variablePercent / 100) * diamondBaseValue;
  const diamondCharge = diamondBaseValue + diamondVariableCharge;

  const subtotalExGst = goldValue + makingCharge + diamondCharge;
  const gstAmount = (input.gstPercent / 100) * subtotalExGst;
  const finalPrice = subtotalExGst + gstAmount;

  return {
    effectiveGoldRate: round2(effectiveGoldRate),
    goldValue: round2(goldValue),
    makingCharge: round2(makingCharge),
    diamondBaseValue: round2(diamondBaseValue),
    diamondVariableCharge: round2(diamondVariableCharge),
    diamondCharge: round2(diamondCharge),
    subtotalExGst: round2(subtotalExGst),
    gstAmount: round2(gstAmount),
    finalPrice: round2(finalPrice),
  };
}

// 24K gold rate — client-supplied (6 Nov 2026): ₹1,41,776 per 10g.
// [6 Dec 2026] This is now the FALLBACK ONLY, not the primary source — a
// live rate (gold-api.com, refreshed every few hours) is read instead via
// lib/gold-rate.ts's getLiveGoldRate24kPer10g(), everywhere this used to be
// imported directly. This constant stays here and keeps its old 6 Nov value
// so that function (and anything that still calls getDisplayPrice()/
// computeBasePrice() without passing a rate) never breaks even if the live
// feed or the database is unreachable — see lib/gold-rate.ts for the full
// story and supabase/migrations/0010_gold_rate_settings.sql for where the
// live value actually lives.
export const TEST_GOLD_RATE_24K_PER_10G = 141776;

// Making charge — client-supplied (30 Nov 2026): flat ₹1,500 per gram of
// gold weight, same across every category. Replaces the earlier 12%-of-
// gold-value placeholder that was hardcoded separately in both
// components/product-configurator.tsx and lib/mock-products.ts — both now
// import this single constant instead, so there's only one place to change
// it next time.
export const MAKING_CHARGE_PER_GRAM = 1500;
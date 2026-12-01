'use client';

import { useState } from 'react';
import type { Product } from '@/lib/mock-products';
import { useLocale } from '@/lib/locale-context';

// Redesigned 1 Dec 2026 — client sent 3 reference screenshots of a
// competitor's PDP "Jewellery Details" block (a "Product Details" /
// "Price Breakup" tab switcher, with Product Details broken into
// collapsible Metal/Diamond/General/Description sections, Diamond Color
// and Diamond Clarity shown as two separate fields, and Price Breakup as a
// Rate/Weight/Value table down to a Grand Total) and said "product details
// mein ye nahi ye chahiye" — replace the old single "Product Details" card
// (8 Oct 2026, CaratLane-style — SKU + summary line + Gold/Diamond boxes,
// see git history) with this tabbed/accordion structure instead.
//
// What this does NOT reproduce, same "don't invent data we don't have"
// rule the old card already followed for "Manufactured by"/BIS badges/
// Dimensions:
//  - No separate "Discount" column in Price Breakup — there's no discount
//    concept anywhere in the pricing engine (lib/pricing.ts) or cart, so a
//    column of permanent dashes would just be decoration. Reference's own
//    Stone/Making/Sub Total/GST rows show "-" in that column anyway; only
//    its Gold row ever has a real value there, and this catalogue has no
//    discount data to put in it either.
//  - No "Diamond Setting" / "Diamond Shape" fields — the admin import
//    pipeline never captures these per-product (product.diamond, the one
//    field that could hold a shape, is null for every imported product —
//    see product-configurator.tsx's own comment on this), so there's
//    nothing real to show. Diamond Color/Clarity ARE shown separately
//    (unlike the old combined "Colour · Clarity" tag) because the pricing
//    logic already tracks them as distinct values for every diamond
//    product — see diamondColorLabel/diamondClarityLabel below.
function ChevronIcon({ open }: { open: boolean }) {
  return (
    <svg
      width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"
      className={`shrink-0 transition-transform ${open ? 'rotate-180' : ''}`}
    >
      <path d="M6 9l6 6 6-6" />
    </svg>
  );
}

function SectionIcon({ kind }: { kind: 'metal' | 'diamond' | 'general' | 'description' }) {
  const common = { width: 15, height: 15, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8 } as const;
  if (kind === 'metal') {
    return (
      <svg {...common}><circle cx="12" cy="12" r="8" /><path d="M12 7v5l3 3" /></svg>
    );
  }
  if (kind === 'diamond') {
    return (
      <svg {...common}><path d="M6 9l6-5 6 5-6 11-6-11z" /><path d="M6 9h12M9.5 9l2.5 11M14.5 9L12 20" /></svg>
    );
  }
  if (kind === 'general') {
    return (
      <svg {...common}><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 10h18" /></svg>
    );
  }
  return (
    <svg {...common}><path d="M5 4h10l4 4v12H5z" /><path d="M8 12h8M8 16h8M8 8h4" /></svg>
  );
}

function AccordionSection({
  icon,
  title,
  defaultOpen = false,
  children,
}: {
  icon: 'metal' | 'diamond' | 'general' | 'description';
  title: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border border-line">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left"
      >
        <span className="flex items-center gap-2 text-[11px] font-semibold uppercase leading-[1.2] tracking-[0.1em] text-antiquegold">
          <SectionIcon kind={icon} />
          {title}
        </span>
        <ChevronIcon open={open} />
      </button>
      {open && <div className="border-t border-line px-4 py-3.5">{children}</div>}
    </div>
  );
}

function SpecRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-2 py-1 text-[13px] leading-[1.4]">
      <dt className="text-charcoal">{label}</dt>
      <dd className="font-medium text-ink">{value}</dd>
    </div>
  );
}

function PriceRow({
  label,
  rate,
  weight,
  value,
  strong,
}: {
  label: string;
  rate: string;
  weight: string;
  value: string;
  strong?: boolean;
}) {
  return (
    <tr className={strong ? 'border-t border-line' : 'border-t border-line/60'}>
      <td className={`py-2.5 pr-2 text-[13px] ${strong ? 'font-semibold text-ink' : 'text-ink'}`}>{label}</td>
      <td className="py-2.5 px-2 text-right text-[12.5px] text-charcoal">{rate}</td>
      <td className="py-2.5 px-2 text-right text-[12.5px] text-charcoal">{weight}</td>
      <td className={`py-2.5 pl-2 text-right text-[13px] ${strong ? 'font-semibold text-ink' : 'text-ink'}`}>{value}</td>
    </tr>
  );
}

export default function ProductSpecifications({
  product,
  colorKey,
  karat,
  goldWeightGrams,
  metalLabel,
  diamondColorLabel,
  diamondClarityLabel,
  goldRatePerGram,
  goldValue,
  diamondCharge,
  makingCharge,
  gstAmount,
  grandTotal,
}: {
  product: Product;
  colorKey?: string;
  karat: number;
  goldWeightGrams: number;
  metalLabel: string;
  // Separate Color/Clarity for the Diamond Details accordion — see
  // product-configurator.tsx for how these are derived for Rings/Earrings
  // (the DIAMOND_QUALITY_TIERS tier) vs other categories (the plain
  // colorKey/clarityKey pickers). `colorKey` above is kept as-is (still
  // used for the combined tag passed through to cart/checkout elsewhere).
  diamondColorLabel?: string;
  diamondClarityLabel?: string;
  // Price Breakup tab — the exact same numbers already shown at the top of
  // the page and used for cart/checkout, just broken out line by line.
  goldRatePerGram: number;
  goldValue: number;
  diamondCharge: number;
  makingCharge: number;
  gstAmount: number;
  grandTotal: number;
}) {
  const [tab, setTab] = useState<'details' | 'price'>('details');
  const [copied, setCopied] = useState(false);
  const { formatPrice } = useLocale();
  // Deliberately NOT gated on `product.diamond` (the customizable Diamond
  // Details config) — a fixed pavé/cluster design (many small stones, no
  // swappable center stone) correctly has no `diamond` config at all, but
  // still has real diamondCaratTotal/diamondPieceCount data that belongs on
  // the spec sheet. Whether a product offers Diamond Quality customization
  // and whether it *has* diamonds worth listing here are separate facts.
  const hasDiamond = (product.diamondCaratTotal ?? 0) > 0;

  // "18 KT Yellow Gold" -> "Yellow Gold" (metalLabel always starts with the
  // karat number + "KT", stripped here since karat is shown separately).
  const metalColorLabel = metalLabel.replace(/^\d+\s*KT\s*/i, '').trim();

  function copySku() {
    if (!product.norvikSku) return;
    navigator.clipboard.writeText(product.norvikSku).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    });
  }

  const subtotalExGst = goldValue + diamondCharge + makingCharge;

  return (
    <div className="mt-10 border-t border-line pt-6">
      <p className="mb-4 text-[13px] leading-[1.5] text-charcoal">
        Set in {karat} KT {metalColorLabel} ({goldWeightGrams.toFixed(2)} g)
        {hasDiamond && (
          <>
            {' '}with diamonds ({product.diamondCaratTotal} ct{colorKey ? `, ${colorKey}` : ''})
          </>
        )}
      </p>

      <div className="inline-flex rounded-full border border-line bg-softwhite p-1">
        <button
          type="button"
          onClick={() => setTab('details')}
          className={`rounded-full px-4 py-1.5 text-[11px] font-medium uppercase tracking-[0.06em] transition-colors sm:px-5 sm:text-[12px] ${
            tab === 'details' ? 'bg-ink text-white' : 'text-charcoal'
          }`}
        >
          Product Details
        </button>
        <button
          type="button"
          onClick={() => setTab('price')}
          className={`rounded-full px-4 py-1.5 text-[11px] font-medium uppercase tracking-[0.06em] transition-colors sm:px-5 sm:text-[12px] ${
            tab === 'price' ? 'bg-ink text-white' : 'text-charcoal'
          }`}
        >
          Price Breakup
        </button>
      </div>

      {tab === 'details' && (
        <div className="mt-5 space-y-3">
          <AccordionSection icon="metal" title="Metal Details" defaultOpen>
            <dl>
              <SpecRow label="Purity" value={`${karat} KT`} />
              <SpecRow label="Colour" value={metalColorLabel} />
              <SpecRow label="Net weight" value={`${goldWeightGrams.toFixed(2)} g`} />
            </dl>
          </AccordionSection>

          {hasDiamond && (
            <AccordionSection icon="diamond" title="Diamond Details" defaultOpen>
              <dl>
                {diamondClarityLabel && <SpecRow label="Diamond Clarity" value={diamondClarityLabel} />}
                {diamondColorLabel && <SpecRow label="Diamond Colour" value={diamondColorLabel} />}
                {Boolean(product.diamondPieceCount) && (
                  <SpecRow label="No. of Diamonds" value={product.diamondPieceCount} />
                )}
                <SpecRow label="Total weight" value={`${product.diamondCaratTotal} ct`} />
              </dl>
            </AccordionSection>
          )}

          <AccordionSection icon="general" title="General Details">
            <dl>
              <SpecRow label="Category" value={product.category} />
              {product.norvikSku && (
                <div className="flex items-center justify-between gap-2 py-1 text-[13px] leading-[1.4]">
                  <dt className="text-charcoal">SKU</dt>
                  <dd>
                    <button
                      type="button"
                      onClick={copySku}
                      className="flex items-center gap-1.5 font-medium text-ink"
                      title="Copy SKU"
                    >
                      {product.norvikSku}
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <rect x="9" y="9" width="13" height="13" rx="2" />
                        <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                      </svg>
                      {copied && <span className="text-[11px] font-normal text-antiquegold">Copied</span>}
                    </button>
                  </dd>
                </div>
              )}
            </dl>
          </AccordionSection>

          {product.description && (
            <AccordionSection icon="description" title="Description">
              <p className="text-[13px] leading-[1.6] text-charcoal">{product.description}</p>
            </AccordionSection>
          )}

          <p className="pt-1 text-[12px] leading-[1.35] text-muted">
            *Weight may vary in the final product. Differential amount if any, will be charged extra.
          </p>
        </div>
      )}

      {tab === 'price' && (
        <div className="mt-5">
          <table className="w-full border-collapse">
            <thead>
              <tr className="border-b border-line">
                <th className="pb-2 text-left text-[10px] font-semibold uppercase tracking-[0.08em] text-antiquegold">Item</th>
                <th className="pb-2 px-2 text-right text-[10px] font-semibold uppercase tracking-[0.08em] text-antiquegold">Rate</th>
                <th className="pb-2 px-2 text-right text-[10px] font-semibold uppercase tracking-[0.08em] text-antiquegold">Weight</th>
                <th className="pb-2 pl-2 text-right text-[10px] font-semibold uppercase tracking-[0.08em] text-antiquegold">Value</th>
              </tr>
            </thead>
            <tbody>
              <PriceRow
                label={`${metalColorLabel} ${karat}KT`}
                rate={`${formatPrice(Math.round(goldRatePerGram))}/g`}
                weight={`${goldWeightGrams.toFixed(2)} g`}
                value={formatPrice(goldValue)}
              />
              {hasDiamond && (
                <PriceRow
                  label="Diamond"
                  rate="-"
                  weight={`${product.diamondCaratTotal} ct`}
                  value={formatPrice(diamondCharge)}
                />
              )}
              <PriceRow label="Making Charges" rate="-" weight="-" value={formatPrice(makingCharge)} />
              <PriceRow label="Sub Total" rate="-" weight="-" value={formatPrice(subtotalExGst)} />
              <PriceRow label="GST (3%)" rate="-" weight="-" value={formatPrice(gstAmount)} />
              <PriceRow label="Grand Total" rate="" weight="" value={formatPrice(grandTotal)} strong />
            </tbody>
          </table>
          <p className="pt-3 text-[12px] leading-[1.35] text-muted">
            *Weight may vary in the final product. Differential amount if any, will be charged extra.
          </p>
        </div>
      )}
    </div>
  );
}

'use client';

import { useState } from 'react';
import Image from 'next/image';
import { createClient } from '@/lib/supabase/client';
import { buildSizeOptions } from '../product-form';

// One-time cleanup tool (1 Dec 2026, client: "sab rings mein size select
// karne ka option aana chahiye kuch rings mein nahi aa raha hein") — same
// self-service pattern as fix-default-9kt and fix-rose-covers (RLS-only
// architecture, no service-role key, so every write here runs through the
// logged-in admin's own Supabase session).
//
// Root cause (see app/admin/products/import/page.tsx and product-form.tsx):
// a product's Category and its Sizes (One Size vs. the 5-25 ring run) were
// two completely independent fields on both the bulk-import form and the
// single-product edit form. Nothing stopped a Rings-category row from being
// saved with "One Size" — e.g. a batch whose Excel shape wasn't auto-
// detected as the dedicated rings format defaults to "Earrings + One Size",
// and if the category dropdown was then switched to Rings by hand without
// also flipping the Sizes radio, every ring in that batch kept
// size_options: [{ label: 'One Size', ... }], so `needsSize` (sizeOptions
// .length > 1 in product-configurator.tsx) was false and no size picker
// ever rendered for them. Both forms now force Rings to the ring run
// automatically (today's other fix), but that only prevents NEW bad rows —
// this page finds and fixes rings already saved with the wrong size list.
//
// A size run swap doesn't touch price, photos, metal options, or anything
// else about the product — purely the size_options column.

type ProductRow = {
  id: string;
  name: string;
  sku: string | null;
  norvik_sku: string | null;
  status: string;
  images: string[] | null;
  size_options: { label: string }[] | null;
};

type Fix = {
  product: ProductRow;
  beforeLabel: string;
  newSizeOptions: ReturnType<typeof buildSizeOptions>;
};

function computeFix(p: ProductRow): Fix | null {
  const options = p.size_options ?? [];
  // Already has the real ring run (21 sizes, 5 through 25) — leave alone.
  if (options.length > 1) return null;
  return {
    product: p,
    beforeLabel: options.length === 1 ? options[0].label : '(none)',
    newSizeOptions: buildSizeOptions('ring-run'),
  };
}

type RowStatus = 'pending' | 'applying' | 'done' | 'error';

export default function FixRingSizesPage() {
  const [scanning, setScanning] = useState(false);
  const [scanned, setScanned] = useState(false);
  const [fixes, setFixes] = useState<Fix[]>([]);
  const [statuses, setStatuses] = useState<Record<string, RowStatus>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [running, setRunning] = useState(false);
  const [scanError, setScanError] = useState<string | null>(null);

  async function handleScan() {
    setScanning(true);
    setScanError(null);
    setFixes([]);
    setStatuses({});
    setErrors({});
    try {
      const supabase = createClient();
      const { data, error } = await supabase
        .from('products')
        .select('id, name, sku, norvik_sku, status, images, size_options')
        .eq('category', 'Rings');
      if (error) throw new Error(error.message);

      const found: Fix[] = [];
      for (const row of (data ?? []) as ProductRow[]) {
        const fix = computeFix(row);
        if (fix) found.push(fix);
      }
      found.sort((a, b) => a.product.name.localeCompare(b.product.name));
      setFixes(found);
      setScanned(true);
    } catch (err) {
      setScanError(err instanceof Error ? err.message : 'Could not scan products.');
    } finally {
      setScanning(false);
    }
  }

  async function handleFixAll() {
    setRunning(true);
    const supabase = createClient();
    for (const fix of fixes) {
      setStatuses((prev) => ({ ...prev, [fix.product.id]: 'applying' }));
      try {
        const { error } = await supabase
          .from('products')
          .update({ size_options: fix.newSizeOptions })
          .eq('id', fix.product.id);
        if (error) throw new Error(error.message);
        setStatuses((prev) => ({ ...prev, [fix.product.id]: 'done' }));
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Update failed.';
        setErrors((prev) => ({ ...prev, [fix.product.id]: message }));
        setStatuses((prev) => ({ ...prev, [fix.product.id]: 'error' }));
      }
    }
    setRunning(false);
  }

  const pendingCount = fixes.filter((f) => statuses[f.product.id] !== 'done').length;
  const doneCount = fixes.filter((f) => statuses[f.product.id] === 'done').length;

  return (
    <main className="mx-auto max-w-5xl px-6 py-12">
      <h1 className="font-display text-2xl text-ink">Give every ring the full size picker</h1>
      <p className="mt-2 text-sm text-charcoal">
        One-time fix (1 Dec 2026) for rings that were saved with &ldquo;One Size&rdquo; instead of
        the proper size 5–25 run — the bug that made the size picker missing on some ring product
        pages. This only changes the size list; price, photos and everything else about the
        product stays exactly the same. Rings that already have the full run are left untouched.
      </p>

      <button
        onClick={handleScan}
        disabled={scanning || running}
        className="mt-6 bg-antiquegold px-6 py-2.5 text-[13px] font-medium uppercase tracking-[0.08em] text-softwhite disabled:opacity-50"
      >
        {scanning ? 'Scanning…' : 'Scan all rings'}
      </button>

      {scanError && (
        <p className="mt-4 border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-700">
          {scanError}
        </p>
      )}

      {scanned && fixes.length === 0 && !scanError && (
        <p className="mt-6 border border-green-300 bg-green-50 px-4 py-3 text-[13px] text-green-800">
          Scanned every ring — all of them already have the full size picker. Nothing to fix.
        </p>
      )}

      {fixes.length > 0 && (
        <div className="mt-8">
          <p className="text-[13px] text-charcoal">
            Found <strong>{fixes.length}</strong> ring{fixes.length === 1 ? '' : 's'} missing the
            size picker.
          </p>

          <div className="mt-4 max-h-[36rem] overflow-auto border border-line">
            <table className="w-full text-left text-[13px]">
              <thead className="sticky top-0 bg-softwhite text-[11px] uppercase tracking-[0.08em] text-muted">
                <tr>
                  <th className="px-3 py-2 font-medium">Product</th>
                  <th className="px-3 py-2 font-medium">Before</th>
                  <th className="px-3 py-2 font-medium">After</th>
                  <th className="px-3 py-2 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {fixes.map((f) => {
                  const status = statuses[f.product.id] ?? 'pending';
                  const photo = f.product.images?.[0];
                  return (
                    <tr key={f.product.id}>
                      <td className="flex items-center gap-2 px-3 py-1.5">
                        {photo ? (
                          <div className="relative h-10 w-10 flex-shrink-0 overflow-hidden">
                            <Image src={photo} alt="" fill className="object-cover" sizes="40px" />
                          </div>
                        ) : (
                          <div className="h-10 w-10 flex-shrink-0 bg-scandi" />
                        )}
                        <div>
                          {f.product.name}
                          <div className="font-mono text-[11px] text-muted">
                            {f.product.norvik_sku ?? f.product.sku} · {f.product.status}
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-1.5">{f.beforeLabel}</td>
                      <td className="px-3 py-1.5 font-medium text-ink">Sizes 5–25 ({f.newSizeOptions.length})</td>
                      <td className="px-3 py-1.5">
                        {status === 'pending' && <span className="text-charcoal">Ready</span>}
                        {status === 'applying' && <span className="text-antiquegold">Applying…</span>}
                        {status === 'done' && <span className="text-green-700">Fixed ✓</span>}
                        {status === 'error' && (
                          <span className="text-red-700">{errors[f.product.id] ?? 'Error'}</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <button
            onClick={handleFixAll}
            disabled={running || pendingCount === 0}
            className="mt-6 bg-antiquegold px-6 py-2.5 text-[13px] font-medium uppercase tracking-[0.08em] text-softwhite disabled:opacity-50"
          >
            {running
              ? `Fixing… (${doneCount}/${fixes.length} done)`
              : `Fix ${pendingCount} ring${pendingCount === 1 ? '' : 's'}`}
          </button>
        </div>
      )}
    </main>
  );
}

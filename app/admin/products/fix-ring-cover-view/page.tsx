'use client';

import { useMemo, useState } from 'react';
import Image from 'next/image';
import { createClient } from '@/lib/supabase/client';

// [17 Dec 2026, client] "jitne bhi rings ke products hein usme cover photo
// ye view mein chahiye kuch mein alag views mein hein sab mein ye view mein
// chahiye to kar de" — client sent a reference photo (a flat, front-on
// "horseshoe"-style ring shot) and wants EVERY Rings-category product's
// cover photo (the FIRST entry in its `images` array — see
// components/shop-content.tsx, which renders `product.images[0]` as the
// Shop-grid thumbnail) to use that same angle.
//
// Why this can't be a one-click automatic fix like fix-rose-covers: the
// photo-import tool (app/admin/products/photos/page.tsx) always makes
// `images[0]` whichever angle the MANUFACTURER happened to number "1" (or
// the lowest number) in that batch's Yellow-gold photo set — and different
// supplier batches/photographers shot a different POSE at that same angle
// number (one batch's "1" is a 3/4 angle, another's is this flat front-on
// shot, etc.). There are ~150+ ring products across many different
// supplier folders, each with its own numbering habits (see the long
// filename-convention history in photos/page.tsx) — there's no filename
// signal that reliably means "this specific pose" across all of them, so
// guessing here risks silently putting the WRONG photo in front of real
// customers. This is a review tool instead: scan, compare each ring's
// photos against the reference pinned at the top, and click the matching
// thumbnail to make it the cover — saves immediately, one product at a
// time, since each one is its own visual judgment call, not a bulk rule.
// Products already showing the right view need no click at all.
const REFERENCE_IMAGE = '/images/ring-cover-reference.jpg';

type ProductRow = {
  id: string;
  name: string;
  sku: string | null;
  norvik_sku: string | null;
  images: string[] | null;
  status: string;
};

type RowStatus = 'idle' | 'saving' | 'saved' | 'error';

export default function FixRingCoverViewPage() {
  const [scanning, setScanning] = useState(false);
  const [scanned, setScanned] = useState(false);
  const [scanError, setScanError] = useState<string | null>(null);
  const [products, setProducts] = useState<ProductRow[]>([]);
  const [statuses, setStatuses] = useState<Record<string, RowStatus>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [query, setQuery] = useState('');

  async function handleScan() {
    setScanning(true);
    setScanError(null);
    setProducts([]);
    setStatuses({});
    setErrors({});
    try {
      const supabase = createClient();
      // Draft AND published — a wrong cover should be fixed before a draft
      // goes live too, not just on products already visible to shoppers.
      const { data, error } = await supabase
        .from('products')
        .select('id, name, sku, norvik_sku, images, status')
        .eq('category', 'Rings');
      if (error) throw new Error(error.message);
      const rows = ((data ?? []) as ProductRow[])
        .filter((p) => (p.images?.length ?? 0) > 1) // nothing to reorder with 0-1 photos
        .sort((a, b) => a.name.localeCompare(b.name));
      setProducts(rows);
      setScanned(true);
    } catch (err) {
      setScanError(err instanceof Error ? err.message : 'Could not scan products.');
    } finally {
      setScanning(false);
    }
  }

  async function setCover(product: ProductRow, url: string) {
    const current = product.images ?? [];
    if (current[0] === url) return; // already the cover, nothing to do
    const reordered = [url, ...current.filter((u) => u !== url)];
    setStatuses((prev) => ({ ...prev, [product.id]: 'saving' }));
    try {
      const supabase = createClient();
      const { error } = await supabase
        .from('products')
        .update({ images: reordered })
        .eq('id', product.id);
      if (error) throw new Error(error.message);
      setProducts((prev) =>
        prev.map((p) => (p.id === product.id ? { ...p, images: reordered } : p))
      );
      setStatuses((prev) => ({ ...prev, [product.id]: 'saved' }));
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Update failed.';
      setErrors((prev) => ({ ...prev, [product.id]: message }));
      setStatuses((prev) => ({ ...prev, [product.id]: 'error' }));
    }
  }

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        (p.norvik_sku ?? '').toLowerCase().includes(q) ||
        (p.sku ?? '').toLowerCase().includes(q)
    );
  }, [products, query]);

  const savedCount = Object.values(statuses).filter((s) => s === 'saved').length;

  return (
    <main className="mx-auto max-w-6xl px-6 py-12">
      <h1 className="font-display text-2xl text-ink">Fix ring cover photo (match view)</h1>
      <p className="mt-2 max-w-3xl text-sm text-charcoal">
        Client wants every Rings product&apos;s cover photo (the first image, shown on the Shop
        grid) to use the same flat, front-on view shown below. Different supplier batches numbered
        their angles differently, so this can&apos;t be auto-detected by filename — scan below,
        compare each ring&apos;s photos against the reference, and click the matching thumbnail to
        make it the cover. Products already showing the right view need no click.
      </p>

      <div className="mt-6 flex items-start gap-4 border border-line bg-softwhite p-4">
        <div className="relative h-32 w-32 shrink-0 overflow-hidden border border-line bg-white">
          <Image
            src={REFERENCE_IMAGE}
            alt="Target cover view"
            fill
            className="object-contain"
            sizes="128px"
          />
        </div>
        <p className="text-[13px] text-charcoal">
          <strong>Target view</strong> — a flat, front-facing shot like this one. Match each
          ring&apos;s photo set against this exact pose, not just any photo of the ring.
        </p>
      </div>

      <button
        onClick={handleScan}
        disabled={scanning}
        className="mt-6 bg-antiquegold px-6 py-2.5 text-[13px] font-medium uppercase tracking-[0.08em] text-softwhite disabled:opacity-50"
      >
        {scanning ? 'Scanning…' : 'Scan all ring products'}
      </button>

      {scanError && (
        <p className="mt-4 border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-700">
          {scanError}
        </p>
      )}

      {scanned && products.length === 0 && !scanError && (
        <p className="mt-6 border border-green-300 bg-green-50 px-4 py-3 text-[13px] text-green-800">
          No Rings products with more than one photo found — nothing to review.
        </p>
      )}

      {products.length > 0 && (
        <div className="mt-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="text-[13px] text-charcoal">
              <strong>{products.length}</strong> ring product{products.length === 1 ? '' : 's'} to
              review
              {savedCount > 0 && (
                <> — {savedCount} cover{savedCount === 1 ? '' : 's'} changed so far</>
              )}
              .
            </p>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by name or SKU…"
              className="input w-64"
            />
          </div>

          <div className="mt-4 max-h-[70vh] divide-y divide-line overflow-auto border border-line">
            {filtered.map((p) => {
              const images = p.images ?? [];
              const status = statuses[p.id] ?? 'idle';
              return (
                <div key={p.id} className="p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-[14px] font-medium text-ink">
                      {p.name}{' '}
                      <span className="font-mono text-[11px] font-normal text-muted">
                        {p.norvik_sku ?? p.sku} {p.status === 'draft' && '(draft)'}
                      </span>
                    </p>
                    {status === 'saving' && (
                      <span className="text-[12px] text-antiquegold">Saving…</span>
                    )}
                    {status === 'saved' && (
                      <span className="text-[12px] text-green-700">Cover changed ✓</span>
                    )}
                    {status === 'error' && (
                      <span className="text-[12px] text-red-700">{errors[p.id] ?? 'Error'}</span>
                    )}
                  </div>
                  <div className="mt-3 flex flex-wrap gap-3">
                    {images.map((url, i) => (
                      <div key={url} className="flex flex-col items-center gap-1">
                        <div className="relative h-20 w-20 overflow-hidden border border-line bg-white">
                          <Image
                            src={url}
                            alt={`${p.name} photo ${i + 1}`}
                            fill
                            className="object-contain"
                            sizes="80px"
                          />
                        </div>
                        {i === 0 ? (
                          <span className="text-[10px] font-medium uppercase tracking-[0.06em] text-antiquegold">
                            Cover now
                          </span>
                        ) : (
                          <button
                            onClick={() => setCover(p, url)}
                            disabled={status === 'saving'}
                            className="text-[10px] font-medium uppercase tracking-[0.06em] text-charcoal underline underline-offset-2 hover:text-inknavy disabled:opacity-50"
                          >
                            Set as cover
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </main>
  );
}

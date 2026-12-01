'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import {
  slugify,
  buildMetalOptions,
  buildSizeOptions,
  computeBasePrice,
  CATEGORIES,
  type ProductFormValue,
} from '../product-form';

// This page reads manufacturer Excel workbooks in one of two shapes, and
// now reads EVERY sheet in the workbook (not just the first) — see the
// "Taka Tak Studs Vol.3" note below, whose file has a "Fancy" sheet and a
// separate "Round" sheet, both needing import as their own products.
//
// Format is auto-detected per sheet from the header row (row 1):
//
// 1. "rings-v1" — the original "Rings Vol.1" shape: one header row, then for
//    each SKU a block of rows where only the first row has the SKU /
//    Norvik SKU / gold weight / diamond total / name — the rows below it
//    (until the next non-empty SKU cell) are additional diamond size/count
//    breakdown lines for the SAME piece, across three diamond shapes
//    (Round, Marquise, Pear — count columns 2/4/6, fixed positions). This
//    sheet has no reliable header text for its gold-weight / diamond-total
//    / Norvik SKU / name columns, so those are read by fixed position
//    instead. Only used when the header has NO named gold/diamond-weight
//    column at all (see detectFormat) — every sheet seen since has one.
// 2. "header-driven-v1" — everything else. Same block-per-SKU idea, but
//    columns are located by HEADER TEXT (see findCol/findAllCols), not
//    fixed position, and there can be ONE OR MORE diamond-shape count
//    columns (all found and summed together) — this covers:
//      - "Sensual Appeal Vol.1" (Earrings, 22 Sep 2026): one diamond shape
//        (Round only), a "Gold Wt"-style header, and a Norvik SKU column
//        that isn't always present or in the same spot.
//      - "Taka Tak Studs Vol.3" (25 Sep 2026): the "Fancy" sheet has THREE
//        diamond-shape columns (Round/Marquise/Pear, like rings-v1) but
//        ALSO extra dimension/casting columns (Length, Width, Volume,
//        Casting Wt., % Reduction) inserted before Norvik SKU/Display
//        name — so rings-v1's fixed offsets (9/10/11/12) land on the wrong
//        columns entirely. Its "Round" sheet (an all-round-diamond variant
//        of the same 50 designs, SKU suffixed "-Rounds") has only ONE
//        diamond-shape column and NO Display name column at all — see
//        fillMissingNames, which borrows the matching Fancy-sheet row's
//        name (by stripping the "-Rounds" suffix) rather than leaving a
//        generic "<SKU> piece" placeholder for 50 rows at once.
//      - "Batch-13" (Pendants, 29 Sep 2026): FIVE diamond-shape columns
//        (Round/Oval/Marquise/Pear/Baguette), each labelled with its own
//        "(mm)" header followed by a plain "Count" header (not "Diamond
//        Count" like earlier sheets) — findAllCols now matches on bare
//        "count" so it still catches all five. Its own SKU-style code
//        (e.g. "EPS-01201") sits in a column with NO header text at all,
//        directly to the left of the "Product name" column — norvikCol
//        falls back to that unlabeled column when no header literally
//        says "norvik". Only 27 of its 100 rows have an actual Product
//        name filled in — the rest fall through to fillMissingNames as
//        usual. Also: on some of its rows the SKU and its diamond
//        breakdown are split so the unlabeled code / name only appears on
//        a row AFTER the row carrying the SKU itself, not on the SKU row
//        — so name/Norvik-SKU/gold/diamond-weight are now read by
//        scanning every row in the block and keeping the first value
//        found for each, instead of only the SKU row.
//      - "Batch-15" (Pendants/Necklaces, 30 Sep 2026): TEN diamond-shape
//        columns, all correctly caught by the bare-"count" match above. Two
//        new wrinkles:
//        (1) It has BOTH a "Casting Gold Wt(18kt)" column (the raw cast
//        blank, before polishing/finishing loses material) AND an
//        "Est.Final Gold Wt(18kt)" column (the piece's actual finished
//        weight) — and Casting comes FIRST in the sheet, so naive
//        first-match header text would grab the wrong (heavier) one and
//        overstate/mis-price every piece. goldCol now prefers a
//        "final"-labelled column when one exists, and otherwise excludes
//        any "casting"-labelled column from the general gold-wt match.
//        (2) Some designs are listed as several separate rows — one per
//        available SIZE ("DOC-PD-15045 Size 1" .. "Size 4" — e.g. a bigger
//        pendant takes more gold) — all sharing the SAME Norvik SKU, since
//        it's one design. norvik_sku is UNIQUE in the database, so
//        importing every size as its own row fails outright on the
//        second one — and the photo folders aren't split by size either
//        (one folder per design, shared main photography across all
//        sizes). See dedupeByNorvikSku: these collapse to one row per
//        Norvik SKU (keeping the first-listed size — the smallest, which
//        is also the one carrying the Display name when the sheet has
//        one), and the sku itself has its "Size N" suffix stripped so the
//        base SKU (matching the shared, non-size-split photo folder)
//        survives. The other sizes' own gold/diamond figures are dropped
//        — the site has no per-size pricing today, just a fixed
//        gold_weight_grams/base_price per product.
//      - "Batch-16" (Solitaire Earrings, 7 Oct 2026): same shape as
//        Batch-15 (TEN diamond-shape columns, all caught by bare "count"),
//        but its Norvik SKU column is headed literally "SKU" — not "Norvik
//        SKU", so the existing `['norvik']` text match missed it, and not
//        blank either, so the Batch-13 unlabeled-column fallback missed it
//        too (that fallback only fires when the column has NO header text
//        at all). norvikCol now also tries an EXACT (not substring) match
//        for a header that trims+lowercases to "sku" — distinct from the
//        manufacturer code column, headed "SKU Code", which a substring
//        match would hit first. Also has the SAME per-design multi-SIZE
//        row shape as Batch-15 (here it's carat, not physical size — e.g.
//        "SEER-035" listed four times for 0.50/1.00/1.50/2.00 ct), handled
//        the same way by dedupeByNorvikSku — EXCEPT one row in this sheet
//        ("S ER-45(0.50)") has its own SKU column mis-typed as "SEER-044"
//        instead of "SEER-045", so dedupe silently keeps the 1.00 ct row as
//        SEER-045's canonical one instead of the intended 0.50 ct — flagged
//        to the client rather than silently "corrected" here, since this
//        looks like a one-off typo in their sheet, not a parsing bug.
type ParsedRow = {
  sku: string;
  norvikSku: string;
  hasNorvikSku: boolean;
  name: string;
  goldWeightGrams: number;
  diamondCaratTotal: number;
  diamondPieceCount: number;
  hasName: boolean;
  sheetName: string;
};

const DEFAULT_METAL_KEYS = ['18-yellow', '18-white', '18-rose', '14-yellow', '14-white', '14-rose', '9-yellow', '9-white', '9-rose'];

function isNonEmptyString(v: unknown): v is string {
  return typeof v === 'string' && v.trim().length > 0;
}

// Tanmaniya Vol.2 (15 Oct 2026): this sheet's diamond-weight header is
// literally "Diamond\n Weight" — the line break (plus the stray leading
// space after it) sits BETWEEN the two words themselves, not before the
// whole phrase like every sheet seen until now (e.g. "Total\nDiamond
// Wt."). A plain `.toLowerCase()` left the newline in place, so the
// pattern "diamond weight" was never a contiguous substring and the
// column silently went unmatched — diamondCaratTotal would have come out
// 0 for every row. Collapsing all whitespace (including newlines) to a
// single space before matching fixes this sheet and is strictly more
// permissive than before for every other header already handled — it can
// only make new matches possible, never un-match something that matched
// previously.
function normalizeHeaderText(cell: unknown): string | null {
  if (typeof cell !== 'string') return null;
  return cell.toLowerCase().replace(/\s+/g, ' ').trim();
}

function findCol(header: unknown[], patterns: string[]): number {
  for (let i = 0; i < header.length; i++) {
    const norm = normalizeHeaderText(header[i]);
    if (norm === null) continue;
    if (patterns.some((p) => norm.includes(p))) return i;
  }
  return -1;
}

// Like findCol, but returns every matching column instead of just the
// first — needed because a "Fancy" sheet can have up to three separate
// "Diamond Count" columns (one per diamond shape) that all need summing.
function findAllCols(header: unknown[], patterns: string[]): number[] {
  const result: number[] = [];
  for (let i = 0; i < header.length; i++) {
    const norm = normalizeHeaderText(header[i]);
    if (norm === null) continue;
    if (patterns.some((p) => norm.includes(p))) result.push(i);
  }
  return result;
}

// Like findCol, but skips any header cell that matches one of
// excludePatterns first — used to keep the general "gold wt" match from
// picking up a "Casting Gold Wt" column when the sheet also has a
// separately-labelled "Est.Final Gold Wt" one (Batch-15, 30 Sep 2026).
function findColExcluding(header: unknown[], patterns: string[], excludePatterns: string[]): number {
  for (let i = 0; i < header.length; i++) {
    const norm = normalizeHeaderText(header[i]);
    if (norm === null) continue;
    if (excludePatterns.some((p) => norm.includes(p))) continue;
    if (patterns.some((p) => norm.includes(p))) return i;
  }
  return -1;
}

function detectFormat(headerRow: unknown[] | undefined): 'rings-v1' | 'header-driven-v1' {
  const header = headerRow ?? [];
  // Prefer header-text detection whenever the sheet actually labels its
  // gold-weight or diamond-weight column (covers every sheet shape seen so
  // far except the original Rings Vol.1 one) — this is what lets
  // header-driven-v1 handle a 3-diamond-shape sheet (Taka Tak Studs Vol.3's
  // "Fancy" sheet, which also has "Marquise"/"Pear" text, like rings-v1
  // does) correctly instead of falling into the fixed-position parser.
  const hasGoldHeader = findCol(header, ['gold wt', 'gold weight', '18kt', 'karat wt']) >= 0;
  const hasDiamondWtHeader = findCol(header, ['diamond wt', 'diamond weight']) >= 0;
  if (hasGoldHeader || hasDiamondWtHeader) return 'header-driven-v1';
  // No named gold/diamond-weight column at all — only the original Rings
  // Vol.1 shape looks like this. Its diamond count is broken down by THREE
  // shapes (Round/Marquise/Pear) in separate column pairs — that's the
  // reliable signal for it specifically.
  const joined = header.filter(isNonEmptyString).join(' ').toLowerCase();
  return joined.includes('marquise') || joined.includes('pear') ? 'rings-v1' : 'header-driven-v1';
}

// "rings-v1": row[0]=sku, row[9]=diamondCaratTotal, row[10]=goldWeightGrams,
// row[11]=norvikSku, row[12]=name. Diamond piece count summed from the
// Round/Marquise/Pear count columns (2, 4, 6) across the whole block.
function parseRingsV1(rows: unknown[][]): ParsedRow[] {
  const results: ParsedRow[] = [];
  let current: ParsedRow | null = null;
  let pieceCount = 0;

  for (const row of rows) {
    const sku = row[0];
    if (isNonEmptyString(sku)) {
      if (current) {
        current.diamondPieceCount = pieceCount;
        results.push(current);
      }
      const norvikSku = String(row[11] ?? '').trim();
      const rawName = row[12];
      const name = typeof rawName === 'string' ? rawName.trim() : '';
      current = {
        sku: sku.trim(),
        norvikSku,
        hasNorvikSku: Boolean(norvikSku),
        name: name || `${norvikSku || sku.trim()} Diamond Ring`,
        hasName: Boolean(name),
        goldWeightGrams: Number(row[10] ?? 0),
        diamondCaratTotal: Number(row[9] ?? 0),
        diamondPieceCount: 0,
        sheetName: '',
      };
      pieceCount = 0;
    }
    if (!current) continue;
    for (const countCol of [2, 4, 6]) {
      const count = row[countCol];
      if (typeof count === 'number') pieceCount += count;
    }
  }
  if (current) {
    current.diamondPieceCount = pieceCount;
    results.push(current);
  }
  return results;
}

// "header-driven-v1" — one or more diamond-shape columns (Round always;
// Marquise/Pear/Oval/Baguette if the sheet has them), a handful of
// dimension/casting columns we don't use, a gold-weight column, and
// (usually) a display-name column. Columns are located by HEADER TEXT, not
// fixed position, because a Norvik SKU column may or may not be present,
// and can sit at a different offset between sheets — this is what actually
// broke on the first Sensual Appeal Vol.1 import (22 Sep 2026): the
// Rings-v1 parser's fixed offsets 9/10/11/12 didn't line up with that
// sheet's columns, so gold weight came out NaN and the name ended up with
// "Diamond Ring" appended (the Rings parser's own fallback). Every count
// column found (matched on bare "count", so both "Diamond Count" and a
// per-shape "Count" header like Batch-13's work) is summed together per SKU
// block, so this also correctly handles a sheet with several diamond-shape
// columns like Taka Tak Studs Vol.3's "Fancy" sheet or Batch-13.
// Falls back to the manufacturer SKU when no Norvik SKU column is found
// (including via the unlabeled-column fallback below), and to an empty
// name (filled in afterward by fillMissingNames) when no Display/Product
// name column is found at all — see the "Round" sheet note above.
function parseHeaderDrivenV1(allRows: unknown[][], sheetName: string): ParsedRow[] {
  const header = allRows[0] ?? [];
  const rows = allRows.slice(1);

  const skuCol = findCol(header, ['sku code', 'sku', 'style no']);
  let nameCol = findCol(header, ['display', 'product name']);
  // Batch-18 ("VL-" Valentine's pendants/necklaces, 20 Nov 2026): this
  // sheet's name column is headed literally "Name" — not "Display Name" or
  // "Product name" — so the substring match above missed it entirely and
  // every one of the 30 rows that DO have a real name typed in fell back to
  // the "<Norvik SKU> piece" placeholder in the preview. A plain substring
  // match on "name" would be too loose generally (it would also match an
  // unrelated header that happens to contain "name" somewhere), so this
  // only accepts a header that TRIMS+LOWERCASES to EXACTLY "name" — the
  // same precedent as norvikCol's bare-"sku" fallback below.
  if (nameCol < 0) {
    nameCol = header.findIndex(
      (cell) => typeof cell === 'string' && cell.trim().toLowerCase() === 'name'
    );
  }
  // Batch-15 (30 Sep 2026): the sheet has BOTH a "Casting Gold Wt(18kt)"
  // column (the raw cast blank, before polishing/finishing loses material)
  // and an "Est.Final Gold Wt(18kt)" column (the piece's actual finished
  // weight), with Casting listed first — so a plain first-match would grab
  // the heavier, wrong figure. Try a "final"-labelled column first; only
  // fall back to the general match (excluding anything "casting"-labelled)
  // when the sheet doesn't distinguish the two at all.
  let goldCol = findCol(header, ['final gold', 'est.final', 'final wt']);
  if (goldCol < 0) {
    goldCol = findColExcluding(header, ['gold wt', 'gold weight', '18kt', 'karat wt'], ['casting']);
  }
  const diamondWeightCol = findCol(header, ['diamond wt', 'diamond weight']);
  const diamondCountCols = findAllCols(header, ['count']);
  let norvikCol = findCol(header, ['norvik']);
  // Batch-16 (7 Oct 2026, Solitaire Earrings): the sheet's dedicated Norvik
  // SKU column is headed literally "SKU" (not "Norvik SKU") — distinct from
  // the manufacturer code column, headed "SKU Code", which skuCol above
  // already claims. A plain substring match on "sku" would hit "SKU Code"
  // first (it comes first in the sheet) and never reach this one at all, so
  // this checks for a header that TRIMS+LOWERCASES to EXACTLY "sku" — no
  // other text — which only ever matches a column meant as nothing else.
  //
  // Fix ("Thako mat Thuko mat Rings Vol.2", 28 Oct 2026): this sheet's
  // manufacturer code column is ALSO headed bare "SKU" (not "SKU Code"), so
  // skuCol above already claimed it via the plain substring match — and
  // `findIndex` then found that SAME column again here (it's the first
  // column whose text trims+lowercases to exactly "sku"), never reaching
  // the sheet's actual second "SKU" column (the real Norvik SKU,
  // "ILR-0151" etc.) seven columns later. Every row silently got its own
  // manufacturer code ("151-R") as its "Norvik SKU" instead — wrong, but
  // not obviously wrong in the preview, since every row still showed SOME
  // SKU-shaped value in that column. Excluding whatever column skuCol
  // already claimed makes this always land on a genuinely SECOND
  // "SKU"-headed column, which is what this fallback was always meant to
  // find.
  if (norvikCol < 0) {
    norvikCol = header.findIndex(
      (cell, i) => i !== skuCol && typeof cell === 'string' && cell.trim().toLowerCase() === 'sku'
    );
  }
  // Batch-13 (29 Sep 2026): no header says "norvik" (or bare "sku") anywhere,
  // but the piece's own code (e.g. "EPS-01201") sits in a column with NO
  // header text at all, directly to the left of the Product name column —
  // only fall back to it when that's the shape we see, so an ordinary blank
  // column next to an unrelated header elsewhere doesn't get mistaken for
  // this.
  if (norvikCol < 0 && nameCol > 0 && !isNonEmptyString(header[nameCol - 1])) {
    norvikCol = nameCol - 1;
  }
  // Tanmaniya Vol.1 (15 Oct 2026): the "Fancy" sheet has no Name/Display
  // column AT ALL (unlike its "Round" sibling sheet, which has one) — so
  // the Batch-13 fallback just above never fires (it's anchored to
  // `nameCol - 1`, which only exists when nameCol does). This sheet's own
  // Norvik SKU ("ITNF-0201" etc.) instead sits in the very LAST column,
  // again with no header text. Only used when there's no Name column at
  // all (nameCol < 0) and that last column is itself unlabeled — so an
  // ordinary sheet whose trailing column is just unused/blank doesn't get
  // mistaken for this (the per-row isNonEmptyString check below already
  // leaves norvikSkuFound unset on a genuinely empty column, so this is
  // a safe no-op in that case either way).
  //
  // Fix (15 Oct 2026, found live after this shipped — the first version
  // used `header.length - 1` here and it silently never fired): Excel
  // omits a cell from a row's XML entirely when it's truly blank — no
  // value, no style — rather than writing an empty one, and `header`
  // (`allRows[0]`) only has entries for the cells the header row actually
  // has. This sheet's row 1 XML genuinely has no R1 cell at all, so
  // `header` came out length 17 (columns A–Q), even though the SHEET
  // itself is 18 columns wide (A–R) — confirmed by inspecting the raw
  // worksheet XML, where every data row DOES have an R cell (that's where
  // "ITNF-0201" etc. live). `header.length - 1` therefore pointed at
  // column Q (which has real "20% Reduction" header text, so the
  // unlabeled-check correctly rejected it) instead of the real last
  // column, R. Fixed by measuring the sheet's real width from the WIDEST row
  // across the whole sheet (data rows included), not the header row's own
  // just-however-many-cells-it-happens-to-have length.
  if (norvikCol < 0 && nameCol < 0) {
    const sheetWidth = Math.max(header.length, ...allRows.map((r) => r.length));
    const lastCol = sheetWidth - 1;
    if (lastCol >= 0 && !isNonEmptyString(header[lastCol])) {
      norvikCol = lastCol;
    }
  }

  const results: ParsedRow[] = [];
  let current: ParsedRow | null = null;
  let pieceCount = 0;
  // Batch-13 also splits some blocks so the code/name only lands on a row
  // AFTER the one carrying the SKU itself (its diamond-breakdown sub-row),
  // not on the SKU row — so these are no longer read once off the SKU row
  // alone. Every row in the block is checked, keeping the first non-empty
  // value found for each; a value that (as usual) sits right on the SKU
  // row is still found immediately, so this changes nothing for sheets
  // where it always has been on that row.
  let norvikSkuFound: string | undefined;
  let nameFound: string | undefined;
  let goldWeightFound: number | undefined;
  let diamondWeightFound: number | undefined;

  function finalizeCurrent() {
    if (!current) return;
    current.diamondPieceCount = pieceCount;
    // 20 Nov 2026: this new "Batch-16 solitaire earring" workbook has NO
    // Norvik SKU column at all (unlike the original Batch-16 sheet this
    // dedup logic was written against) — every row falls into this
    // no-Norvik-SKU branch. Falling back to the raw manufacturer `sku`
    // (as before) breaks dedupeByNorvikSku below for the "S ER-45(0.50)"
    // .. "(2.00)" carat-variant rows: each carat's sku string is
    // different, so they'd never share a key and all 4 would import as
    // separate products (114 rows instead of the intended ~54 designs).
    // Falling back to the NORMALIZED (de-suffixed) sku instead gives every
    // carat variant of the same design the same synthetic Norvik SKU, so
    // the existing dedupe still collapses them to one row per design —
    // exactly like it does when a sheet's real Norvik SKU column repeats
    // across those rows.
    current.norvikSku = norvikSkuFound || normalizeDedupedSku(current.sku);
    current.hasNorvikSku = Boolean(norvikSkuFound);
    current.name = nameFound ?? '';
    current.hasName = Boolean(nameFound);
    current.goldWeightGrams = goldWeightFound ?? 0;
    current.diamondCaratTotal = diamondWeightFound ?? 0;
    results.push(current);
  }

  for (const row of rows) {
    const skuRaw = row[skuCol >= 0 ? skuCol : 0];
    if (isNonEmptyString(skuRaw)) {
      finalizeCurrent();
      const skuTrimmed = skuRaw.trim();
      current = {
        sku: skuTrimmed,
        norvikSku: skuTrimmed,
        hasNorvikSku: false,
        name: '',
        hasName: false,
        goldWeightGrams: 0,
        diamondCaratTotal: 0,
        diamondPieceCount: 0,
        sheetName,
      };
      pieceCount = 0;
      norvikSkuFound = undefined;
      nameFound = undefined;
      goldWeightFound = undefined;
      diamondWeightFound = undefined;
    }
    if (!current) continue;
    if (norvikSkuFound === undefined && norvikCol >= 0) {
      const v = row[norvikCol];
      if (isNonEmptyString(v)) norvikSkuFound = v.trim();
    }
    if (nameFound === undefined && nameCol >= 0) {
      const v = row[nameCol];
      if (isNonEmptyString(v)) nameFound = v.trim();
    }
    if (goldWeightFound === undefined && goldCol >= 0) {
      const v = row[goldCol];
      if (typeof v === 'number') goldWeightFound = v;
    }
    if (diamondWeightFound === undefined && diamondWeightCol >= 0) {
      const v = row[diamondWeightCol];
      if (typeof v === 'number') diamondWeightFound = v;
    }
    // Fix ("Thako mat Thuko mat Rings Vol.2", 28 Oct 2026): the `: [2]`
    // fallback here used to assume a sheet with no header-matched "count"
    // column still had a real diamond-piece-count sitting in column 2 (true
    // for every sheet shape seen before this one, which all had a labelled
    // count column anyway, so this never actually fired). This sheet has NO
    // piece-count column of any kind, and column 2 here is its GOLD weight
    // column — the fallback was silently summing gold weight into
    // diamond_piece_count (e.g. "1.8728216 pieces" for a ring with 0.13ct
    // of diamonds). When no count column is found, there's nothing
    // meaningful to sum — leave it at 0 rather than guessing a column.
    const countCols = diamondCountCols;
    for (const col of countCols) {
      const count = row[col];
      if (typeof count === 'number') pieceCount += count;
    }
  }
  if (current) {
    finalizeCurrent();
  }
  return results;
}

// A sheet whose rows have no name of their own (e.g. Taka Tak Studs
// Vol.3's "Round" sheet, an all-round-diamond variant of the "Fancy"
// sheet's 50 designs, SKU-suffixed "-Rounds", with no Display name column
// at all) borrows the matching row's name from elsewhere in the same
// workbook rather than falling back to a generic "<SKU> piece" placeholder
// for the whole sheet. Matched by SKU with whitespace/case ignored and a
// trailing "-Rounds"/"Rounds" suffix stripped. Still left flagged as
// hasName: false (shown as an editable placeholder in the preview) since
// it's a guess, not something the client actually typed.
const ROUND_VARIANT_SUFFIX_RE = /[\s-]*rounds?$/i;
function normalizeSkuForMatch(sku: string): string {
  return sku.toLowerCase().replace(/\s+/g, '');
}
function fillMissingNames(rows: ParsedRow[]): void {
  const nameByBaseSku = new Map<string, string>();
  for (const r of rows) {
    if (r.hasName) nameByBaseSku.set(normalizeSkuForMatch(r.sku), r.name);
  }
  for (const r of rows) {
    if (r.hasName) continue;
    // Tanmaniya Vol.1 (15 Oct 2026): its "Fancy" and "Round" sheets share
    // the EXACT SAME manufacturer SKU per design (e.g. both "T-201") — no
    // "-Rounds"-style suffix at all, unlike Taka Tak Studs Vol.3, where the
    // two variant sheets are distinguished by a suffix on the SKU itself.
    // Try a direct, unstripped SKU match first; this is a strict superset
    // of the stripped match below (a suffixed sku like "ER-123-Rounds"
    // never equals its own un-suffixed base key "er-123" once normalized,
    // so this never fires for that existing shape — it only catches the
    // new bare-SKU-match shape). Tagged with the sheet name itself (e.g.
    // "(Fancy)") rather than the older "(All Diamond)" wording below, which
    // is specific to Taka Tak Studs' Round-diamond variant, not accurate
    // for an unrelated sheet-naming scheme.
    const directBorrowed = nameByBaseSku.get(normalizeSkuForMatch(r.sku));
    if (directBorrowed) {
      r.name = `${directBorrowed} (${r.sheetName})`;
      continue;
    }
    const strippedSku = r.sku.replace(ROUND_VARIANT_SUFFIX_RE, '');
    const borrowed =
      normalizeSkuForMatch(strippedSku) !== normalizeSkuForMatch(r.sku)
        ? nameByBaseSku.get(normalizeSkuForMatch(strippedSku))
        : undefined;
    r.name = borrowed ? `${borrowed} (All Diamond)` : `${r.norvikSku || r.sku} piece`;
  }
}

// Batch-15 (30 Sep 2026): some designs are listed as several separate
// rows — one per available SIZE ("DOC-PD-15045 Size 1" through "... Size
// 4", a bigger pendant taking more gold) — but all sharing the SAME
// Norvik SKU, since it's one design. norvik_sku is UNIQUE in the
// database, so importing every size as its own row fails outright on the
// second one, and the photo folders aren't split by size either (one
// folder per design, the main photography shared across all sizes — only
// a couple of reference "Model" shots differ per size). Collapses every
// group sharing a Norvik SKU down to ONE row — keeping whichever one was
// listed FIRST (every sheet seen lists sizes smallest-first, and that's
// also the one carrying the Display name when the sheet has one at all)
// and dropping the rest. The kept row's `sku` has any trailing "Size N"
// stripped, so the base manufacturer SKU — matching the shared,
// non-size-split photo folder — is what survives, not "...Size 1"
// specifically. Run BEFORE fillMissingNames so name-borrowing only ever
// sees the one row per design that's actually going to be imported.
const SIZE_SUFFIX_RE = /\s+size\s*\d+\s*$/i;

// Batch-16 (7 Oct 2026): same multi-variant-rows-per-design shape as
// Batch-15, but by CARAT instead of physical size — "S ER-45(0.50)"
// through "...(2.00)" all share one Norvik SKU. The kept row's sku can
// still carry that "(0.50)"-style suffix after dedupe below picks one
// variant — stripped here the same way Batch-15 strips " Size N", so the
// stored SKU reads as one design, not one specific carat of it.
const CARAT_SUFFIX_RE = /\s*\(\d+(?:\.\d+)?\)\s*$/;

// Batch-16's "Solitaire" sub-range uses a SHORTENED manufacturer code
// ("S ER-45") instead of continuing this batch's own "ER-16NNN" numbering
// the way ER-16001..ER-16034 do — but its photo folder on disk is still
// named the LONG way ("16045", not "45"), continuing that exact same
// sequence (verified against all 10 of this batch's "S ER-" photo
// folders on the client's drive — every one is "16" plus its own number,
// zero-padded to 3 digits, with zero exceptions). Rewriting `sku` to that
// long form here ("ER-16045") lets the EXISTING trailing-digit
// photo-folder match — used as-is by every batch, unmodified, in
// app/admin/products/photos/page.tsx — work for this family too, instead
// of loosening that shared matching code itself, which would make
// folder-matching far more collision-prone across the WHOLE catalogue (a
// loose short-digit suffix match could hit an unrelated product from a
// completely different batch).
const SOLITAIRE_SHORT_SKU_RE = /^S\s*ER-(\d+)/i;

function normalizeDedupedSku(rawSku: string): string {
  const stripped = rawSku.replace(SIZE_SUFFIX_RE, '').replace(CARAT_SUFFIX_RE, '').trim();
  const m = stripped.match(SOLITAIRE_SHORT_SKU_RE);
  return m ? `ER-16${m[1].padStart(3, '0')}` : stripped;
}

// A design's Display Name isn't always typed against the FIRST-listed
// variant row — e.g. Batch-16's SEER-045 (7 Oct 2026): after correcting a
// mistyped Norvik SKU on an earlier variant row, that corrected row became
// the kept (smallest/first) one below, but the sheet's own "Sunburst
// Solitaire" name was still typed against a LATER variant row of the same
// design — which dedupe would otherwise drop along with its gold/diamond
// figures, silently losing the name the client actually typed and falling
// back to a placeholder instead. This first pass finds each Norvik SKU's
// name from ANY of its variant rows (first one found, not just the kept
// row), so the dedupe pass below can backfill it onto the kept row when
// that row has none of its own.
function collectNamesByNorvikSku(rows: ParsedRow[]): Map<string, string> {
  const nameByNorvikSku = new Map<string, string>();
  for (const r of rows) {
    if (r.hasName && r.norvikSku && !nameByNorvikSku.has(r.norvikSku)) {
      nameByNorvikSku.set(r.norvikSku, r.name);
    }
  }
  return nameByNorvikSku;
}

function dedupeByNorvikSku(rows: ParsedRow[]): ParsedRow[] {
  const nameByNorvikSku = collectNamesByNorvikSku(rows);
  const seen = new Set<string>();
  const result: ParsedRow[] = [];
  for (const r of rows) {
    r.sku = normalizeDedupedSku(r.sku);
    const key = r.norvikSku;
    if (key && seen.has(key)) continue;
    if (key) seen.add(key);
    if (!r.hasName && key && nameByNorvikSku.has(key)) {
      r.name = nameByNorvikSku.get(key)!;
      r.hasName = true;
    }
    result.push(r);
  }
  return result;
}

// Reads every sheet in the workbook (not just the first) — Taka Tak Studs
// Vol.3 (25 Sep 2026) is the first file we've seen with more than one
// product sheet ("Fancy" shapes + an all-Round variant), and both need to
// come in as their own products. Each sheet is format-detected on its own,
// since a workbook could in principle mix shapes (none has yet).
function parseWorkbook(
  workbook: import('xlsx').WorkBook,
  XLSX: typeof import('xlsx'),
): { format: 'rings-v1' | 'header-driven-v1'; rows: ParsedRow[] } {
  const allRows: ParsedRow[] = [];
  let sawRingsV1 = false;
  let lastFormat: 'rings-v1' | 'header-driven-v1' = 'header-driven-v1';

  for (const sheetName of workbook.SheetNames) {
    const sheet = workbook.Sheets[sheetName];
    const sheetRows = XLSX.utils.sheet_to_json<unknown[]>(sheet, { header: 1, raw: true });
    if (!sheetRows || sheetRows.length < 2) continue; // empty / instructions-only sheet
    const format = detectFormat(sheetRows[0]);
    // parseRingsV1 expects data rows only (it never reads a header — its
    // column positions are fixed). parseHeaderDrivenV1 expects the header
    // row included at index 0, since it locates its columns by header
    // text — passing it the already-header-stripped rows (as this used to)
    // meant it read the blank spacer row as the header instead, so every
    // findCol() lookup failed and Name/Gold/Diamond ct silently fell back
    // to 0/blank even though the real header matched fine on its own.
    const parsed =
      format === 'rings-v1'
        ? parseRingsV1(sheetRows.slice(1)).map((r) => ({ ...r, sheetName }))
        : parseHeaderDrivenV1(sheetRows, sheetName);
    if (parsed.length === 0) continue;
    if (format === 'rings-v1') sawRingsV1 = true;
    lastFormat = format;
    allRows.push(...parsed);
  }

  const deduped = dedupeByNorvikSku(allRows);
  fillMissingNames(deduped);
  // The badge/defaults only need one format to show — if ANY sheet came in
  // as rings-v1 that's the more useful thing to flag (it's the format that
  // still needs the caveats in the on-page copy below).
  return { format: sawRingsV1 ? 'rings-v1' : lastFormat, rows: deduped };
}

export default function ImportProductsPage() {
  const router = useRouter();
  // Holds every parsed row from every sheet in the workbook — a sheet a
  // client doesn't want (e.g. a "Fancy" sheet with no matching photos yet)
  // is deselected via includedSheets below, not dropped here, because a
  // deselected sheet's rows can still be needed as a NAME SOURCE for
  // another sheet's rows (see fillMissingNames — a "Round" sheet with no
  // name column of its own borrows its name from the matching Fancy row
  // even when the Fancy row itself won't be imported).
  const [rows, setRows] = useState<ParsedRow[]>([]);
  const [includedSheets, setIncludedSheets] = useState<Record<string, boolean>>({});
  const [format, setFormat] = useState<'rings-v1' | 'header-driven-v1' | null>(null);
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>('Rings');
  const [sizeMode, setSizeMode] = useState<'one' | 'ring-run'>('ring-run');
  const [fileName, setFileName] = useState('');
  const [parsing, setParsing] = useState(false);
  const [importing, setImporting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<{ created: number; skipped: number } | null>(null);

  const sheetNames: string[] = Array.from(new Set(rows.map((r) => r.sheetName)));
  const visibleRows = rows.filter((r) => includedSheets[r.sheetName] ?? true);

  function toggleSheet(sheetName: string, checked: boolean) {
    setIncludedSheets((prev) => ({ ...prev, [sheetName]: checked }));
  }

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    setError(null);
    setDone(null);
    setParsing(true);
    try {
      const XLSX = await import('xlsx');
      const buffer = await file.arrayBuffer();
      const workbook = XLSX.read(buffer, { type: 'array' });
      const { format: detected, rows: parsed } = parseWorkbook(workbook, XLSX);
      setFormat(detected);
      // Sensible defaults per detected sheet shape — both are still
      // editable below before importing, in case this batch is a
      // different category than the shape usually implies.
      if (detected === 'rings-v1') {
        setCategory('Rings');
        setSizeMode('ring-run');
      } else {
        setCategory('Earrings');
        setSizeMode('one');
      }
      setRows(parsed);
      // Every sheet starts checked (included) — the client unchecks the
      // ones they don't want imported as their own products (e.g. a
      // "Fancy" sheet with no photos ready yet, keeping only its "Round"
      // sibling). See the includedSheets comment above for why this
      // filters rows for display/import rather than dropping them earlier.
      const parsedSheetNames = Array.from(new Set(parsed.map((r) => r.sheetName)));
      setIncludedSheets(Object.fromEntries(parsedSheetNames.map((s) => [s, true])));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not read that file.');
    } finally {
      setParsing(false);
    }
  }

  async function handleImport() {
    setImporting(true);
    setError(null);
    const supabase = createClient();

    // Only the checked sheets' rows — see includedSheets above.
    const selectedRows = rows.filter((r) => includedSheets[r.sheetName] ?? true);

    // Check which norvik_sku values already exist so re-running an import
    // (e.g. after fixing missing names) doesn't create duplicates.
    const norvikSkus = selectedRows.map((r) => r.norvikSku).filter(Boolean);
    const { data: existing } = await supabase
      .from('products')
      .select('norvik_sku')
      .in('norvik_sku', norvikSkus);
    const existingSet = new Set((existing ?? []).map((e) => e.norvik_sku));

    const toInsert = selectedRows.filter((r) => !existingSet.has(r.norvikSku));

    // Batch-16 (7 Oct 2026): import failed with "duplicate key value
    // violates unique constraint products_slug_key" — two rows in this
    // batch both have Display Name "Crossover Solitaire" (EER-016006 and
    // EER-016015, genuinely different designs that the manufacturer happened
    // to name the same), so both got slug "crossover-solitaire" and the
    // single bulk insert failed outright. `slug` is unique in the table but
    // `name` isn't, and nothing previously checked for this — it can also
    // happen across batches (this batch's name matching an older product's).
    // Fixed generally: look up which slugs already exist in the DB for this
    // batch's candidate slugs, then walk the rows in order and append a
    // `-<norvik sku>` suffix to any slug that's already taken (by an
    // existing product OR by an earlier row in this same batch), so every
    // row always gets a slug the database will actually accept.
    const candidateSlugs = toInsert.map((r) => slugify(r.name));
    const { data: existingSlugRows } = await supabase
      .from('products')
      .select('slug')
      .in('slug', candidateSlugs);
    const takenSlugs = new Set((existingSlugRows ?? []).map((e) => e.slug));

    function uniqueSlug(r: ParsedRow): string {
      const base = slugify(r.name);
      if (!takenSlugs.has(base)) {
        takenSlugs.add(base);
        return base;
      }
      const disambiguated = slugify(`${r.name} ${r.norvikSku || r.sku}`);
      takenSlugs.add(disambiguated);
      return disambiguated;
    }

    const payloads = toInsert.map((r) => {
      const formValue: ProductFormValue = {
        name: r.name,
        slug: uniqueSlug(r),
        category,
        sku: r.sku,
        norvik_sku: r.norvikSku,
        description: `${r.diamondPieceCount} diamonds, ${r.diamondCaratTotal.toFixed(2)} ct total, set in ${r.goldWeightGrams.toFixed(2)}g of gold.`,
        images: [],
        metal_images: null,
        gold_weight_grams: r.goldWeightGrams,
        diamond_piece_count: r.diamondPieceCount,
        diamond_carat_total: r.diamondCaratTotal,
        metal_option_keys: DEFAULT_METAL_KEYS,
        size_mode: sizeMode,
        is_signature: false,
        status: 'draft',
      };
      return {
        name: formValue.name,
        slug: formValue.slug,
        category: formValue.category,
        sku: formValue.sku || null,
        norvik_sku: formValue.norvik_sku || null,
        description: formValue.description,
        images: formValue.images,
        metal_images: null,
        metal_options: buildMetalOptions(formValue.metal_option_keys),
        // Belt-and-braces (1 Dec 2026, same reasoning as the Category
        // onChange above): Rings always get the full size run no matter
        // what sizeMode says, since this is what actually decides what
        // gets written for every row in the batch.
        size_options: buildSizeOptions(category === 'Rings' ? 'ring-run' : formValue.size_mode),
        diamond: null,
        gold_weight_grams: formValue.gold_weight_grams,
        diamond_piece_count: formValue.diamond_piece_count,
        diamond_carat_total: formValue.diamond_carat_total,
        base_price: computeBasePrice(formValue),
        currency: '₹',
        is_signature: false,
        status: 'draft' as const,
      };
    });

    if (payloads.length > 0) {
      const { error: insertError } = await supabase.from('products').insert(payloads);
      if (insertError) {
        setImporting(false);
        setError(insertError.message);
        return;
      }
    }

    setImporting(false);
    setDone({ created: payloads.length, skipped: selectedRows.length - payloads.length });
  }

  const missingNameCount = visibleRows.filter((r) => !r.hasName).length;
  const missingNorvikSkuCount = visibleRows.filter((r) => !r.hasNorvikSku).length;

  return (
    <main className="mx-auto max-w-4xl px-6 py-12">
      <h1 className="font-display text-2xl text-ink">Import products from Excel</h1>
      <p className="mt-2 text-sm text-charcoal">
        Reads the manufacturer&apos;s Excel format (one row per SKU, plus diamond size/count breakdown rows below
        it) — works with the original &quot;Rings&quot;-style sheet or the newer header-labelled sheets (one or more
        diamond shapes, Norvik SKU column optional — the Manufacturer SKU is reused when it&apos;s missing). Reads
        every sheet in the workbook, so a file with more than one product sheet (e.g. a &quot;Fancy&quot; sheet plus a
        separate all-Round variant) imports all of them together. Creates every row as a <strong>Draft</strong> —
        nothing goes live until you publish it from the products list. Images aren&apos;t set by this import yet; add
        them afterward (or via Import Photos).
      </p>

      <div className="mt-6 border border-dashed border-line px-6 py-8 text-center">
        <input type="file" accept=".xlsx,.xls" onChange={handleFile} />
        {fileName && <p className="mt-2 text-[13px] text-charcoal">{fileName}</p>}
        {parsing && <p className="mt-2 text-[13px] text-charcoal">Reading file…</p>}
      </div>

      {error && (
        <p className="mt-4 border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>
      )}

      {rows.length > 0 && !done && (
        <div className="mt-8">
          <p className="text-[13px] text-charcoal">
            Found <strong>{rows.length}</strong> SKUs across <strong>{sheetNames.length}</strong> sheet
            {sheetNames.length === 1 ? '' : 's'}, detected as{' '}
            <strong>{format === 'rings-v1' ? 'Rings-style (fixed columns)' : 'header-labelled'}</strong>.
            {sheetNames.length > 1 && (
              <>
                {' '}
                <strong>{visibleRows.length}</strong> selected below for import.
              </>
            )}
            {missingNameCount > 0 && (
              <>
                {' '}
                <strong>{missingNameCount}</strong> of the selected rows have no name in the sheet — those will
                import with a placeholder name that you can rename later.
              </>
            )}
            {missingNorvikSkuCount > 0 && (
              <>
                {' '}
                <strong>{missingNorvikSkuCount}</strong> of the selected rows have no Norvik SKU in the sheet — the
                Manufacturer SKU is reused for it below (edit individual products afterward if Norvik has its own
                numbering for this category).
              </>
            )}
          </p>

          {sheetNames.length > 1 && (
            <div className="mt-4 border border-line px-4 py-3">
              <span className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.08em] text-antiquegold">
                Sheets to import — uncheck any you don&apos;t want as products yet (e.g. no photos ready for that
                shape). A sheet you uncheck can still supply a name to another sheet&apos;s rows (see the
                &quot;(All Diamond)&quot;-style names above).
              </span>
              <div className="flex flex-wrap gap-5 text-[13px] text-ink">
                {sheetNames.map((sheetName) => (
                  <label key={sheetName} className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={includedSheets[sheetName] ?? true}
                      onChange={(e) => toggleSheet(sheetName, e.target.checked)}
                    />
                    {sheetName} ({rows.filter((r) => r.sheetName === sheetName).length})
                  </label>
                ))}
              </div>
            </div>
          )}

          <div className="mt-4 flex flex-wrap items-end gap-6">
            <label className="block">
              <span className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.08em] text-antiquegold">
                Category for this batch
              </span>
              <select
                className="border border-line bg-white px-3 py-2 text-[13px]"
                value={category}
                onChange={(e) => {
                  const nextCategory = e.target.value as (typeof CATEGORIES)[number];
                  setCategory(nextCategory);
                  // Every ring must have the size run (1 Dec 2026 — client
                  // found some live rings with no size picker at all, traced
                  // to this exact gap: Category and Sizes here are two
                  // independent controls, so a "header-driven-v1" file
                  // (defaults to Earrings + One Size) with Category manually
                  // switched to Rings afterward kept sizeMode on 'one' unless
                  // someone also remembered to flip this radio. Forcing it
                  // here closes that gap; the payload build below also
                  // forces it regardless of this state, so it can't regress.
                  if (nextCategory === 'Rings' && sizeMode !== 'ring-run') {
                    setSizeMode('ring-run');
                  }
                }}
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>

            <div>
              <span className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.08em] text-antiquegold">
                Sizes
              </span>
              <div className="flex gap-5 text-[13px] text-ink">
                <label className={`flex items-center gap-2 ${category === 'Rings' ? 'opacity-40' : ''}`}>
                  <input
                    type="radio"
                    checked={sizeMode === 'one'}
                    disabled={category === 'Rings'}
                    onChange={() => setSizeMode('one')}
                  />
                  One Size
                </label>
                <label className="flex items-center gap-2">
                  <input type="radio" checked={sizeMode === 'ring-run'} onChange={() => setSizeMode('ring-run')} />
                  Ring sizes (5–25)
                </label>
              </div>
              {category === 'Rings' && (
                <p className="mt-1.5 text-[12px] text-muted">
                  Every ring must have the size picker — &ldquo;One Size&rdquo; isn&apos;t available for this category.
                </p>
              )}
            </div>
          </div>

          <div className="mt-4 max-h-96 overflow-auto border border-line">
            <table className="w-full text-left text-[13px]">
              <thead className="sticky top-0 bg-softwhite text-[11px] uppercase tracking-[0.08em] text-muted">
                <tr>
                  <th className="px-3 py-2 font-medium">Sheet</th>
                  <th className="px-3 py-2 font-medium">SKU</th>
                  <th className="px-3 py-2 font-medium">Norvik SKU</th>
                  <th className="px-3 py-2 font-medium">Name</th>
                  <th className="px-3 py-2 font-medium">Gold (g)</th>
                  <th className="px-3 py-2 font-medium">Diamond ct</th>
                  <th className="px-3 py-2 font-medium">Pieces</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {visibleRows.map((r) => (
                  <tr key={`${r.sheetName}:${r.norvikSku || r.sku}`}>
                    <td className="px-3 py-1.5 text-muted">{r.sheetName}</td>
                    <td className="px-3 py-1.5">{r.sku}</td>
                    <td className={'px-3 py-1.5' + (r.hasNorvikSku ? '' : ' italic text-muted')}>{r.norvikSku}</td>
                    <td className={'px-3 py-1.5' + (r.hasName ? '' : ' italic text-muted')}>{r.name}</td>
                    <td className="px-3 py-1.5">{r.goldWeightGrams}</td>
                    <td className="px-3 py-1.5">{r.diamondCaratTotal}</td>
                    <td className="px-3 py-1.5">{r.diamondPieceCount}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <button
            onClick={handleImport}
            disabled={importing || visibleRows.length === 0}
            className="mt-6 bg-antiquegold px-6 py-2.5 text-[13px] font-medium uppercase tracking-[0.08em] text-softwhite disabled:opacity-50"
          >
            {importing ? 'Importing…' : `Import ${visibleRows.length} as Drafts`}
          </button>
        </div>
      )}

      {done && (
        <div className="mt-8 border border-green-300 bg-green-50 px-4 py-4 text-[13px] text-green-800">
          <p>
            Created <strong>{done.created}</strong> draft product{done.created === 1 ? '' : 's'}.
            {done.skipped > 0 && ` Skipped ${done.skipped} that already exist (matched by Norvik SKU).`}
          </p>
          <button onClick={() => router.push('/admin/products')} className="mt-3 underline underline-offset-4">
            Go to products list
          </button>
        </div>
      )}
    </main>
  );
}

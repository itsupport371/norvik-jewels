'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';

type Props = {
  initialRate: number;
  initialUpdatedAt: string;
  initialSource: string;
};

// Gold rate control on /admin/settings (6 Dec 2026) — the live-rate feature
// this project didn't have a UI for before (see app/admin/settings/page.tsx's
// own long-standing comment: "payment methods, shipping rules... aren't
// stored in a database table an admin screen could edit... real scope, not
// a quick add" — this is that real scope, just for the gold rate
// specifically). Two actions:
//   - "Refresh Now": calls the same gold-api.com fetch the scheduled cron
//     job uses (app/api/admin/refresh-gold-rate/route.ts), on demand.
//   - manual override: types a number in directly and saves it, same as
//     the old hardcoded constant used to work, for whenever the API or the
//     client's own judgment should win over the live feed.
// Both go through the admin's own authenticated session — this component
// uses the browser Supabase client directly for the manual save (same
// pattern as every other admin write in this project), and a fetch() to
// the refresh route for the API-driven one (that route needs to do the
// actual gold-api.com call server-side).
export default function AdminGoldRatePanel({ initialRate, initialUpdatedAt, initialSource }: Props) {
  const [rate, setRate] = useState(String(initialRate));
  const [updatedAt, setUpdatedAt] = useState(initialUpdatedAt);
  const [source, setSource] = useState(initialSource);
  const [saving, setSaving] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [message, setMessage] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null);

  async function handleSaveManually() {
    const parsed = Number(rate);
    if (!Number.isFinite(parsed) || parsed <= 0) {
      setMessage({ kind: 'error', text: 'Enter a valid positive number.' });
      return;
    }
    setSaving(true);
    setMessage(null);
    try {
      const supabase = createClient();
      const nowIso = new Date().toISOString();
      const { error } = await supabase
        .from('app_settings')
        .update({ gold_rate_24k_per_10g: parsed, gold_rate_updated_at: nowIso, gold_rate_source: 'manual' })
        .eq('id', 1);

      if (error) {
        setMessage({ kind: 'error', text: `Could not save: ${error.message}` });
      } else {
        setUpdatedAt(nowIso);
        setSource('manual');
        setMessage({ kind: 'ok', text: 'Saved.' });
      }
    } catch (err) {
      setMessage({ kind: 'error', text: `Could not save: ${String(err)}` });
    } finally {
      setSaving(false);
    }
  }

  async function handleRefreshNow() {
    setRefreshing(true);
    setMessage(null);
    try {
      const res = await fetch('/api/admin/refresh-gold-rate', { method: 'POST' });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setMessage({ kind: 'error', text: `Could not fetch live rate: ${data.reason ?? res.statusText}` });
        return;
      }
      setRate(String(data.rate24kPer10g));
      setUpdatedAt(new Date().toISOString());
      setSource('api');
      setMessage({ kind: 'ok', text: `Fetched live rate: Rs. ${data.rate24kPer10g.toLocaleString('en-IN')} / 10g.` });
    } catch (err) {
      setMessage({ kind: 'error', text: `Could not fetch live rate: ${String(err)}` });
    } finally {
      setRefreshing(false);
    }
  }

  return (
    <div className="mt-4 max-w-xl border border-line bg-white p-6">
      <p className="text-[13px] font-medium uppercase tracking-[0.06em] text-muted">Gold Rate (24K, per 10g)</p>
      <p className="mt-2 text-[13px] leading-[1.6] text-charcoal">
        Used across the whole site for every product price. A scheduled job refreshes this automatically once a
        day from gold-api.com; you can also refresh it on demand (below) or type in a number by hand to override it.
      </p>

      <div className="mt-4 flex items-center gap-3">
        <span className="text-[13px] text-muted">Rs.</span>
        <input
          type="number"
          value={rate}
          onChange={(e) => setRate(e.target.value)}
          className="w-40 border border-line px-3 py-2 text-[14px] text-ink"
        />
        <button
          type="button"
          onClick={handleSaveManually}
          disabled={saving}
          className="bg-ink px-4 py-2 text-[11px] font-medium uppercase tracking-[0.06em] text-white disabled:opacity-50"
        >
          {saving ? 'Saving…' : 'Save'}
        </button>
        <button
          type="button"
          onClick={handleRefreshNow}
          disabled={refreshing}
          className="border border-ink px-4 py-2 text-[11px] font-medium uppercase tracking-[0.06em] text-ink disabled:opacity-50"
        >
          {refreshing ? 'Fetching…' : 'Refresh Now'}
        </button>
      </div>

      <p className="mt-3 text-[12px] text-muted">
        Last updated: {new Date(updatedAt).toLocaleString('en-IN')} · Source: {source === 'api' ? 'Live API' : 'Manual'}
      </p>

      {message && (
        <p className={`mt-2 text-[12px] ${message.kind === 'error' ? 'text-red-600' : 'text-green-700'}`}>
          {message.text}
        </p>
      )}
    </div>
  );
}

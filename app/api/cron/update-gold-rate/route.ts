import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { fetchSpotRateFromApi } from '@/lib/gold-rate';

// Scheduled gold-rate refresh (6 Dec 2026). Hit by Vercel Cron on the
// schedule in vercel.json (every 6 hours) — never by a logged-in user, so
// this can't rely on the admin-email RLS policy the rest of this project's
// writes use (supabase/migrations/0002_admin_write_policy.sql and similar);
// there is no session at all here. Instead this checks the
// `Authorization: Bearer <CRON_SECRET>` header Vercel automatically attaches
// to its own cron requests when a `CRON_SECRET` env var is set in the
// Vercel project — then calls a SECURITY DEFINER Postgres function
// (`update_gold_rate_from_cron`, supabase/migrations/0010_gold_rate_settings.sql)
// that checks the SAME secret again at the database layer before writing,
// so the one secret gates both the route and the actual write.
//
// On any failure (missing/wrong secret, API down, bad data, DB error) this
// does NOT touch the stored rate — the site just keeps using whatever the
// last successful run (or the admin's last manual save) left there. Never
// throws; always returns JSON so Vercel's cron logs show what happened.
export async function GET(request: Request) {
  const expected = process.env.CRON_SECRET;
  const authHeader = request.headers.get('authorization');

  if (!expected || authHeader !== `Bearer ${expected}`) {
    return NextResponse.json({ ok: false, reason: 'unauthorized' }, { status: 401 });
  }

  const rate = await fetchSpotRateFromApi();
  if (rate === null) {
    // Already logged inside fetchSpotRateFromApi — stored rate left as-is.
    return NextResponse.json({ ok: false, reason: 'fetch_or_parse_failed' }, { status: 502 });
  }

  try {
    const supabase = createClient();
    const { error } = await supabase.rpc('update_gold_rate_from_cron', {
      p_rate: rate,
      p_secret: expected,
    });

    if (error) {
      console.error('update-gold-rate cron: RPC failed', error);
      return NextResponse.json({ ok: false, reason: error.message }, { status: 500 });
    }

    return NextResponse.json({ ok: true, rate24kPer10g: rate });
  } catch (err) {
    console.error('update-gold-rate cron: unexpected error', err);
    return NextResponse.json({ ok: false, reason: String(err) }, { status: 500 });
  }
}

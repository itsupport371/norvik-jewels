import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { fetchSpotRateFromApi } from '@/lib/gold-rate';

// Admin's own "Refresh Now" button on /admin/settings (6 Dec 2026) —
// components/admin-gold-rate-panel.tsx calls this instead of waiting for
// the next scheduled run (app/api/cron/update-gold-rate/route.ts).
//
// Unlike the cron route, this one DOES have a real logged-in session (the
// admin's own browser cookie), so it's gated the exact same way every other
// admin-only route/page in this project is — same ADMIN_EMAILS allow-list
// check as lib/supabase/middleware.ts — rather than needing the cron's
// secret-based workaround. The actual database write below goes through
// `createClient()` (cookie-based), so it runs AS the admin's own session —
// the existing "Admins can update app settings" RLS policy
// (supabase/migrations/0010_gold_rate_settings.sql) is what allows it, not
// a special bypass.
export async function POST() {
  const supabase = createClient();
  const { data: userData } = await supabase.auth.getUser();

  const adminEmails = (process.env.ADMIN_EMAILS ?? '')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  const isAdmin = Boolean(userData.user?.email && adminEmails.includes(userData.user.email.toLowerCase()));

  if (!isAdmin) {
    return NextResponse.json({ ok: false, reason: 'unauthorized' }, { status: 401 });
  }

  const rate = await fetchSpotRateFromApi();
  if (rate === null) {
    return NextResponse.json({ ok: false, reason: 'fetch_or_parse_failed' }, { status: 502 });
  }

  const { error } = await supabase
    .from('app_settings')
    .update({ gold_rate_24k_per_10g: rate, gold_rate_updated_at: new Date().toISOString(), gold_rate_source: 'api' })
    .eq('id', 1);

  if (error) {
    console.error('refresh-gold-rate: update failed', error);
    return NextResponse.json({ ok: false, reason: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true, rate24kPer10g: rate });
}

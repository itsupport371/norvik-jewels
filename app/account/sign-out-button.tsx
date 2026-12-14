'use client';

import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

export default function SignOutButton() {
  const router = useRouter();

  async function handleSignOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push('/login');
    router.refresh();
  }

  return (
    <button
      onClick={handleSignOut}
      className="border border-line px-5 py-3 text-[13px] font-medium uppercase leading-[1.2] tracking-[0.08em] text-ink transition-colors hover:border-gold sm:text-[14px]"
    >
      Sign out
    </button>
  );
}

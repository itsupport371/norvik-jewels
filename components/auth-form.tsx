'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

type Mode = 'login' | 'signup';

const GOOGLE_ICON = (
  <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
    <path
      fill="#4285F4"
      d="M23.52 12.27c0-.85-.08-1.67-.22-2.45H12v4.64h6.47a5.53 5.53 0 0 1-2.4 3.63v3h3.87c2.27-2.09 3.58-5.17 3.58-8.82z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.24 0 5.96-1.07 7.94-2.9l-3.87-3.02c-1.08.72-2.46 1.15-4.07 1.15-3.13 0-5.78-2.11-6.73-4.95H1.27v3.11A12 12 0 0 0 12 24z"
    />
    <path
      fill="#FBBC05"
      d="M5.27 14.28A7.2 7.2 0 0 1 4.89 12c0-.79.14-1.56.38-2.28V6.61H1.27A12 12 0 0 0 0 12c0 1.94.46 3.77 1.27 5.39l4-3.11z"
    />
    <path
      fill="#EA4335"
      d="M12 4.77c1.76 0 3.34.6 4.58 1.79l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.27 6.61l4 3.11C6.22 6.88 8.87 4.77 12 4.77z"
    />
  </svg>
);

const FACEBOOK_ICON = (
  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="#1877F2" aria-hidden="true">
    <path d="M24 12.07C24 5.4 18.6 0 12 0S0 5.4 0 12.07C0 18.1 4.39 23.09 10.13 24v-8.44H7.08v-3.49h3.05V9.41c0-3.02 1.79-4.69 4.53-4.69 1.31 0 2.68.24 2.68.24v2.97h-1.51c-1.49 0-1.96.93-1.96 1.89v2.25h3.33l-.53 3.49h-2.8V24C19.61 23.09 24 18.1 24 12.07z" />
  </svg>
);

export default function AuthForm({ mode }: { mode: Mode }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get('redirect') ?? '/';

  // Phone/OTP is built but hidden until Twilio (SMS provider) is configured.
  // Flip this to true to bring the Phone tab back — the rest of the logic
  // below is untouched and ready to go.
  const PHONE_AUTH_ENABLED = false;

  const [tab, setTab] = useState<'email' | 'phone'>('email');
  const [agreed, setAgreed] = useState(false);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // 30 Nov 2026 — "account already exists" / "confirmation mail sent" are
  // both significant account-status messages (not quick field-validation
  // nudges like "enter your email"), so they get a popup instead of the
  // small inline text under the form. See handleEmailSubmit below for why
  // the "already exists" check can't just rely on signUp() returning an
  // error — Supabase deliberately returns a fake success for an existing,
  // confirmed email (anti user-enumeration), so it has to be detected from
  // an empty `identities` array on the returned user instead.
  const [popup, setPopup] = useState<{
    variant: 'exists' | 'confirm';
    title: string;
    message: string;
  } | null>(null);

  function requireAgreement() {
    if (!agreed) {
      setError('Accept the Terms and Privacy Policy to continue.');
      return false;
    }
    return true;
  }

  // ---------- Email + password ----------
  async function handleEmailSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    if (!requireAgreement()) return;

    if (mode === 'signup' && !name.trim()) {
      setError('Enter your name.');
      return;
    }
    if (!email.trim() || password.length < (mode === 'signup' ? 8 : 1)) {
      setError(
        mode === 'signup'
          ? 'Enter a valid email and a password of at least 8 characters.'
          : 'Enter your email and password.'
      );
      return;
    }

    setLoading(true);
    const supabase = createClient();

    if (mode === 'signup') {
      const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: { full_name: name.trim() },
          emailRedirectTo: `${window.location.origin}/auth/callback?redirect=/account`,
        },
      });
      setLoading(false);

      if (signUpError) {
        if (signUpError.message.toLowerCase().includes('already registered')) {
          setPopup({
            variant: 'exists',
            title: 'Account already exists',
            message: `An account already exists with ${email.trim()}. Please sign in instead.`,
          });
        } else {
          setError(signUpError.message);
        }
        return;
      }

      // Supabase doesn't raise an error for signUp() on an email that's
      // already registered and confirmed — it returns a normal-looking
      // success with no session, and the only tell is an empty
      // `identities` array on the returned user. Without this check, a
      // repeat signup attempt was wrongly showing "confirmation link sent"
      // for an account that already exists.
      const alreadyExists = (signUpData.user?.identities?.length ?? 0) === 0;
      if (alreadyExists) {
        setPopup({
          variant: 'exists',
          title: 'Account already exists',
          message: `An account already exists with ${email.trim()}. Please sign in instead.`,
        });
      } else {
        setPopup({
          variant: 'confirm',
          title: 'Confirm your email',
          message: `We sent a confirmation link to ${email.trim()}.`,
        });
      }
    } else {
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      setLoading(false);
      if (signInError) {
        setError(
          signInError.message === 'Invalid login credentials'
            ? 'Incorrect email or password.'
            : signInError.message
        );
        return;
      }
      router.push(redirectTo);
      router.refresh();
    }
  }

  // ---------- Phone + OTP ----------
  async function handleSendOtp(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    if (!requireAgreement()) return;

    if (!/^\+?[0-9]{10,15}$/.test(phone.trim())) {
      setError('Enter a valid phone number with country code, e.g. +91XXXXXXXXXX.');
      return;
    }

    setLoading(true);
    const supabase = createClient();
    const { error: otpError } = await supabase.auth.signInWithOtp({
      phone: phone.trim(),
    });
    setLoading(false);

    if (otpError) {
      setError(otpError.message);
      return;
    }
    setOtpSent(true);
    setNotice(`Enter the code sent to ${phone.trim()}.`);
  }

  async function handleVerifyOtp(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (!otp.trim() || otp.trim().length < 4) {
      setError('Enter the code you received.');
      return;
    }

    setLoading(true);
    const supabase = createClient();
    const { error: verifyError } = await supabase.auth.verifyOtp({
      phone: phone.trim(),
      token: otp.trim(),
      type: 'sms',
    });
    setLoading(false);

    if (verifyError) {
      setError(verifyError.message);
      return;
    }
    router.push(redirectTo);
    router.refresh();
  }

  // ---------- OAuth ----------
  async function handleOAuth(provider: 'google' | 'facebook') {
    setError(null);
    if (!requireAgreement()) return;

    const supabase = createClient();
    await supabase.auth.signInWithOAuth({
      provider,
      options: {
        redirectTo: `${window.location.origin}/auth/callback?redirect=${redirectTo}`,
      },
    });
  }

  const heading = mode === 'login' ? 'Sign in' : 'Create an account';

  return (
    <div className="w-full max-w-sm">
      <h1 className="text-center font-display text-[31px] font-semibold leading-[1.05] tracking-[-0.01em] text-white sm:text-[37px]">{heading}</h1>
      {/* Brief row 124 ("Sign in") — 2 Nov 2026 content recheck. Login mode
          only; signup already has its own "Create an account" heading
          doing the same job. */}
      {mode === 'login' && (
        <p className="mt-2 text-center text-[16px] leading-[1.5] text-white/70">
          Welcome to Norvik. Sign in to view your orders and saved pieces.
        </p>
      )}
      <p className="mt-2 text-center text-[15px] font-medium leading-[1.6] text-white/80">
        {mode === 'login' ? (
          <>
            New here?{' '}
            <Link href="/signup" className="font-semibold text-white underline decoration-antiquegold underline-offset-4 hover:text-antiquegold">
              Create an account
            </Link>
          </>
        ) : (
          <>
            Already have one?{' '}
            <Link href="/login" className="font-semibold text-white underline decoration-antiquegold underline-offset-4 hover:text-antiquegold">
              Sign in
            </Link>
          </>
        )}
      </p>

      {/* Email / Phone tabs — Phone hidden until Twilio is configured */}
      {PHONE_AUTH_ENABLED && (
        <div className="mt-6 flex border border-white/25">
          <button
            type="button"
            onClick={() => {
              setTab('email');
              setError(null);
              setNotice(null);
            }}
            className={`flex-1 py-2.5 text-[13px] font-medium uppercase leading-[1.2] tracking-[0.08em] transition-colors sm:text-[14px] ${
              tab === 'email' ? 'bg-antiquegold text-inknavy' : 'bg-transparent text-white/70'
            }`}
          >
            Email
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('phone');
              setError(null);
              setNotice(null);
            }}
            className={`flex-1 py-2.5 text-[13px] font-medium uppercase leading-[1.2] tracking-[0.08em] transition-colors sm:text-[14px] ${
              tab === 'phone' ? 'bg-antiquegold text-inknavy' : 'bg-transparent text-white/70'
            }`}
          >
            Phone
          </button>
        </div>
      )}

      {(!PHONE_AUTH_ENABLED || tab === 'email') ? (
        <form
          onSubmit={handleEmailSubmit}
          className={`space-y-4 ${PHONE_AUTH_ENABLED ? 'mt-5' : 'mt-7'}`}
        >
          {mode === 'signup' && (
            <div>
              <label htmlFor="name" className="mb-1.5 block text-[14px] font-semibold uppercase leading-[1.2] tracking-[0.14em] text-antiquegold sm:text-[15px]">
                Full name
              </label>
              <input
                id="name"
                type="text"
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter username"
                className="w-full border-b-2 border-white/50 bg-transparent px-0 py-2.5 text-base font-medium text-white outline-none transition-colors placeholder:font-normal placeholder:text-white/50 focus:border-antiquegold sm:text-sm"
              />
            </div>
          )}

          <div>
            <label htmlFor="email" className="mb-1.5 block text-[14px] font-semibold uppercase leading-[1.2] tracking-[0.14em] text-antiquegold sm:text-[15px]">
              Email
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="w-full border-b-2 border-white/50 bg-transparent px-0 py-2.5 text-base font-medium text-white outline-none transition-colors placeholder:font-normal placeholder:text-white/50 focus:border-antiquegold sm:text-sm"
            />
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label htmlFor="password" className="block text-[14px] font-semibold uppercase leading-[1.2] tracking-[0.14em] text-antiquegold sm:text-[15px]">
                Password
              </label>
              {mode === 'login' && (
                <Link href="/reset-password" className="text-[14px] font-medium leading-[1.35] text-white/70 underline underline-offset-4 hover:text-antiquegold">
                  Forgot?
                </Link>
              )}
            </div>
            <input
              id="password"
              type="password"
              autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={mode === 'signup' ? 'At least 8 characters' : '••••••••'}
              className="w-full border-b-2 border-white/50 bg-transparent px-0 py-2.5 text-base font-medium text-white outline-none transition-colors placeholder:font-normal placeholder:text-white/50 focus:border-antiquegold sm:text-sm"
            />
          </div>

          <TermsCheckbox agreed={agreed} setAgreed={setAgreed} />

          {error && <p className="text-[15px] font-medium leading-[1.5] text-red-300" role="alert">{error}</p>}

          <button
            type="submit"
            disabled={loading || !agreed}
            className="w-full bg-antiquegold py-3.5 text-[13px] font-bold uppercase leading-[1.2] tracking-[0.08em] text-inknavy transition-colors hover:bg-champagnegold disabled:cursor-not-allowed disabled:bg-white/15 disabled:text-white/40 sm:text-[14px]"
          >
            {loading ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'}
          </button>
        </form>
      ) : (
        <div className="mt-5 space-y-4">
          {!otpSent ? (
            <form onSubmit={handleSendOtp} className="space-y-4">
              <div>
                <label htmlFor="phone" className="mb-1.5 block text-[14px] font-semibold uppercase leading-[1.2] tracking-[0.14em] text-antiquegold sm:text-[15px]">
                  Phone number
                </label>
                <input
                  id="phone"
                  type="tel"
                  autoComplete="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full border-b-2 border-white/50 bg-transparent px-0 py-2.5 text-base font-medium text-white outline-none transition-colors placeholder:font-normal placeholder:text-white/50 focus:border-antiquegold sm:text-sm"
                />
              </div>

              <TermsCheckbox agreed={agreed} setAgreed={setAgreed} />

              {error && <p className="text-[15px] font-medium leading-[1.5] text-red-300" role="alert">{error}</p>}

              <button
                type="submit"
                disabled={loading || !agreed}
                className="w-full bg-antiquegold py-3.5 text-[13px] font-bold uppercase leading-[1.2] tracking-[0.08em] text-inknavy transition-colors hover:bg-champagnegold disabled:cursor-not-allowed disabled:bg-white/15 disabled:text-white/40 sm:text-[14px]"
              >
                {loading ? 'Sending…' : 'Send OTP'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <div>
                <label htmlFor="otp" className="mb-1.5 block text-[14px] font-semibold uppercase leading-[1.2] tracking-[0.14em] text-antiquegold sm:text-[15px]">
                  Enter OTP
                </label>
                <input
                  id="otp"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  placeholder="6-digit code"
                  className="w-full border-b-2 border-white/50 bg-transparent px-0 py-2.5 text-center text-lg font-semibold tracking-[0.3em] text-white outline-none transition-colors focus:border-antiquegold"
                />
              </div>

              {notice && <p className="text-[15px] font-medium leading-[1.5] text-white/90">{notice}</p>}
              {error && <p className="text-[15px] font-medium leading-[1.5] text-red-300" role="alert">{error}</p>}

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-antiquegold py-3.5 text-[13px] font-bold uppercase leading-[1.2] tracking-[0.08em] text-inknavy transition-colors hover:bg-champagnegold disabled:opacity-50 sm:text-[14px]"
              >
                {loading ? 'Verifying…' : 'Verify and continue'}
              </button>

              <button
                type="button"
                onClick={() => {
                  setOtpSent(false);
                  setOtp('');
                  setNotice(null);
                }}
                className="w-full text-[13px] font-semibold uppercase leading-[1.2] tracking-[0.08em] text-white/70 underline underline-offset-4 hover:text-antiquegold sm:text-[14px]"
              >
                Use a different number
              </button>
            </form>
          )}
        </div>
      )}

      <div className="my-5 flex items-center gap-3">
        <span className="h-px flex-1 bg-white/35" />
        <span className="text-[14px] font-semibold uppercase leading-[1.2] tracking-[0.14em] text-antiquegold sm:text-[15px]">Or continue with</span>
        <span className="h-px flex-1 bg-white/35" />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => handleOAuth('google')}
          // Unlike the primary Sign in/Create account button, these stay
          // active from the moment the page loads — they're not gated on
          // the Terms checkbox the way the main submit button is. Clicking
          // without agreeing still surfaces the "accept terms" error via
          // requireAgreement() inside handleOAuth, it just isn't visually
          // greyed out beforehand.
          className="flex items-center justify-center gap-2 border border-transparent bg-antiquegold py-3 text-[13px] font-bold uppercase leading-[1.2] tracking-[0.08em] text-inknavy transition-colors hover:bg-champagnegold sm:text-[14px]"
        >
          {GOOGLE_ICON}
          Google
        </button>
        <button
          type="button"
          onClick={() => handleOAuth('facebook')}
          className="flex items-center justify-center gap-2 border border-transparent bg-antiquegold py-3 text-[13px] font-bold uppercase leading-[1.2] tracking-[0.08em] text-inknavy transition-colors hover:bg-champagnegold sm:text-[14px]"
        >
          {FACEBOOK_ICON}
          Facebook
        </button>
      </div>

      {popup && (
        <AuthMessagePopup
          variant={popup.variant}
          title={popup.title}
          message={popup.message}
          onClose={() => setPopup(null)}
          onSignIn={() => {
            setPopup(null);
            router.push(`/login${redirectTo !== '/' ? `?redirect=${redirectTo}` : ''}`);
          }}
        />
      )}
    </div>
  );
}

// 30 Nov 2026 — popup for the two account-status messages (account already
// exists / confirmation email sent) that used to be small inline text under
// the form. A plain fixed overlay + centered card, in the same dark/gold
// palette as the rest of the auth screen, closable by the X, the backdrop,
// or Escape.
function AuthMessagePopup({
  variant,
  title,
  message,
  onClose,
  onSignIn,
}: {
  variant: 'exists' | 'confirm';
  title: string;
  message: string;
  onClose: () => void;
  onSignIn: () => void;
}) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-popup-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-deepmidnight/80 px-6"
      onClick={onClose}
      onKeyDown={(e) => {
        if (e.key === 'Escape') onClose();
      }}
    >
      <div
        className="relative w-full max-w-sm border border-antiquegold/40 bg-midnight p-7 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-4 top-4 text-lg leading-none text-white/50 hover:text-white"
        >
          ×
        </button>

        <p className="text-[14px] font-semibold uppercase leading-[1.2] tracking-[0.14em] text-antiquegold">
          {variant === 'exists' ? 'Already registered' : 'Check your inbox'}
        </p>
        <h2 id="auth-popup-title" className="font-display mt-2 text-[22px] font-medium leading-[1.15] text-white">
          {title}
        </h2>
        <p className="mt-3 text-[16px] leading-[1.6] text-white/80">{message}</p>

        <div className="mt-6 flex gap-3">
          {variant === 'exists' ? (
            <>
              <button
                type="button"
                onClick={onSignIn}
                className="flex-1 bg-antiquegold py-2.5 text-[13px] font-bold uppercase leading-[1.2] tracking-[0.08em] text-inknavy transition-colors hover:bg-champagnegold"
              >
                Sign in
              </button>
              <button
                type="button"
                onClick={onClose}
                className="flex-1 border border-white/30 py-2.5 text-[13px] font-semibold uppercase leading-[1.2] tracking-[0.08em] text-white/80 hover:text-white"
              >
                Close
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-antiquegold py-2.5 text-[13px] font-bold uppercase leading-[1.2] tracking-[0.08em] text-inknavy transition-colors hover:bg-champagnegold"
            >
              Got it
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function TermsCheckbox({
  agreed,
  setAgreed,
}: {
  agreed: boolean;
  setAgreed: (v: boolean) => void;
}) {
  return (
    <label className="flex cursor-pointer items-start gap-2.5 text-[12.5px] font-medium leading-[1.35] text-white/80">
      <input
        type="checkbox"
        checked={agreed}
        onChange={(e) => setAgreed(e.target.checked)}
        className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer border-white/55 accent-antiquegold"
      />
      <span>
        I agree to NORVIK JEWELS&apos;{' '}
        <Link href="/policies/terms" className="font-semibold text-white underline decoration-antiquegold underline-offset-4 hover:text-antiquegold">
          Terms
        </Link>{' '}
        and{' '}
        <Link href="/policies/privacy" className="font-semibold text-white underline decoration-antiquegold underline-offset-4 hover:text-antiquegold">
          Privacy Policy
        </Link>
        .
      </span>
    </label>
  );
}

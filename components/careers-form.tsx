'use client';

import { useState, type FormEvent } from 'react';
import { createClient } from '@/lib/supabase/client';

// Careers page form (28 Dec 2026) — same pattern as components/
// contact-form.tsx and components/bespoke-form.tsx: writes straight to the
// career_applications table (see
// supabase/migrations/0013_career_applications.sql) via the browser
// Supabase client, no email service or ATS configured — this is where a
// submitted application actually lands, read by the admin straight from
// Supabase. No resume file upload (see that migration's own comment for
// why) — a plain link field instead.
export default function CareersForm() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [position, setPosition] = useState('');
  const [experience, setExperience] = useState('');
  const [resumeLink, setResumeLink] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (!name.trim() || !email.trim() || !position.trim()) {
      setError('Please fill in your name, email, and the position you are applying for.');
      return;
    }

    setSubmitting(true);
    const supabase = createClient();
    const { error: insertError } = await supabase.from('career_applications').insert({
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim() || null,
      position: position.trim(),
      experience: experience.trim() || null,
      resume_link: resumeLink.trim() || null,
      message: message.trim() || null,
    });
    setSubmitting(false);

    if (insertError) {
      setError('Something went wrong — please try again, or email us directly at info@norvikjewels.com.');
      return;
    }

    setSent(true);
    setName('');
    setEmail('');
    setPhone('');
    setPosition('');
    setExperience('');
    setResumeLink('');
    setMessage('');
  }

  if (sent) {
    return (
      <div className="border border-line bg-softwhite px-6 py-10 text-center">
        <p className="font-display text-xl text-ink">Application received</p>
        <p className="mt-2 text-[16px] leading-[1.6] text-charcoal">
          Thank you for your interest in Norvik Jewels. Our team will review your
          application and reach out if there is a fit.
        </p>
        <button
          onClick={() => setSent(false)}
          className="mt-5 text-[13px] font-medium uppercase leading-[1.2] tracking-[0.08em] text-antiquegold underline underline-offset-4"
        >
          Submit another application
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-[14px] font-semibold uppercase leading-[1.2] tracking-[0.14em] text-antiquegold sm:text-[15px]">
            Name
          </label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="w-full border border-line bg-ivory px-4 py-3 text-base text-ink outline-none focus:border-ink sm:text-sm"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-[14px] font-semibold uppercase leading-[1.2] tracking-[0.14em] text-antiquegold sm:text-[15px]">
            Email
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full border border-line bg-ivory px-4 py-3 text-base text-ink outline-none focus:border-ink sm:text-sm"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-[14px] font-semibold uppercase leading-[1.2] tracking-[0.14em] text-antiquegold sm:text-[15px]">
            Phone (optional)
          </label>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+91 98765 43210"
            className="w-full border border-line bg-ivory px-4 py-3 text-base text-ink outline-none focus:border-ink sm:text-sm"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-[14px] font-semibold uppercase leading-[1.2] tracking-[0.14em] text-antiquegold sm:text-[15px]">
            Position applying for
          </label>
          <input
            value={position}
            onChange={(e) => setPosition(e.target.value)}
            required
            placeholder="e.g. Jewellery Designer"
            className="w-full border border-line bg-ivory px-4 py-3 text-base text-ink outline-none focus:border-ink sm:text-sm"
          />
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-[14px] font-semibold uppercase leading-[1.2] tracking-[0.14em] text-antiquegold sm:text-[15px]">
          Relevant experience (optional)
        </label>
        <input
          value={experience}
          onChange={(e) => setExperience(e.target.value)}
          placeholder="e.g. 3 years in jewellery retail"
          className="w-full border border-line bg-ivory px-4 py-3 text-base text-ink outline-none focus:border-ink sm:text-sm"
        />
      </div>

      <div>
        <label className="mb-1.5 block text-[14px] font-semibold uppercase leading-[1.2] tracking-[0.14em] text-antiquegold sm:text-[15px]">
          Resume / portfolio link (optional)
        </label>
        <input
          value={resumeLink}
          onChange={(e) => setResumeLink(e.target.value)}
          placeholder="Google Drive, LinkedIn, or portfolio URL"
          className="w-full border border-line bg-ivory px-4 py-3 text-base text-ink outline-none focus:border-ink sm:text-sm"
        />
      </div>

      <div>
        <label className="mb-1.5 block text-[14px] font-semibold uppercase leading-[1.2] tracking-[0.14em] text-antiquegold sm:text-[15px]">
          Tell us about yourself (optional)
        </label>
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          rows={5}
          placeholder="Why would you like to join Norvik Jewels?"
          className="w-full resize-none border border-line bg-ivory px-4 py-3 text-base text-ink outline-none focus:border-ink sm:text-sm"
        />
      </div>

      {error && <p className="text-[15px] text-red-700">{error}</p>}

      <button
        type="submit"
        disabled={submitting}
        className="w-full bg-antiquegold px-8 py-3.5 text-[13px] font-medium uppercase leading-[1.2] tracking-[0.08em] text-white transition-opacity hover:opacity-90 disabled:opacity-50 sm:w-auto sm:text-[14px]"
      >
        {submitting ? 'Submitting…' : 'Submit Application'}
      </button>
    </form>
  );
}

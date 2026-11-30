import Link from 'next/link';

type Section = {
  heading: string;
  paragraphs?: string[];
  list?: string[];
};

export default function PolicyDocument({
  title,
  lastUpdated,
  sections,
}: {
  title: string;
  lastUpdated: string;
  sections: Section[];
}) {
  return (
    <main className="min-h-screen bg-ivory">
      <div className="mx-auto max-w-2xl px-6 py-16">
        <Link
          href="/"
          className="text-[11px] font-medium uppercase leading-[1.2] tracking-[0.08em] text-muted underline underline-offset-4 sm:text-[12px]"
        >
          ← Back to Norvik Jewels
        </Link>

        <h1 className="font-display mt-8 text-[26px] font-medium leading-[1.05] tracking-[-0.01em] text-ink sm:text-[36px]">
          {title}
        </h1>
        <p className="mt-2 text-[14px] leading-[1.6] text-muted">
          Norvik Jewels Private Limited — Last updated: {lastUpdated}
        </p>
        {/* 30 Nov 2026: content approved by the client (payment/return/
            warranty terms signed off). A handful of facts are still coming
            from the business — those remain visible as [bracketed]
            placeholders inline rather than a blanket "not finalized" notice,
            so it's clear exactly what's still open and everything else is
            final. */}
        <p className="mt-1 text-[12px] leading-[1.35] italic text-muted">
          Approved policy. Details still shown in [brackets] are pending
          confirmation from the business and will be updated once received.
        </p>

        <div className="mt-10 space-y-9">
          {sections.map((s, i) => (
            <section key={i}>
              <h2 className="font-display border-b border-line pb-2 text-lg font-medium leading-[1.05] tracking-[-0.01em] text-ink">
                {s.heading}
              </h2>
              {s.paragraphs?.map((p, j) => (
                <p
                  key={j}
                  className="mt-3 text-[14px] leading-[1.6] text-charcoal sm:text-[15px]"
                >
                  {p}
                </p>
              ))}
              {s.list && (
                <ul className="mt-3 list-disc space-y-1.5 pl-5 text-[14px] leading-[1.6] text-charcoal sm:text-[15px]">
                  {s.list.map((item, k) => (
                    <li key={k}>{item}</li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>

        <div className="mt-14 space-y-2 border-t border-line pt-6">
          <p className="text-[14px] leading-[1.6] text-charcoal">
            Questions? Contact us at{' '}
            <a href="mailto:info@norvikjewels.com" className="underline underline-offset-4">
              info@norvikjewels.com
            </a>{' '}
            or +91 88474 46303.
          </p>
          <p className="text-[12px] leading-[1.35] italic text-muted">
            This document reflects Norvik Jewels Private Limited&apos;s
            approved policy terms. It is not a substitute for advice from a
            qualified lawyer licensed in India.
          </p>
        </div>
      </div>
    </main>
  );
}

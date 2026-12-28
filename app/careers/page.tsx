import SiteHeader from '@/components/site-header';
import SiteFooter from '@/components/site-footer';
import CareersForm from '@/components/careers-form';

// Careers page (28 Dec 2026, client: "career page add and form") — new
// page, following the same shape as /contact and /bespoke (dark hero +
// scandi body + a form that writes straight to its own Supabase table, see
// components/careers-form.tsx and supabase/migrations/0013_career_applications.sql).
// No specific open roles, benefits, or office location are stated anywhere
// on this page — none of that has been confirmed, and the project's own
// convention elsewhere (contact/bespoke pages) is to never invent such
// details. The form itself asks for the position being applied to, so a
// general "send us your application" page works without needing a job list.
export const metadata = {
  title: 'Careers | Norvik Jewels',
  description:
    'Explore careers at Norvik Jewels and send us your application — we would love to hear from people who share our craft and care for gold jewellery.',
};

export default function CareersPage() {
  return (
    <>
      <SiteHeader />
      <main>
        <section className="bg-midnight px-6 py-20 text-center lg:py-28">
          <p className="mb-3 text-[14px] font-semibold uppercase leading-[1.2] tracking-[0.14em] text-antiquegold sm:text-[15px]">
            Careers
          </p>
          <h1 className="font-display mx-auto max-w-2xl text-[33px] font-medium leading-[1.08] tracking-[-0.01em] text-softwhite sm:text-[44px]">
            Join us in crafting gold that stays.
          </h1>
          <p className="mx-auto mt-4 max-w-lg text-[16px] leading-[1.6] text-warmstone sm:text-[17px]">
            We are always glad to hear from people who care about thoughtful
            design and fine craft. Tell us a little about yourself below.
          </p>
        </section>

        <section className="bg-scandi px-6 py-16 text-center lg:px-10 lg:py-20">
          <div className="mx-auto max-w-2xl space-y-4 text-[16px] leading-[1.6] text-inknavy/75 sm:text-[17px]">
            <p>
              Norvik Jewels brings together the calm of Scandinavian design and
              the warmth of Dubai&rsquo;s gold craft. Every piece we make asks for
              care, patience, and an eye for detail — the same qualities we look
              for in the people we work with.
            </p>
            <p>
              We do not always have an open role listed, but we keep every
              application on file and reach out when there is a fit. If that
              sounds like you, we would love to hear from you.
            </p>
          </div>
        </section>

        {/* Application form */}
        <section className="bg-white px-6 py-16 lg:px-10 lg:py-20">
          <div className="mx-auto max-w-2xl">
            <h2 className="font-display mb-6 text-center text-[25px] font-medium leading-[1.1] tracking-[-0.01em] text-inknavy sm:text-[29px]">
              Send Us Your Application
            </h2>
            <CareersForm />
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}

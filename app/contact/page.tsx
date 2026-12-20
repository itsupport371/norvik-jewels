import SiteHeader from '@/components/site-header';
import SiteFooter from '@/components/site-footer';
import ContactForm from '@/components/contact-form';

// Contact page (10 Oct 2026) — the footer's "Contact" link
// (components/site-footer.tsx) pointed at /contact, which didn't exist
// until now (a dead link). Email, phone/WhatsApp, and address below are
// the same real details already used sitewide (app/api/chat/route.ts,
// app/policies/terms/page.tsx, components/chat-widget.tsx) — not new
// ones invented for this page.
//
// 2 Nov 2026 — content recheck against the brief ("Ecommerce_Mann_2"):
// headline/body swapped to the brief's own section 13 copy (row 98-99);
// the old body invented a "1-2 business days" reply-time promise the
// brief explicitly warns against stating unless confirmed (row 97's own
// implementation note) — removed, not replaced with another guess. Studio
// line's "sweden" fixed to "Dubai" (same sitewide typo as the footer).
// Hours / in-person-visit details the brief also asks for (row 100) are
// left off entirely rather than invented — Neha still needs to confirm
// those.
//
// 30 Nov 2026 — entity switched to the real registered company
// (NORVIK JEWELS PRIVATE LIMITED, India) per the client's own policy
// docx; email/phone updated to the now-canonical info@norvikjewels.com
// and the new India support number, replacing the old
// info@norvikgold.com / +971 UAE number used everywhere on this page.
export const metadata = {
  title: 'Contact Norvik Jewels | Client Care',
  description:
    'Contact the Norvik Jewels team for product details, sizing, gift guidance, bespoke enquiries, or help with an order.',
};

export default function ContactPage() {
  return (
    <>
      <SiteHeader />
      <main>
        <section className="bg-midnight px-6 py-20 text-center lg:py-28">
          <p className="mb-3 text-[14px] font-semibold uppercase leading-[1.2] tracking-[0.14em] text-antiquegold sm:text-[15px]">
            Get in Touch
          </p>
          <h1 className="font-display mx-auto max-w-2xl text-[33px] font-medium leading-[1.08] tracking-[-0.01em] text-softwhite sm:text-[44px]">
            We would love to hear what brought you here.
          </h1>
          <p className="mx-auto mt-4 max-w-lg text-[16px] leading-[1.6] text-warmstone sm:text-[17px]">
            A piece that caught your eye. A gift you are trying to find. A
            story you would like to turn into gold. Tell us how we can help.
          </p>
        </section>

        <section className="bg-scandi px-6 py-16 lg:px-10 lg:py-20">
          <div className="mx-auto grid max-w-5xl grid-cols-1 gap-12 lg:grid-cols-[320px_1fr] lg:gap-16">
            {/* Contact details */}
            <div>
              <h2 className="font-display mb-6 text-[22px] font-medium leading-[1.1] tracking-[-0.01em] text-inknavy">
                Contact Details
              </h2>

              <div className="space-y-6">
                <div>
                  <p className="text-[15px] font-semibold uppercase leading-[1.2] tracking-[0.14em] text-antiquegold">
                    Email
                  </p>
                  <a href="mailto:info@norvikjewels.com" className="mt-1 block text-[16px] text-inknavy/80 hover:text-antiquegold">
                    info@norvikjewels.com
                  </a>
                </div>

                <div>
                  <p className="text-[15px] font-semibold uppercase leading-[1.2] tracking-[0.14em] text-antiquegold">
                    Phone / WhatsApp
                  </p>
                  <a href="tel:+918847446303" className="mt-1 block text-[16px] text-inknavy/80 hover:text-antiquegold">
                    +91 88474 46303
                  </a>
                </div>

              </div>
            </div>

            {/* Form */}
            <div>
              <h2 className="font-display mb-6 text-[22px] font-medium leading-[1.1] tracking-[-0.01em] text-inknavy">
                Send a Message
              </h2>
              <ContactForm />
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}

import PolicyDocument from "@/components/policy-document";

// New page (30 Nov 2026) — "Cookie Policy" from the client's docx. This is
// a separate, static policy page from the existing cookie-consent banner
// controls (components/cookie-consent.tsx / cookie-preferences-link.tsx,
// kept as-is) — the footer links to both: "Cookie Policy" here, and the
// existing "Cookie Preferences" control to reopen the consent banner.
// See app/policies/terms/page.tsx's header comment for context.
const sections = [
  {
    heading: "1. Introduction",
    paragraphs: [
      "Norvik Jewels may use cookies and similar technologies on www.norvikjewels.com to support website functionality, security and customer experience.",
    ],
  },
  {
    heading: "2. What Are Cookies?",
    paragraphs: [
      "Cookies are small data files stored on a user's device when visiting a website.",
      "They may help a website remember preferences, maintain sessions and understand how visitors interact with its services.",
    ],
  },
  {
    heading: "3. Categories of Cookies",
    paragraphs: [
      "Essential Cookies — these support necessary functions such as account authentication, shopping bag functionality, checkout, security and fraud prevention.",
      "Functional Cookies — these may remember preferences such as language, region and currency.",
      "Analytics Cookies — where enabled, these help us understand website performance and improve customer experience. None are currently active on the website.",
      "Marketing Cookies — where enabled, these may support relevant advertising, campaign measurement and personalised marketing. None are currently active on the website.",
    ],
  },
  {
    heading: "4. Cookie Consent",
    paragraphs: [
      "Non-essential cookies shall be managed in accordance with applicable consent requirements.",
      "Where legally required, analytics and marketing cookies shall not be activated before valid consent is obtained.",
    ],
  },
  {
    heading: "5. Third-Party Cookies",
    paragraphs: [
      "Authorised third-party service providers may use cookies or similar technologies to support payments, authentication, analytics, advertising and other website services.",
      "Such technologies shall be subject to applicable privacy and consent requirements.",
    ],
  },
  {
    heading: "6. Cookie Duration",
    paragraphs: [
      "Cookies may be session-based or persistent.",
      "Session cookies generally expire when the relevant browser session ends. Persistent cookies remain for a specified duration or until deleted.",
    ],
  },
  {
    heading: "7. Managing Cookie Preferences",
    paragraphs: [
      "Customers may manage cookies through available website consent controls and browser settings.",
      "Customers shall be able to withdraw consent for non-essential cookies where required.",
      "Disabling essential cookies may affect website functionality.",
    ],
  },
  {
    heading: "8. Cookie Register",
    paragraphs: [
      "Information about active non-essential cookies, their providers, purposes and retention periods shall be made available through the website's cookie preference controls where applicable.",
    ],
  },
  {
    heading: "9. Policy Updates",
    paragraphs: [
      "This Cookie Policy may be updated when our website technologies or applicable legal requirements change.",
    ],
  },
  {
    heading: "10. Further Information",
    paragraphs: [
      "For information regarding personal data processing, please refer to the Norvik Jewels Privacy Policy.",
    ],
  },
];

export default function CookiePolicyPage() {
  return (
    <PolicyDocument
      title="Cookie Policy"
      lastUpdated="30 November 2026"
      sections={sections}
    />
  );
}

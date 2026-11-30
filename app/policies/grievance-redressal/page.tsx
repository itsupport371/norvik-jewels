import PolicyDocument from "@/components/policy-document";

// New page (30 Nov 2026) — "Grievance Redressal Policy" from the client's
// docx. Grievance Officer: Kabir Vora (confirmed via chat, 30 Nov 2026).
// Officer email is deliberately the same as the general support email for
// now — the client said a dedicated grievance email alias will be created
// and swapped in later; this is not a placeholder, it's the agreed interim
// value. Officer phone assumed to be the same new support number pending
// confirmation otherwise. See app/policies/terms/page.tsx's header comment.
const sections = [
  {
    heading: "1. Our Commitment",
    paragraphs: [
      "Norvik Jewels is committed to providing transparent, professional and accessible customer support.",
      "We aim to resolve customer concerns fairly and within applicable regulatory timelines.",
    ],
  },
  {
    heading: "2. Scope",
    paragraphs: ["Customers may raise grievances relating to:"],
    list: [
      "Orders and payments",
      "Product quality and authenticity",
      "Shipping and delivery",
      "Returns, refunds and cancellations",
      "Warranty and after-sales services",
      "Customised and bespoke orders",
      "Privacy and personal data protection",
      "Website functionality",
      "Other concerns relating to our products or services",
    ],
  },
  {
    heading: "3. Submitting a Grievance",
    paragraphs: [
      "Customers may submit grievances through the official customer support channels published on www.norvikjewels.com.",
      "Customers are encouraged to provide their name, contact information, order reference, description of the concern and relevant supporting documentation.",
    ],
  },
  {
    heading: "4. Acknowledgement",
    paragraphs: [
      "Norvik Jewels shall acknowledge consumer grievances within 48 hours of receipt, or earlier where required by applicable law.",
    ],
  },
  {
    heading: "5. Resolution Timeline",
    paragraphs: [
      "We aim to resolve consumer grievances within one month from receipt, or within any shorter period required by applicable law.",
      "Privacy-related grievances shall be handled within the timelines prescribed by applicable data protection laws.",
    ],
  },
  {
    heading: "6. Escalation",
    paragraphs: [
      "Where a customer is dissatisfied with the initial resolution, the grievance may be escalated to the designated Grievance Officer.",
    ],
  },
  {
    heading: "7. Grievance Officer",
    list: [
      "Name: Kabir Vora",
      "Designation: Grievance Officer",
      "Email: info@norvikjewels.com",
      "Telephone: +91 88474 46303",
      "Company: NORVIK JEWELS PRIVATE LIMITED",
      "Address: FLNO B/1201, SNO 340/3, Pebbles, Patilnagar, Bavdhan, Haveli, Pune – 411021, Maharashtra, India",
    ],
  },
  {
    heading: "8. Confidentiality",
    paragraphs: [
      "Customer grievances and supporting information shall be handled confidentially and processed only for legitimate grievance resolution, compliance and related purposes.",
    ],
  },
  {
    heading: "9. External Dispute Resolution",
    paragraphs: [
      "Customers retain the right to approach competent consumer protection authorities, consumer commissions, courts and other statutory dispute resolution mechanisms.",
      "International customers may exercise applicable mandatory rights in their respective jurisdictions.",
    ],
  },
  {
    heading: "10. Non-Retaliation",
    paragraphs: [
      "Norvik Jewels shall not unfairly discriminate against customers for raising genuine grievances or exercising their lawful consumer or privacy rights.",
    ],
  },
];

export default function GrievanceRedressalPage() {
  return (
    <PolicyDocument
      title="Grievance Redressal Policy"
      lastUpdated="30 November 2026"
      sections={sections}
    />
  );
}

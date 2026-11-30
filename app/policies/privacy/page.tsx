import PolicyDocument from "@/components/policy-document";

// Rewritten 30 Nov 2026 — see app/policies/terms/page.tsx's header comment
// for context (client-supplied docx, real India entity, approved terms).
const sections = [
  {
    heading: "1. Our Commitment to Privacy",
    paragraphs: [
      "NORVIK JEWELS PRIVATE LIMITED, operating under the brand Norvik Jewels, respects the privacy of its customers and is committed to protecting personal information.",
      "This Privacy Policy explains how we collect, process, use, disclose, retain and protect personal data when customers interact with www.norvikjewels.com.",
    ],
  },
  {
    heading: "2. Information We Collect",
    paragraphs: ["Depending on the services used, we may collect:"],
    list: [
      "Name, email address and telephone number",
      "Billing and shipping addresses",
      "Account and authentication information",
      "Order history and transaction references",
      "Jewellery preferences, measurements and customisation requirements",
      "Photographs or reference designs voluntarily submitted by customers",
      "Customer support communications",
      "IP address, browser information, device information and website usage data",
      "Information required for customs, identity verification or regulatory compliance",
    ],
  },
  {
    heading: "3. Purpose of Data Processing",
    paragraphs: ["Personal information may be processed to:"],
    list: [
      "Create and manage customer accounts",
      "Process payments and fulfil orders",
      "Provide personalised jewellery consultations",
      "Arrange domestic and international deliveries",
      "Provide customer support and after-sales services",
      "Prevent fraud and protect website security",
      "Improve website functionality and customer experience",
      "Comply with applicable taxation, customs and regulatory requirements",
      "Send promotional communications where legally permitted",
    ],
  },
  {
    heading: "4. Legal Basis for Processing",
    paragraphs: [
      "We process personal data in accordance with applicable Indian data protection laws, including the Digital Personal Data Protection Act, 2023, and applicable rules to the extent in force.",
      "Where required, processing shall be based on valid consent or another ground permitted under applicable law.",
      "Additional mandatory privacy protections may apply to international customers depending on their jurisdiction.",
    ],
  },
  {
    heading: "5. Third-Party Service Providers",
    paragraphs: ["Personal information may be shared with authorised service providers supporting:"],
    list: [
      "Website hosting and infrastructure",
      "Database and authentication services",
      "Payment processing",
      "Shipping, logistics and customs clearance",
      "Customer communication and support",
      "Analytics and marketing, where permitted — none currently integrated on the website",
      "Fraud prevention and regulatory compliance",
    ],
  },
  {
    heading: "6. International Data Transfers",
    paragraphs: [
      "As Norvik Jewels operates internationally, personal information may be processed in India or other countries where authorised service providers operate.",
      "International transfers shall be subject to applicable legal requirements and appropriate safeguards.",
    ],
  },
  {
    heading: "7. Marketing Communications",
    paragraphs: [
      "Customers may receive promotional communications where they have provided consent or where otherwise permitted by applicable law.",
      "Customers may unsubscribe or withdraw marketing consent at any time.",
      "Essential communications relating to orders, payments, security and legal obligations may continue where necessary.",
    ],
  },
  {
    heading: "8. Data Retention",
    paragraphs: [
      "Personal data shall be retained only for as long as reasonably necessary to fulfil the purposes for which it was collected, comply with legal obligations, resolve disputes and maintain necessary transaction records.",
      "Data that is no longer required shall be deleted or anonymised, subject to applicable legal requirements.",
    ],
  },
  {
    heading: "9. Data Security",
    paragraphs: [
      "Norvik Jewels shall maintain reasonable technical and organisational safeguards designed to protect personal information against unauthorised access, disclosure, alteration or loss.",
      "No online system can guarantee absolute security.",
      "Where legally required, affected individuals and relevant authorities shall be notified of qualifying personal data breaches.",
    ],
  },
  {
    heading: "10. Customer Privacy Rights",
    paragraphs: ["Subject to applicable law, customers may have the right to:"],
    list: [
      "Access information about their personal data",
      "Correct or update inaccurate information",
      "Request deletion of eligible personal data",
      "Withdraw consent",
      "Seek grievance redressal",
      "Nominate another individual to exercise applicable rights in prescribed circumstances",
      "Request portability, restriction or objection where such rights apply",
    ],
  },
  {
    heading: "11. Children's Privacy",
    paragraphs: [
      "Our website is intended for individuals aged 18 years or older.",
      "We do not knowingly collect personal information from children without any consent or safeguards required by applicable law.",
    ],
  },
  {
    heading: "12. Cookies",
    paragraphs: [
      "Our website may use cookies and similar technologies for authentication, security, preferences, analytics and permitted marketing purposes.",
      "Further information is available in our Cookie Policy.",
    ],
  },
  {
    heading: "13. Sale of Personal Information",
    paragraphs: [
      "Norvik Jewels does not sell customers' personal information for monetary consideration.",
      "Any advertising-related data sharing shall be disclosed and managed in accordance with applicable privacy requirements.",
    ],
  },
  {
    heading: "14. Policy Updates",
    paragraphs: [
      "This Privacy Policy may be updated periodically. Material changes shall be communicated where required by applicable law.",
    ],
  },
  {
    heading: "15. Data Controller and Contact",
    list: [
      "NORVIK JEWELS PRIVATE LIMITED",
      "CIN: U47733PN2026PTC262332",
      "Pune, Maharashtra, India",
    ],
    paragraphs: [
      "Privacy-related requests may be submitted through the official contact details and Grievance Redressal Policy published on www.norvikjewels.com.",
    ],
  },
];

export default function PrivacyPage() {
  return (
    <PolicyDocument
      title="Privacy Policy"
      lastUpdated="30 November 2026"
      sections={sections}
    />
  );
}

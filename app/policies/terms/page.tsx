import PolicyDocument from "@/components/policy-document";

// Rewritten 30 Nov 2026 — replaces the earlier UAE-based draft entirely.
// Content comes from the client-supplied "Norvik_Jewels_Policies.docx"
// (a lawyer-drafted set of 9 policies), confirmed via chat to be the real
// registered entity (NORVIK JEWELS PRIVATE LIMITED, India — not the old
// Dubai/UAE placeholder company info). Payment/return/warranty terms were
// explicitly approved by the client as proposed. Still-open items (GSTIN,
// payment gateway name, shipping partner names) are left as [bracketed]
// placeholders exactly where the business said they're still pending —
// everything else here is final approved text, not a guess.
const sections = [
  {
    heading: "1. Introduction",
    paragraphs: [
      'Welcome to Norvik Jewels. These Terms & Conditions govern your access to and use of www.norvikjewels.com, including its products, services, design consultations and online shopping facilities.',
      "The website is owned and operated by NORVIK JEWELS PRIVATE LIMITED, a company incorporated under the Companies Act, 2013, in India.",
      "By accessing our website or placing an order, you agree to these Terms & Conditions to the extent applicable.",
    ],
  },
  {
    heading: "2. Company Information",
    list: [
      "Legal Name: NORVIK JEWELS PRIVATE LIMITED",
      "Brand Name: Norvik Jewels",
      "CIN: U47733PN2026PTC262332",
      "Incorporation Date: 6 November 2026",
      "GSTIN: [To be added]",
      "Company Address: FLNO B/1201, SNO 340/3, Pebbles, Patilnagar, Bavdhan, Haveli, Pune – 411021, Maharashtra, India",
      "Website: www.norvikjewels.com",
      "Contact email: info@norvikjewels.com",
      "Contact phone: +91 88474 46303",
    ],
  },
  {
    heading: "3. Eligibility",
    paragraphs: [
      "Customers must be at least 18 years of age and legally capable of entering into a binding contract to independently place an order.",
      "Customers are responsible for providing accurate account, billing, contact and shipping information.",
    ],
  },
  {
    heading: "4. Products and Authenticity",
    paragraphs: [
      "Norvik Jewels offers fine jewellery, ready-to-wear collections, customised jewellery and bespoke design services.",
      "Metal purity, gemstone, natural & lab grown diamonds, Swarovski zirconia specifications, certification and other material characteristics shall be disclosed in the respective product description or order confirmation.",
      "Minor variations in colour, dimensions, finish and weight may occur due to craftsmanship, natural gemstone, natural & lab grown diamonds, Swarovski zirconia characteristics and screen settings. Such variations shall not excuse material discrepancies from the agreed specifications.",
    ],
  },
  {
    heading: "5. Pricing and Currency",
    paragraphs: [
      "Prices may be displayed in Indian Rupees (INR) or supported international currencies.",
      "Jewellery prices are influenced by prevailing precious metal prices, gemstone, natural & lab grown diamonds, Swarovski zirconia values, craftsmanship, applicable taxes and other charges.",
      "Currency conversion rates and international transaction charges may vary depending on the customer's payment provider.",
      "The applicable product price, taxes and charges collected by Norvik Jewels shall be disclosed before order confirmation.",
      "Confirmed order prices shall not be altered without the customer's agreement, except where legally permitted.",
    ],
  },
  {
    heading: "6. Orders and Acceptance",
    paragraphs: [
      "An order acknowledgement does not necessarily constitute final acceptance.",
      "Orders are subject to product availability, successful payment verification, shipping eligibility and applicable regulatory requirements.",
      "If Norvik Jewels cannot fulfil an order, the customer shall be informed and any applicable payment shall be refunded.",
    ],
  },
  {
    heading: "7. Payments",
    paragraphs: [
      "Payments shall be processed through authorised payment channels designated by NORVIK JEWELS PRIVATE LIMITED in India, currently [payment gateway name — to be confirmed].",
      "Ready-to-wear jewellery requires full payment before dispatch.",
      "Bespoke and customised jewellery ordinarily requires a 50% advance, with the remaining balance payable before dispatch, unless otherwise agreed in writing.",
      "Norvik Jewels does not intend to store customers' complete payment card details on its own systems.",
    ],
  },
  {
    heading: "8. International Orders",
    paragraphs: [
      "Norvik Jewels serves customers internationally, subject to shipping availability, applicable export and import regulations, payment restrictions and destination-specific laws.",
      "Customers may be responsible for applicable customs duties, import taxes and clearance charges unless otherwise specified at checkout.",
    ],
  },
  {
    heading: "9. Shipping, Returns and Warranty",
    paragraphs: [
      "All orders are subject to our Shipping & Delivery Policy, Return, Refund & Cancellation Policy, Warranty & Jewellery Care Policy and, where applicable, Customisation & Bespoke Order Policy.",
      "These policies form part of the applicable purchase terms.",
    ],
  },
  {
    heading: "10. Intellectual Property",
    paragraphs: [
      "All original jewellery designs, photographs, logos, brand elements, illustrations, website content and creative materials owned by or licensed to Norvik Jewels are protected by applicable intellectual property laws.",
      "Unauthorised reproduction, commercial use, distribution or copying is prohibited.",
      "Ownership of a purchased jewellery piece does not automatically transfer intellectual property rights in its design.",
    ],
  },
  {
    heading: "11. Promotional Offers",
    paragraphs: [
      "Promotional offers, discount codes and complimentary services are subject to their disclosed terms, eligibility and validity periods.",
      "Offers cannot be combined unless expressly permitted.",
    ],
  },
  {
    heading: "12. Prohibited Activities",
    paragraphs: [
      "Customers must not engage in fraudulent transactions, unauthorised system access, malicious activities, impersonation or unlawful use of the website.",
      "Norvik Jewels may restrict access where reasonably necessary to protect customers, its systems or legal interests.",
    ],
  },
  {
    heading: "13. Limitation of Liability",
    paragraphs: [
      "To the extent permitted by applicable law, Norvik Jewels shall not be responsible for indirect or consequential losses arising from misuse of the website or products.",
      "Nothing in these Terms excludes liability for fraud, legally actionable negligence, defective products or any consumer rights that cannot lawfully be restricted.",
    ],
  },
  {
    heading: "14. Force Majeure",
    paragraphs: [
      "Norvik Jewels shall not be liable for delays caused by circumstances reasonably beyond its control, including natural disasters, government restrictions, transportation disruptions and customs delays.",
      "Customers shall be informed of material delays and provided appropriate remedies where required by law.",
    ],
  },
  {
    heading: "15. Governing Law and Jurisdiction",
    paragraphs: [
      "These Terms shall be governed by the applicable laws of India.",
      "Subject to mandatory consumer protection laws and statutory dispute resolution rights, disputes shall be referred to courts of competent jurisdiction in Pune, Maharashtra, India.",
      "International customers retain mandatory consumer rights applicable in their respective jurisdictions.",
    ],
  },
  {
    heading: "16. Amendments",
    paragraphs: [
      "Norvik Jewels may update these Terms periodically. Material changes shall be communicated where required.",
      "Revised Terms shall not retrospectively reduce rights relating to previously confirmed orders.",
    ],
  },
  {
    heading: "17. Contact Information",
    paragraphs: [
      "For assistance, customers may contact Norvik Jewels through the official contact details published on www.norvikjewels.com or through the Grievance Redressal Policy.",
    ],
  },
];

export default function TermsPage() {
  return (
    <PolicyDocument
      title="Terms & Conditions"
      lastUpdated="30 November 2026"
      sections={sections}
    />
  );
}

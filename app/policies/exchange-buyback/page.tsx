import PolicyDocument from "@/components/policy-document";

// New page (30 Nov 2026) — "Exchange & Buyback Policy" from the client's
// docx. See app/policies/terms/page.tsx's header comment.
const sections = [
  {
    heading: "1. Availability",
    paragraphs: [
      "Norvik Jewels may offer exchange, upgrade or buyback services for eligible jewellery, subject to separately communicated terms.",
      "The purchase of jewellery does not automatically create a guaranteed lifetime exchange or buyback entitlement.",
    ],
  },
  {
    heading: "2. Eligibility",
    paragraphs: ["Eligibility may depend on:"],
    list: [
      "Original purchase invoice",
      "Product authenticity",
      "Precious metal purity",
      "Jewellery condition",
      "Gemstone identification and certification",
      "Applicable geographical and regulatory restrictions",
    ],
  },
  {
    heading: "3. Valuation",
    paragraphs: [
      "Where an exchange or buyback service is offered, valuation may consider prevailing precious metal prices, verified net metal weight, purity, gemstone characteristics and applicable processing costs.",
    ],
  },
  {
    heading: "4. Deductions",
    paragraphs: [
      "Making charges, design fees, taxes, certification costs and other non-recoverable components may be excluded from the valuation where disclosed in the applicable offer.",
      "Gemstones shall be valued separately where eligible.",
      "All deductions shall be communicated before the customer accepts the transaction.",
    ],
  },
  {
    heading: "5. Inspection and Verification",
    paragraphs: [
      "Jewellery may require physical inspection, purity testing and gemstone verification.",
      "Destructive testing shall not be undertaken without appropriate customer authorisation.",
    ],
  },
  {
    heading: "6. Exchange and Upgrade",
    paragraphs: [
      "Where available, customers may apply the agreed exchange value towards another eligible Norvik Jewels creation.",
      "Any additional amount shall be payable according to the agreed transaction terms.",
    ],
  },
  {
    heading: "7. Buyback Payments",
    paragraphs: [
      "Where a buyback is approved, the valuation, payment method and settlement timeline shall be communicated in writing before acceptance.",
      "Payments shall be processed through legally permitted and authorised payment channels.",
    ],
  },
  {
    heading: "8. International Restrictions",
    paragraphs: [
      "Cross-border exchange and buyback services may be restricted by customs regulations, taxation, shipping requirements and applicable financial regulations.",
    ],
  },
  {
    heading: "9. Customer Acceptance",
    paragraphs: [
      "No exchange or buyback transaction shall be completed without the customer's acceptance of the final valuation and applicable terms.",
    ],
  },
  {
    heading: "10. Consumer Rights",
    paragraphs: [
      "This Policy does not restrict any statutory right to a refund, replacement or other remedy for defective or misrepresented products.",
    ],
  },
];

export default function ExchangeBuybackPage() {
  return (
    <PolicyDocument
      title="Exchange & Buyback Policy"
      lastUpdated="30 November 2026"
      sections={sections}
    />
  );
}

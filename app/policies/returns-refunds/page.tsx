import PolicyDocument from "@/components/policy-document";

// New page (30 Nov 2026) — "Return, Refund & Cancellation Policy" from the
// client's docx, linked from the footer as "Returns & Refunds". See
// app/policies/terms/page.tsx's header comment for context.
const sections = [
  {
    heading: "1. Our Commitment",
    paragraphs: [
      "Norvik Jewels is committed to product quality, transparency and customer satisfaction.",
      "Return eligibility depends on the nature of the jewellery and the reason for the return.",
    ],
  },
  {
    heading: "2. Ready-to-Wear Jewellery",
    paragraphs: [
      "Eligible ready-to-wear jewellery may be returned within seven calendar days from delivery for a change of mind.",
      "The jewellery must be unworn, unaltered and undamaged, with original packaging, tags, certificates and accompanying accessories.",
      "Longer mandatory return periods shall apply where required by applicable law.",
    ],
  },
  {
    heading: "3. Customised and Bespoke Jewellery",
    paragraphs: [
      "Personalised, engraved, specially sized, customised and bespoke jewellery is generally not eligible for change-of-mind returns once production has commenced.",
      "This restriction does not affect rights relating to manufacturing defects, incorrect products, material discrepancies or other statutory remedies.",
    ],
  },
  {
    heading: "4. Other Return Restrictions",
    paragraphs: [
      "Where disclosed before purchase and legally permitted, hygiene-sensitive products, specially sourced gemstones and clearly identified final-sale products may be excluded from voluntary change-of-mind returns.",
      "Statutory consumer rights remain unaffected.",
    ],
  },
  {
    heading: "5. Cancellation Before Dispatch",
    paragraphs: [
      "Ready-to-wear orders may ordinarily be cancelled before dispatch.",
      "Once dispatched, the applicable return procedure shall apply.",
      "Bespoke orders may be cancelled before production commences, subject to any reasonable, previously disclosed and legally permissible design or sourcing costs already incurred.",
      "Once production commences following customer approval, change-of-mind cancellation may be restricted.",
    ],
  },
  {
    heading: "6. Defective or Incorrect Products",
    paragraphs: [
      "Customers receiving defective, damaged, incorrect or materially misdescribed jewellery may request an appropriate repair, replacement or refund.",
      "Norvik Jewels shall bear reasonable return shipping costs for valid claims attributable to the company.",
    ],
  },
  {
    heading: "7. Return Procedure",
    paragraphs: [
      "Customers must contact Norvik Jewels through its official support channels and provide the relevant order details and reason for return.",
      "Approved returns shall be shipped using the instructions provided by Norvik Jewels.",
      "Returned jewellery shall undergo authenticity and quality inspection.",
    ],
  },
  {
    heading: "8. Refund Processing",
    paragraphs: [
      "Approved refunds shall ordinarily be initiated within 7–10 business days following inspection and approval, or earlier where required by law.",
      "Refunds shall generally be issued through the original payment method.",
      "The customer's financial institution may require additional processing time.",
    ],
  },
  {
    heading: "9. Return Shipping Costs",
    paragraphs: [
      "For voluntary change-of-mind returns, reasonable return shipping and insurance costs may be borne by the customer where disclosed before purchase and legally permitted.",
      "No such costs shall be imposed for valid claims arising from company error or defective products where prohibited by law.",
    ],
  },
  {
    heading: "10. International Refunds",
    paragraphs: [
      "Refunds shall ordinarily be processed in the original transaction currency.",
      "Exchange rate fluctuations and third-party bank charges may affect the final amount received.",
      "Customs duties paid directly to foreign authorities may require a separate refund application with those authorities.",
    ],
  },
  {
    heading: "11. Gold Price Fluctuations",
    paragraphs: [
      "Returns shall be assessed using the original purchase transaction and applicable refund terms rather than prevailing gold market prices.",
    ],
  },
  {
    heading: "12. Statutory Rights",
    paragraphs: [
      "Nothing in this Policy restricts any mandatory consumer protection rights, including applicable rights relating to defective, delayed, incorrect or misrepresented goods.",
    ],
  },
];

export default function ReturnsRefundsPage() {
  return (
    <PolicyDocument
      title="Return, Refund & Cancellation Policy"
      lastUpdated="30 November 2026"
      sections={sections}
    />
  );
}

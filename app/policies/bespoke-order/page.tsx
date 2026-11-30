import PolicyDocument from "@/components/policy-document";

// New page (30 Nov 2026) — "Customisation & Bespoke Order Policy" from the
// client's docx, linked from the footer as "Bespoke Order Policy" (the
// client's own footer mockup's label). See app/policies/terms/page.tsx's
// header comment.
const sections = [
  {
    heading: "1. Bespoke Jewellery Experience",
    paragraphs: [
      "Norvik Jewels offers personalised jewellery design services to create pieces reflecting individual preferences, meaningful experiences and personal expression.",
    ],
  },
  {
    heading: "2. Design Consultation",
    paragraphs: [
      "Customers may communicate their preferred design, metal purity, gemstones, natural & lab grown diamonds, Swarovski zirconia, dimensions, budget and other requirements during consultation.",
    ],
  },
  {
    heading: "3. Design Approval",
    paragraphs: [
      "Where applicable, Norvik Jewels shall provide sketches, CAD previews, digital renders or other design representations for approval.",
      "Production shall commence following the customer's approval of the agreed design, specifications and commercial terms.",
    ],
  },
  {
    heading: "4. Advance Payment",
    paragraphs: [
      "A 50% advance is ordinarily required to initiate a bespoke order, unless otherwise agreed in writing.",
      "The remaining balance shall be payable before dispatch.",
      "Any separately chargeable design or consultation fees shall be disclosed in advance.",
    ],
  },
  {
    heading: "5. Design Revisions",
    paragraphs: [
      "Reasonable design revisions may be accommodated before final approval.",
      "Substantial revisions, additional design work or changes requested after production commences may attract additional charges, subject to customer approval.",
    ],
  },
  {
    heading: "6. Weight and Pricing Variations",
    paragraphs: [
      "The final weight of handcrafted jewellery may vary from preliminary estimates.",
      "Any weight-based pricing adjustment mechanism must be agreed before production begins.",
      "Material changes to the agreed price or specifications require customer approval.",
    ],
  },
  {
    heading: "7. Gemstone, Diamonds & Swarovski Zirconia Characteristics",
    paragraphs: [
      "Natural gemstones, natural & lab grown diamonds, Swarovski zirconia, may exhibit individual variations in colour, clarity, inclusions and appearance.",
      "Any material substitution of an agreed gemstone, natural & lab grown diamonds, Swarovski zirconia or other component requires customer approval.",
    ],
  },
  {
    heading: "8. Production Timeline",
    paragraphs: [
      "Bespoke jewellery ordinarily requires 15–30 business days following design approval and advance payment.",
      "Complex designs, specialised gemstone, natural & lab grown diamonds, Swarovski zirconia sourcing and technical requirements may extend the production timeline.",
    ],
  },
  {
    heading: "9. Cancellation",
    paragraphs: [
      "Cancellation before production begins shall be subject to the Return, Refund & Cancellation Policy.",
      "Once production commences, change-of-mind cancellation may be restricted due to the personalised nature of the order.",
    ],
  },
  {
    heading: "10. Returns and Adjustments",
    paragraphs: [
      "Bespoke jewellery is generally not eligible for voluntary change-of-mind returns.",
      "Manufacturing defects, material discrepancies and statutory consumer remedies remain covered.",
    ],
  },
  {
    heading: "11. Customer Measurements",
    paragraphs: [
      "Customers are responsible for providing accurate measurements where requested.",
      "Norvik Jewels shall remain responsible for manufacturing the jewellery in accordance with the approved measurements, subject to agreed tolerances.",
    ],
  },
  {
    heading: "12. Intellectual Property and Confidentiality",
    paragraphs: [
      "Original designs created by Norvik Jewels remain its intellectual property unless otherwise agreed in writing.",
      "Customer-supplied photographs, personal inscriptions and confidential reference materials shall be handled in accordance with our Privacy Policy.",
      "Personalised customer jewellery shall not be used in identifiable promotional content without appropriate permission.",
    ],
  },
];

export default function BespokeOrderPolicyPage() {
  return (
    <PolicyDocument
      title="Customisation & Bespoke Order Policy"
      lastUpdated="30 November 2026"
      sections={sections}
    />
  );
}

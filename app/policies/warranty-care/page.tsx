import PolicyDocument from "@/components/policy-document";

// New page (30 Nov 2026) — "Warranty & Jewellery Care Policy" from the
// client's docx. See app/policies/terms/page.tsx's header comment.
const sections = [
  {
    heading: "1. Our Quality Commitment",
    paragraphs: [
      "Every Norvik Jewels creation is intended to reflect our commitment to craftsmanship, quality and lasting beauty.",
    ],
  },
  {
    heading: "2. Manufacturing Warranty",
    paragraphs: [
      "Norvik Jewels provides a proposed one-month limited manufacturing warranty from the date of delivery.",
      "The warranty covers verified defects attributable to materials or manufacturing workmanship.",
    ],
  },
  {
    heading: "3. Warranty Coverage",
    paragraphs: ["Subject to technical inspection, coverage may include:"],
    list: [
      "Manufacturing-related structural defects",
      "Defective clasps or fastening mechanisms",
      "Soldering or assembly defects",
      "Stone-setting defects attributable to manufacturing",
      "Other verified workmanship defects",
    ],
  },
  {
    heading: "4. Warranty Exclusions",
    paragraphs: ["The voluntary warranty does not ordinarily cover:"],
    list: [
      "Accidental damage or impact",
      "Normal wear and tear",
      "Scratches arising from regular use",
      "Loss, theft or accidental loss of gemstones, natural & lab grown diamonds, Swarovski zirconia",
      "Exposure to chemicals or improper storage",
      "Damage caused by unauthorised repairs or alterations",
      "Natural changes in surface finishes or plating resulting from normal use",
    ],
  },
  {
    heading: "5. Warranty Assessment",
    paragraphs: [
      "Jewellery submitted under warranty shall undergo technical inspection to determine the cause of the reported issue.",
      "Eligible claims shall receive an appropriate repair, replacement or other remedy in accordance with applicable law.",
    ],
  },
  {
    heading: "6. Certification and Authenticity",
    paragraphs: [
      "Gold purity, hallmarking and gemstone, natural & lab grown diamonds, Swarovski zirconia certification shall be provided as applicable to the product, destination and relevant regulatory requirements. Gold hallmarking is carried out per BIS (Bureau of Indian Standards) norms.",
      "Natural gemstones, natural & lab grown diamonds, may contain characteristic inclusions and variations, which do not necessarily constitute defects.",
    ],
  },
  {
    heading: "7. Jewellery Care",
    paragraphs: ["To preserve your jewellery:"],
    list: [
      "Store each piece separately in a soft jewellery pouch or protective box",
      "Avoid direct contact with perfumes, cosmetics and harsh chemicals",
      "Remove jewellery before swimming, exercising or undertaking strenuous activities",
      "Avoid exposing delicate jewellery to impact or excessive pressure",
      "Clean using a soft, non-abrasive cloth",
      "Seek professional cleaning for gemstone-set and delicate jewellery",
      "Arrange periodic inspections of clasps, prongs and gemstone settings",
    ],
  },
  {
    heading: "8. Resizing and Repairs",
    paragraphs: [
      "Resizing, polishing, restoration and repair services may be available depending on the design and technical feasibility.",
      "Applicable charges and estimated completion timelines shall be communicated before work begins.",
    ],
  },
  {
    heading: "9. International Warranty Services",
    paragraphs: [
      "International customers may be required to return jewellery to an authorised service location.",
      "Shipping, insurance and customs arrangements shall be communicated before shipment.",
      "Costs relating to valid warranty claims shall be handled in accordance with applicable law.",
    ],
  },
  {
    heading: "10. Statutory Consumer Guarantees",
    paragraphs: [
      "This voluntary warranty is additional to, and does not replace, mandatory consumer guarantees available under applicable law.",
    ],
  },
];

export default function WarrantyCarePage() {
  return (
    <PolicyDocument
      title="Warranty & Jewellery Care Policy"
      lastUpdated="30 November 2026"
      sections={sections}
    />
  );
}

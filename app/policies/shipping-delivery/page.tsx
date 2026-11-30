import PolicyDocument from "@/components/policy-document";

// New page (30 Nov 2026) — one of 7 new policy pages added alongside
// Terms & Privacy, from the client-supplied docx. See
// app/policies/terms/page.tsx's header comment for context.
const sections = [
  {
    heading: "1. Shipping Coverage",
    paragraphs: [
      "Norvik Jewels offers domestic and international shipping to eligible destinations, subject to applicable regulations, courier availability and security requirements.",
    ],
  },
  {
    heading: "2. Processing and Dispatch",
    list: [
      "Ready-to-wear jewellery: ordinarily dispatched within 2–5 business days following payment confirmation.",
      "Customised and bespoke jewellery: ordinarily requires 15–30 business days for production following design approval and advance payment.",
    ],
    paragraphs: [
      "Complex designs, gemstone sourcing, certification and special requirements may require additional time.",
      "Estimated delivery timelines shall be communicated separately.",
    ],
  },
  {
    heading: "3. Shipping Charges",
    paragraphs: [
      "Applicable shipping, handling and insurance charges shall be disclosed before order confirmation.",
      "Complimentary shipping may be offered on eligible orders.",
    ],
  },
  {
    heading: "4. Secure and Insured Shipping",
    paragraphs: [
      "Jewellery shipments shall be securely packaged and insured for their full invoice value until delivery, subject to the applicable shipping arrangements.",
      "Orders shall be dispatched through suitable logistics partners authorised to transport valuable jewellery, currently [domestic and international shipping partner — to be confirmed].",
    ],
  },
  {
    heading: "5. International Customs and Duties",
    paragraphs: [
      "International shipments may attract customs duties, import taxes, brokerage fees and other destination-specific charges.",
      "Unless expressly stated otherwise, such charges shall be the customer's responsibility.",
      "Norvik Jewels shall provide applicable commercial documentation required for shipment.",
    ],
  },
  {
    heading: "6. Order Tracking",
    paragraphs: [
      "Tracking information shall be provided through the customer's registered communication channels once an order has been dispatched, where available.",
    ],
  },
  {
    heading: "7. Delivery Verification",
    paragraphs: [
      "For security purposes, deliveries may require a signature, identity verification or one-time password.",
      "Customers must provide accurate delivery details and ensure that an authorised recipient is available.",
    ],
  },
  {
    heading: "8. Risk and Ownership",
    paragraphs: [
      "Risk of accidental loss or damage shall ordinarily remain with Norvik Jewels until the jewellery is delivered to the customer or their authorised recipient.",
      "Ownership shall transfer upon full payment and delivery, subject to applicable law.",
    ],
  },
  {
    heading: "9. Damaged or Missing Shipments",
    paragraphs: [
      "Customers are encouraged to report damaged, tampered or incomplete shipments within 48 hours of delivery.",
      "Photographs, packaging details and unboxing recordings, where available, may assist investigation. The absence of an unboxing video shall not automatically invalidate a legitimate claim.",
    ],
  },
  {
    heading: "10. Delivery Delays",
    paragraphs: [
      "Delivery estimates may be affected by customs clearance, weather, transportation disruptions and other circumstances beyond reasonable control.",
      "Customers shall be informed of material delays and offered appropriate remedies where required.",
    ],
  },
  {
    heading: "11. Failed Delivery",
    paragraphs: [
      "Where delivery fails due to incorrect customer information, refusal of delivery or unpaid customs charges, reasonable additional costs may apply, subject to prior disclosure and applicable law.",
    ],
  },
  {
    heading: "12. Lost Shipments",
    paragraphs: [
      "Where a shipment is confirmed lost before delivery, Norvik Jewels shall arrange an appropriate replacement or refund in accordance with applicable law and the customer's agreed remedy.",
    ],
  },
];

export default function ShippingDeliveryPage() {
  return (
    <PolicyDocument
      title="Shipping & Delivery Policy"
      lastUpdated="30 November 2026"
      sections={sections}
    />
  );
}

interface Pallet { lengthCm: number; widthCm: number; heightCm: number; weightKg: number }

interface Surcharge {
  code: "fuel" | "toll" | "tail_lift" | "insurance" | "booking" | "phone_notice";
  label: string;
  /** How `value` is meant: a percentage of `basePrice`, euros for the whole shipment, or euros for each pallet. */
  basis: "percent_of_base" | "per_shipment" | "per_pallet";
  value: number;
  /** `false`: always charged. `true`: only charged if you choose it when booking. */
  optional: boolean;
}

interface Quote {
  id: string;
  carrier: string;
  service: string;
  /** Price for the whole shipment before surcharges, in euros without VAT. */
  basePrice: number;
  /** Everything that comes on top, without VAT. A carrier without a "tail_lift" entry has no trucks with a tail lift on this route. */
  surcharges: Surcharge[];
  /** Working days (Monday to Friday) from the day of collection to the day of delivery; 1 is the next working day. */
  transitDays: number;
  /** Average customer rating from 1 to 5, `null` for new carriers. */
  rating: number | null;
  validUntil: string;
}

declare const tools: {
  /** Asks all connected carriers for a price for one pallet shipment within the Netherlands, Belgium and Germany. Countries are two-letter codes, `collectionDate` is a date. The quotes come in no particular order. */
  requestQuotes(input: {
    from: { country: string; postcode: string };
    to: { country: string; postcode: string };
    pallets: Pallet[];
    collectionDate: string;
  }): Promise<{ requestId: string; quotes: Quote[] }>;
};

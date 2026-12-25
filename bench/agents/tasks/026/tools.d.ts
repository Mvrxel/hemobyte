interface FreightInvoiceLine {
  lineNo: number;
  shipmentId: string;
  /** Text printed on the invoice by the carrier. */
  description: string;
  freight: number;
  fuelSurcharge: number;
  /** 0 if no tail lift was billed. */
  tailLift: number;
  /** freight + fuelSurcharge + tailLift, without VAT. */
  lineTotal: number;
}

interface FreightInvoice {
  invoiceNumber: string;
  carrierId: string;
  carrierName: string;
  /** YYYY-MM-DD */
  invoiceDate: string;
  /** Month in which all shipments on the invoice were transported, YYYY-MM. */
  serviceMonth: string;
  currency: "EUR";
  lines: FreightInvoiceLine[];
  netTotal: number;
  vatPercent: number;
  grossTotal: number;
  /** YYYY-MM-DD */
  dueDate: string;
  status: "received" | "approved" | "disputed" | "paid";
}

interface Shipment {
  id: string;
  customerName: string;
  destinationPostcode: string;
  destinationCity: string;
  /** Tariff zone of the destination in the carrier's rate card. */
  zone: number;
  pallets: number;
  weightKg: number;
  /** True if we ordered a truck with a tail lift for this shipment. */
  tailLiftOrdered: boolean;
  /** YYYY-MM-DD */
  shippedOn: string;
  /** YYYY-MM-DD, null if there is no proof of delivery yet. */
  deliveredOn: string | null;
}

interface RateCard {
  id: string;
  carrierId: string;
  /** YYYY-MM-DD, first day on which the rates apply. */
  validFrom: string;
  /** YYYY-MM-DD, last day on which the rates apply. */
  validTo: string;
  currency: "EUR";
  zones: {
    zone: number;
    /** The freight for a shipment is never less than this. */
    minimumFreight: number;
    /**
     * The band is chosen by the number of pallets in the shipment, and its price applies to every pallet of the shipment.
     * `toPallets` is inclusive, null means no upper limit.
     */
    bands: { fromPallets: number; toPallets: number | null; pricePerPallet: number }[];
  }[];
  /** Flat fee per shipment, only due if a tail lift was ordered. */
  tailLiftFee: number;
}

declare const tools: {
  /** Returns a carrier's invoice with all its lines. Amounts are in euros. Fails if the invoice number is unknown. */
  getFreightInvoice(input: { invoiceNumber: string }): Promise<FreightInvoice>;

  /** Returns one of our own shipment records. Fails if the id is unknown. */
  getShipment(input: { shipmentId: string }): Promise<Shipment>;

  /** Returns the rate card agreed with a carrier that is valid on the given day (YYYY-MM-DD). Prices are in euros without VAT. Fails if there is none. */
  getRateCard(input: { carrierId: string; validOn: string }): Promise<RateCard>;

  /**
   * Returns the diesel surcharge agreed for a carrier and a month (YYYY-MM). It is a percentage of the freight, not of the tail lift fee,
   * and is rounded to the cent for each shipment. Fails if no surcharge is on file for the month.
   */
  getFuelSurcharge(input: { carrierId: string; month: string }): Promise<{ carrierId: string; month: string; percent: number }>;
};

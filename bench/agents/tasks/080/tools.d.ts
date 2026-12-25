interface OrderLine {
  position: number;
  sku: string;
  name: string;
  quantity: number;
  /** Euros, without VAT, before the discount on the order. */
  unitPrice: number;
  /** `quantity` times `unitPrice`. */
  lineTotal: number;
  /** The cost centre that the buyer entered for this line, for example "310200". */
  costCentre: string;
}

interface Order {
  orderNumber: string;
  invoiceNumber: string | null;
  orderedAt: string;
  orderedBy: string;
  status: "open" | "delivered" | "invoiced" | "cancelled";
  lines: OrderLine[];
  /** All amounts are in euros. */
  totals: {
    /** Sum of all lines, without VAT. */
    items: number;
    /** Percentage taken off `items`. */
    discountPercent: number;
    discount: number;
    /** Without VAT. */
    delivery: number;
    /** `items` minus `discount` plus `delivery`. */
    net: number;
    vatPercent: number;
    vat: number;
    /** The amount to pay, `net` plus `vat`. */
    invoiceTotal: number;
  };
}

interface CostCentre {
  number: string;
  name: string;
  /** The institute or office that pays for this cost centre. One institute can have several. */
  institute: string;
  validUntil: string | null;
}

declare const tools: {
  /** Gets one order from the office supplier's web shop, with its lines and invoice amounts. */
  getOrder(input: { orderNumber: string }): Promise<Order>;

  /** Lists all cost centres of the faculty. */
  listCostCentres(input: {}): Promise<CostCentre[]>;
};

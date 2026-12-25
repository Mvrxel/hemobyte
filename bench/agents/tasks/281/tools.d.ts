interface DeliveryNote {
  id: string;
  supplier: string;
  /** Your purchase order that the supplier names on the note. */
  purchaseOrderId: string;
  /** When the goods were booked in, UTC. */
  receivedAt: string;
  /** What was counted in each carton. An article can be spread over several cartons. */
  cartons: {
    cartonNumber: number;
    lines: { supplierItemNumber: string; description: string; quantity: number }[];
  }[];
}

interface PurchaseOrder {
  id: string;
  supplier: string;
  orderedOn: string;
  status: "sent" | "confirmed" | "closed";
  /** `unitCost` is in euros without VAT. */
  lines: { partNumber: string; quantity: number; unitCost: number }[];
}

interface Product {
  /** Your own part number. */
  partNumber: string;
  name: string;
  supplier: string;
  /** The supplier's number for the same article. */
  supplierItemNumber: string | null;
  shelf: string | null;
  inStock: number;
  /** Sales price in euros, VAT included. */
  price: number;
}

declare const tools: {
  /** Lists delivery notes that were booked in from one day to another, both included, latest first. */
  listDeliveryNotes(input: { from: string; to: string }): Promise<DeliveryNote[]>;

  /** Returns one of your purchase orders. */
  getPurchaseOrder(input: { purchaseOrderId: string }): Promise<PurchaseOrder>;

  /** Lists the products of the workshop by part number, 20 per page. Pages start at 1; `nextPage` is `null` on the last page. */
  listProducts(input: { supplier?: string; page?: number }): Promise<{ products: Product[]; nextPage: number | null }>;
};

interface GoodsReceipt {
  id: string;
  /** The purchase order that the goods were delivered for. */
  poNumber: string;
  /** Date and time in UTC, ISO 8601. */
  receivedAt: string;
  dock: string;
  receivedBy: string;
  /** Number on the supplier's delivery note, if there was one. */
  deliveryNoteNumber: string | null;
  /** What was counted at the dock. One line per lot, so an item can be on more than one line. */
  lines: { sku: string; /** In pieces. */ quantity: number; lotNumber: string | null }[];
}

interface PurchaseOrder {
  poNumber: string;
  supplierId: string;
  /** Calendar date, YYYY-MM-DD. */
  orderedOn: string;
  /** Calendar date, YYYY-MM-DD. */
  expectedOn: string;
  buyer: string;
  status: "open" | "partially_received" | "received" | "cancelled";
  /** One line per item. */
  lines: { lineNumber: number; sku: string; /** In pieces. */ quantity: number; /** In euros per piece. */ unitPrice: number }[];
}

interface Supplier {
  id: string;
  name: string;
  city: string;
  country: string;
  contactName: string | null;
  email: string | null;
  phone: string | null;
}

interface Product {
  sku: string;
  name: string;
  ean: string;
  category: string;
  /** Shelf in the warehouse, or null if the item has no fixed place. */
  location: string | null;
  weightKg: number;
}

declare const tools: {
  /** Lists the goods receipts booked on one day, earliest first. `date` is a calendar date (YYYY-MM-DD) in the warehouse's local time, Europe/Amsterdam. A delivery that comes on several trucks has one receipt per truck. */
  listGoodsReceipts(input: { date: string }): Promise<{ receipts: GoodsReceipt[] }>;

  /** Returns one purchase order with its lines. Fails if the number does not exist. */
  getPurchaseOrder(input: { poNumber: string }): Promise<PurchaseOrder>;

  /** Returns one supplier. Fails if the id does not exist. */
  getSupplier(input: { supplierId: string }): Promise<Supplier>;

  /** Returns product master data for up to 50 SKUs. SKUs that do not exist are left out of the answer. */
  getProducts(input: { skus: string[] }): Promise<{ products: Product[] }>;
};

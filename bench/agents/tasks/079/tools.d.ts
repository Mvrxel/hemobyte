interface InvoiceLine {
  line: number;
  /** Line of the purchase order that this line bills. null when the invoice has no purchase order. */
  purchaseOrderLine: number | null;
  description: string;
  quantity: number;
  /** US dollars per unit, before tax. */
  unitPrice: number;
  /** quantity x unitPrice, in US dollars. */
  amount: number;
}

interface SupplierInvoice {
  id: string;
  supplierId: string;
  supplierName: string;
  supplierInvoiceNumber: string;
  /** null when the supplier gave none. */
  purchaseOrderNumber: string | null;
  invoiceDate: string;
  dueDate: string;
  status: "waiting_for_approval" | "approved" | "paid" | "rejected";
  freight: number;
  /** Sum of the lines plus freight, in US dollars. */
  total: number;
  lines: InvoiceLine[];
}

interface PurchaseOrder {
  number: string;
  supplierId: string;
  orderedOn: string;
  buyer: string;
  status: "open" | "closed";
  lines: {
    line: number;
    sku: string;
    description: string;
    unit: string;
    quantity: number;
    /** Agreed price in US dollars per unit. */
    unitPrice: number;
    /** Quantity on invoices that are already approved or paid. Invoices that still wait for approval are not in it. */
    invoicedQuantity: number;
  }[];
}

interface GoodsReceipt {
  id: string;
  purchaseOrderNumber: string;
  purchaseOrderLine: number;
  receivedOn: string;
  /** Units booked in. Negative when goods went back to the supplier. */
  quantity: number;
  warehouse: string;
  postedBy: string;
}

declare const tools: {
  /** Lists supplier invoices with their lines, oldest invoice date first. */
  listInvoices(input: { status?: SupplierInvoice["status"]; supplierId?: string }): Promise<{ invoices: SupplierInvoice[] }>;

  /** Gets one purchase order with its lines. Fails when the number does not exist. */
  getPurchaseOrder(input: { number: string }): Promise<PurchaseOrder>;

  /** Lists what the warehouse booked in and sent back for one purchase order. Empty when nothing has arrived. */
  listGoodsReceipts(input: { purchaseOrderNumber: string }): Promise<{ receipts: GoodsReceipt[] }>;
};

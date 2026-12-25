interface Job {
  id: string;
  title: string;
  customerName: string;
  address: string;
  status: "planned" | "in_progress" | "done" | "cancelled";
  /** First working day on site, for example "2026-09-07". */
  startsOn: string;
  endsOn: string;
  crew: string[];
}

interface PurchaseOrder {
  id: string;
  /** null if the order is for the store room and not for a job. */
  jobId: string | null;
  supplierId: string;
  orderedOn: string;
  /** Delivery day the supplier gave. null if the supplier has not said. */
  expectedOn: string | null;
  /** "open": nothing has arrived. "partly_delivered": some of it has arrived. "delivered": everything has arrived. */
  status: "open" | "partly_delivered" | "delivered" | "cancelled";
  lines: OrderLine[];
}

interface OrderLine {
  description: string;
  /** What the quantities count, for example "pack" or "piece". */
  unit: string;
  quantityOrdered: number;
  quantityReceived: number;
}

interface Supplier {
  id: string;
  name: string;
  contactName: string | null;
  phone: string | null;
  email: string | null;
}

declare const tools: {
  /** Lists the jobs of the company by start date, earliest first. Without a status it returns all of them. */
  listJobs(input: { status?: Job["status"] }): Promise<Job[]>;

  /** Lists purchase orders, newest first, 15 per page. `page` starts at 1. */
  listPurchaseOrders(input: { jobId?: string; status?: PurchaseOrder["status"]; page?: number }): Promise<{ orders: PurchaseOrder[]; nextPage: number | null }>;

  /** Returns the contact details of one supplier. */
  getSupplier(input: { id: string }): Promise<Supplier>;
};

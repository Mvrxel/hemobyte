interface Customer {
  id: string;
  name: string;
  segment: "residential" | "business" | "public_sector";
  accountManager: string | null;
  billingEmail: string;
}

interface Line {
  id: string;
  /** Site that the line serves. */
  siteName: string;
  product: string;
  /** Fee per calendar month in US dollars, before tax. */
  monthlyFee: number;
  activatedOn: string;
  /** Last day of service, or null while the line is in service. */
  endedOn: string | null;
}

interface Outage {
  id: string;
  lineId: string;
  /** Start and end of the outage, UTC. */
  startedAt: string;
  restoredAt: string;
  cause: "fiber_cut" | "equipment_failure" | "power_loss" | "planned_maintenance";
  description: string;
}

declare const tools: {
  /** Finds customers whose name contains the given text. */
  searchCustomers(input: { name: string }): Promise<{ customers: Customer[] }>;

  /** Lists all lines of a customer, including lines that have ended. */
  listLines(input: { customerId: string }): Promise<{ lines: Line[] }>;

  /** Lists the outages on a customer's lines that started between two dates, both included, oldest first. Every outage in the list is over. */
  listOutages(input: { customerId: string; from: string; to: string }): Promise<{ outages: Outage[] }>;
};

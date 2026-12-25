interface Customer {
  id: string;
  firstName: string;
  lastName: string;
  phone: string | null;
  email: string | null;
  postcode: string | null;
}

interface Purchase {
  id: string;
  customerId: string;
  category: "bike" | "e_bike" | "cargo_bike" | "accessory" | "part" | "workshop";
  description: string;
  /** Frame number, for bikes only. */
  serialNumber: string | null;
  /** In pounds, with VAT. */
  price: number;
  /** YYYY-MM-DD */
  orderedOn: string;
  /** Day the customer took it home, YYYY-MM-DD. Null if it is still in the shop or on order. */
  collectedOn: string | null;
}

declare const tools: {
  /** Finds customers by any part of the first name, last name or both together. Upper and lower case do not matter. */
  findCustomers(input: { name: string }): Promise<{ customers: Customer[] }>;

  /** Lists everything a customer has bought or had done in the workshop, newest order first. */
  listPurchases(input: { customerId: string }): Promise<{ purchases: Purchase[] }>;
};

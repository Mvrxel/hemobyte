interface GroupOrderSummary {
  id: string;
  title: string;
  supplier: string;
  /** "collecting": members can still add things. "ordered": on its way. "arrived": here, not settled yet. "settled": everyone has paid. */
  status: "collecting" | "ordered" | "arrived" | "settled";
  arrivedOn: string | null;
}

interface GroupOrder extends GroupOrderSummary {
  /** Member who ordered for everyone and pays the bills. */
  organiserId: string;
  members: { id: string; name: string }[];
  lines: {
    memberId: string;
    productId: string;
    ordered: number;
    /** Pieces that arrived in good condition. `null` until the order has arrived. */
    received: number | null;
  }[];
  /** Bills for the order as a whole, in euros, VAT included. The goods are not part of them. */
  bills: { label: string; amount: number; billedOn: string }[];
}

interface Product {
  id: string;
  name: string;
  /** Price per piece in euros, VAT included. */
  price: number;
  /** Weight per piece with its packaging, in kilograms. */
  weightKg: number;
  organic: boolean;
}

interface Payment {
  id: string;
  memberId: string;
  /** Euros, paid to the organiser. */
  amount: number;
  receivedOn: string;
  method: "cash" | "transfer";
  note: string | null;
}

declare const tools: {
  /** Lists all group orders, latest first. */
  listGroupOrders(input: {}): Promise<GroupOrderSummary[]>;

  /** Returns one group order with members, lines and bills. */
  getGroupOrder(input: { groupOrderId: string }): Promise<GroupOrder>;

  /** Lists the products of a supplier. */
  listProducts(input: { supplier: string }): Promise<Product[]>;

  /** Lists what members have paid the organiser for a group order so far. */
  listPayments(input: { groupOrderId: string }): Promise<Payment[]>;
};

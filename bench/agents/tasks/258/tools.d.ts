type Team = "Benelux" | "DACH" | "Nordics & UK" | "Southern Europe";
type Currency = "EUR" | "GBP" | "SEK" | "DKK" | "NOK";

interface SalesTarget {
  team: Team;
  /** Calendar quarter; 1 is January to March. */
  quarter: 1 | 2 | 3 | 4;
  /** Order intake to reach in the quarter, in euros, without freight and VAT. */
  targetEur: number;
}

interface SalesOrder {
  id: string;
  customerName: string;
  country: string;
  team: Team;
  /** Day on which the order was entered, YYYY-MM-DD. */
  enteredOn: string;
  /** Day on which we confirmed the order to the customer. `null` if we have not confirmed it yet. */
  confirmedOn: string | null;
  /** `new` orders wait for confirmation. `cancelled` orders were withdrawn, some of them after confirmation. */
  status: "new" | "confirmed" | "shipped" | "invoiced" | "cancelled";
  /** Currency of all amounts of this order. */
  currency: Currency;
  goodsAmount: number;
  freightAmount: number;
  /** Goods and freight together, without VAT. */
  totalAmount: number;
}

declare const tools: {
  /** Returns the sales targets of all teams for one calendar year. */
  getSalesTargets(input: { year: number }): Promise<{ year: number; targets: SalesTarget[] }>;

  /**
   * Lists the orders of one team, ordered by the day they were entered. Both filters are optional dates (YYYY-MM-DD) and include that day.
   * With `confirmedFrom`, orders that we have not confirmed are left out.
   */
  listOrders(input: { team: Team; enteredFrom?: string; confirmedFrom?: string }): Promise<{ orders: SalesOrder[] }>;

  /** Returns the exchange rates that Finance has fixed for planning in one year. `eurPerUnit` is the value of one unit of the currency in euros. */
  getPlanningRates(input: { year: number }): Promise<{ year: number; rates: { currency: Currency; eurPerUnit: number }[] }>;
};

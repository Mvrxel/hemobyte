interface Group {
  id: string;
  name: string;
  members: { id: string; name: string }[];
  createdOn: string;
  archived: boolean;
}

interface Entry {
  id: string;
  /** "expense" is money spent for the group. "settlement" is one member paying another member back. */
  type: "expense" | "settlement";
  description: string;
  /** Null for settlements. */
  category: "transport" | "accommodation" | "food" | "activities" | "other" | null;
  /** In the currency of `currency`. Negative for a refund. */
  amount: number;
  currency: "EUR" | "CZK" | "HUF" | "PLN";
  /** Member who paid. */
  paidBy: string;
  /** Members who share the expense, or for a settlement the member who got the money. */
  sharedBy: string[];
  /** Day of the payment, for example "2026-08-04". */
  date: string;
  hasReceipt: boolean;
}

declare const tools: {
  /** Lists the expense groups the user belongs to. */
  listGroups(input: {}): Promise<{ groups: Group[] }>;

  /** Returns all entries of a group, oldest first. */
  listEntries(input: { groupId: string }): Promise<{ entries: Entry[] }>;

  /**
   * Euro exchange rates of a day in 2026 up to today. `rates` says how much of each currency one euro was worth, for example 24.5 for CZK.
   * There are no new rates on weekends; you then get those of the Friday before, and `rateDate` is that Friday.
   */
  getEuroRates(input: { date: string }): Promise<{ rateDate: string; rates: { CZK: number; HUF: number; PLN: number; GBP: number; USD: number } }>;
};

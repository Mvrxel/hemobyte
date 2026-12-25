interface Lot {
  id: string;
  product: string;
  category: "cans" | "dry goods" | "breakfast" | "baby" | "drinks" | "chilled" | "household";
  /** Pieces still on the shelf; 0 once everything was handed out. */
  quantity: number;
  unit: string;
  /** Last good day printed on the package, `null` for things that do not expire. */
  bestBefore: string | null;
  shelf: string;
  receivedOn: string;
  donor: string | null;
}

declare const tools: {
  /** Lists all lots of the pantry's stock in the order they came in, or only those of one category. Empty lots stay in the list for the yearly report. */
  listStock(input: { category?: Lot["category"] }): Promise<Lot[]>;
};

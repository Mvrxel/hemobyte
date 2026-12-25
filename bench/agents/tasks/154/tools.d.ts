interface Income {
  id: string;
  /** Day the money was given, YYYY-MM-DD. */
  date: string;
  kind: "donation" | "event_ticket" | "shop_sale" | "legacy";
  /** null if nobody knows who gave it, such as a collection tin. */
  donorId: string | null;
  /** Pounds sterling. */
  amount: number;
  method: "standing_order" | "bank_transfer" | "card" | "cash" | "cheque";
  reference: string | null;
  /** Day the full amount was given back, null if it was not. */
  refundedOn: string | null;
}

interface Donor {
  id: string;
  type: "person" | "organisation";
  title: string | null;
  /** null for an organisation. */
  firstName: string | null;
  /** Surname of a person, or the name of an organisation. */
  lastName: string;
  /** House number or house name. */
  house: string | null;
  street: string | null;
  town: string | null;
  postcode: string | null;
  email: string | null;
  phone: string | null;
}

interface GiftAidDeclaration {
  id: string;
  donorId: string;
  signedOn: string;
  /** First day whose donations it covers, YYYY-MM-DD. */
  validFrom: string;
  /** Last day whose donations it covers, YYYY-MM-DD; null while it is still in force. */
  validUntil: string | null;
  source: "paper" | "online" | "phone";
}

declare const tools: {
  /** Lists money received, oldest first, 25 per page. `from` and `to` are dates and both included. `nextPage` is null on the last page. */
  listIncome(input: { from?: string; to?: string; page?: number }): Promise<{ income: Income[]; page: number; nextPage: number | null; totalCount: number }>;
  /** Gets the contact details of one donor. */
  getDonor(input: { donorId: string }): Promise<Donor>;
  /** Lists all Gift Aid declarations that the charity holds, including ended ones. A donor can have none, one or several. */
  listGiftAidDeclarations(input: {}): Promise<{ declarations: GiftAidDeclaration[] }>;
};

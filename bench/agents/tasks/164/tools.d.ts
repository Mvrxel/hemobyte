/** All amounts are in pounds, with pence after the decimal point. */

interface HomeContract {
  id: string;
  company: string;
  /** The person we deal with, first and last name. */
  contactName: string | null;
  work: string;
  /** Date, YYYY-MM-DD. */
  signedOn: string;
  status: "running" | "finished" | "cancelled";
  /** The agreed price before VAT, without later changes. */
  priceBeforeVat: number;
  /** VAT rate in percent. It also applies to all changes to this contract. */
  vatPercent: number;
  /** Part of the final price including VAT, in percent, that we may hold back until defects have been put right. 0 if nothing was agreed. */
  retentionPercent: number;
}

interface ChangeOrder {
  id: string;
  contractId: string;
  number: number;
  description: string;
  /** Before VAT. Negative if the change makes the work cheaper. */
  amountBeforeVat: number;
  /** "proposed": offered by the company, not agreed. "approved": signed by both sides. "declined": we said no. */
  status: "proposed" | "approved" | "declined";
  /** Date, YYYY-MM-DD. */
  proposedOn: string;
}

interface Payment {
  id: string;
  contractId: string;
  /** Date, YYYY-MM-DD. */
  paidOn: string;
  /** Including VAT. */
  amount: number;
  reference: string | null;
  /** "failed": the bank sent the money back to us. */
  status: "completed" | "failed";
}

declare const tools: {
  /** Lists the contracts the household has with builders and other trades, newest first. */
  listContracts(input: {}): Promise<{ contracts: HomeContract[] }>;

  /** Lists the changes and extras that came up for a contract after it was signed. */
  listChangeOrders(input: { contractId: string }): Promise<{ changeOrders: ChangeOrder[] }>;

  /** Lists our payments for a contract, oldest first. */
  listPayments(input: { contractId: string }): Promise<{ payments: Payment[] }>;
};

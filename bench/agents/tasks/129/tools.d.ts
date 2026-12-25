interface Plan {
  id: string;
  name: string;
  /** Euros per calendar month, without VAT. */
  monthlyFee: number;
  /** Emails per calendar month that the monthly fee covers. Unused ones do not carry over. */
  includedEmails: number;
  /** Euros, without VAT, for each started 1,000 emails above `includedEmails` in a calendar month. */
  pricePerExtraThousand: number;
  /** The plan has room for this many contacts. `null` means no limit. */
  maxContacts: number | null;
  users: number;
  supportLevel: "email" | "chat" | "phone";
}

interface MonthUsage {
  /** For example "2025-03". */
  month: string;
  campaigns: number;
  /** Emails sent in this month, one for each recipient. */
  emailsSent: number;
  /** The largest number of contacts on the list during this month. */
  maxContacts: number;
  openRate: number | null;
}

declare const tools: {
  /** Returns the user's account. `vatRate` is the VAT that is added to all prices, for example 0.2 for 20%. */
  getAccount(input: {}): Promise<{ accountName: string; country: string; planId: string; planSince: string; vatRate: number; nextInvoiceOn: string }>;
  /** Lists the plans that can be booked at present. The prices have been the same since January 2025. */
  listPlans(input: {}): Promise<{ plans: Plan[] }>;
  /** Returns the usage for each calendar month from `from` to `to`, both included, such as "2025-03". Months without emails are included. */
  getUsage(input: { from: string; to: string }): Promise<{ months: MonthUsage[] }>;
};

type Currency = "EUR" | "GBP";

interface Member { id: string; name: string; email: string | null }

interface Group {
  id: string;
  name: string;
  /** The currency in which the group settles up. */
  currency: Currency;
  members: Member[];
  createdAt: string;
  archived: boolean;
}

interface Expense {
  id: string;
  description: string;
  category: "accommodation" | "transport" | "food" | "activities" | "other";
  /** In `currency`, with two decimals. */
  amount: number;
  currency: Currency;
  /** Id of the member who paid. */
  paidBy: string;
  /** Day of the expense, such as "2026-02-14". */
  date: string;
  /** Who the expense is for. It is divided in proportion to `shares`: with shares 2 and 1, the first person carries two thirds. */
  split: { memberId: string; shares: number }[];
  /** Set if somebody deleted the expense. Deleted expenses stay in the list but no longer count. */
  deletedAt: string | null;
}

/** Money that one member has already given to another to settle up. */
interface Payment { id: string; from: string; to: string; amount: number; currency: Currency; date: string; note: string | null }

declare const tools: {
  /** Lists all groups the user belongs to, with their members. */
  listGroups(input: {}): Promise<{ groups: Group[] }>;

  /** Lists the expenses of a group, newest first, 20 per page. */
  listExpenses(input: { groupId: string; page?: number }): Promise<{ expenses: Expense[]; nextPage: number | null }>;

  /** Lists all payments between members of a group. */
  listPayments(input: { groupId: string }): Promise<{ payments: Payment[] }>;

  /** Gets the exchange rate of a day: one unit of `from` is worth `rate` units of `to`. For weekends and bank holidays it is the rate of the last banking day before. */
  getExchangeRate(input: { from: Currency; to: Currency; date: string }): Promise<{ from: Currency; to: Currency; date: string; rate: number }>;

  /** Posts a message to the chat of a group. All members see it. Line breaks are kept. */
  postGroupMessage(input: { groupId: string; text: string }): Promise<{ messageId: string; postedAt: string }>;
};

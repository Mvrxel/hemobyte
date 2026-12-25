interface Member { id: string; name: string; email: string | null }

interface Group {
  id: string;
  name: string;
  currency: string;
  createdOn: string;
  archived: boolean;
  members: Member[];
}

interface Expense {
  id: string;
  /** YYYY-MM-DD */
  date: string;
  title: string;
  /** In the currency of the group. */
  amount: number;
  /** Member who paid the bill. */
  paidBy: string;
  /** Members who share this cost in equal parts. The payer is only in here if they take part in the cost. */
  splitBetween: string[];
  addedBy: string;
  /** Set when somebody removed the expense from the group; it no longer counts then. */
  deletedAt: string | null;
}

interface Payback {
  id: string;
  date: string;
  /** Member who gave the money. */
  from: string;
  /** Member who got the money. */
  to: string;
  /** In the currency of the group. */
  amount: number;
  method: "cash" | "bank_transfer" | "other";
}

declare const tools: {
  /** Lists the groups that the user is in, with their members. */
  listGroups(input: {}): Promise<{ groups: Group[] }>;
  /** Lists all expenses of a group in the order they were added, including deleted ones. */
  listExpenses(input: { groupId: string }): Promise<{ expenses: Expense[] }>;
  /** Lists money that members of a group have already paid back to each other. */
  listPaybacks(input: { groupId: string }): Promise<{ paybacks: Payback[] }>;
  /** Posts a plain text message in the chat of a group. Every member sees it at once. */
  postMessage(input: { groupId: string; text: string }): Promise<{ messageId: string; status: "sent" }>;
};

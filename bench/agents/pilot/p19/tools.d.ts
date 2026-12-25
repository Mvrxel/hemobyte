interface ExpenseClaim {
  /** For example "EXP-2081". */
  id: string;
  employee: { id: string; name: string };
  /** Name of the expense category, for example "Travel". Every claim has exactly one. */
  category: string;
  merchant: string;
  /** Amount in euros, including VAT. */
  amount: number;
  /** Date on the receipt, YYYY-MM-DD. */
  expenseDate: string;
  /** Date the employee handed in the claim, YYYY-MM-DD. */
  submittedOn: string;
  /** submitted: waiting for approval. approved: will be paid back with the next run. paid: paid back. rejected: turned down, will not be paid back. */
  status: "submitted" | "approved" | "paid" | "rejected";
  /** Remark by the approver, if there is one. */
  note: string | null;
}

declare const tools: {
  /** Lists the expense claims of the whole company, oldest expense date first. `from` and `to` are dates (YYYY-MM-DD) that apply to `expenseDate`, both inclusive. Returns all matching claims at once. */
  listExpenseClaims(input: {
    from?: string;
    to?: string;
    status?: ExpenseClaim["status"];
    employeeId?: string;
  }): Promise<{ claims: ExpenseClaim[] }>;
};

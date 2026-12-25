interface Account {
  id: string;
  name: string;
  city: string;
  industry: string;
  /** "prospect": no contract yet. "customer": has a running contract. "former": the contract has ended. */
  status: "prospect" | "customer" | "former";
  /** Full name of the salesperson who looks after the account. */
  owner: string;
  /** Value of the running contract in euros per year, null without a running contract. */
  annualValue: number | null;
  /** Day on which the contract renews, as YYYY-MM-DD, null without a running contract. */
  renewsOn: string | null;
  /** Day of the last call, meeting or email with the account by anyone on the team, as YYYY-MM-DD. Null if no contact has ever been logged. */
  lastContactOn: string | null;
  lastContactType: "call" | "meeting" | "email" | null;
}

declare const tools: {
  /** Lists the accounts in the customer database, ordered by name. With `owner: "me"` it returns only the accounts of the signed-in salesperson; the default is "everyone". */
  listAccounts(input: { owner?: "me" | "everyone"; status?: Account["status"] }): Promise<{ accounts: Account[] }>;
};

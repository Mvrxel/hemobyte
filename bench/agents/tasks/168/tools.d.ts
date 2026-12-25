interface User {
  id: string;
  name: string;
  email: string;
  team: string;
  /** False for people who have left. Accounts cannot be given to them. */
  active: boolean;
}

interface Account {
  id: string;
  name: string;
  city: string;
  sector: "public" | "private" | "nonprofit";
  /** `active`: has a running contract. `prospect`: has not bought anything yet. `inactive`: former customer. */
  status: "prospect" | "active" | "inactive";
  ownerId: string;
  /** Open tasks of the owner on this account. */
  openTaskCount: number;
  /** Contract value per year in euros, or `null` without a contract. */
  annualValue: number | null;
}

declare const tools: {
  /** Finds users by a part of their name. Upper and lower case do not matter. */
  findUsers(input: { name: string }): Promise<{ users: User[] }>;

  /**
   * Lists accounts ordered by id, 15 per page. The first page is 1.
   * Every call shows the accounts as they are at that moment, so an account that has moved to another owner is no longer in the old owner's list.
   */
  listAccounts(input: { ownerId?: string; status?: Account["status"]; page?: number }): Promise<{ accounts: Account[]; totalCount: number; nextPage: number | null }>;

  /**
   * Gives an account to another user. With `moveOpenTasks` the open tasks of the old owner go to the new one, otherwise they stay with the old owner.
   * Fails with the message "Service temporarily unavailable" when the system is busy; nothing has changed then and the same call can be made again.
   * Fails with a message that starts with "Account is locked" while the account is being merged with a duplicate; the owner cannot be changed until the merge is finished, which can take days.
   */
  changeAccountOwner(input: { accountId: string; newOwnerId: string; moveOpenTasks: boolean }): Promise<{ accountId: string; ownerId: string; tasksMoved: number }>;

  /** Sends an internal message to one user. The text is plain text and can have several lines. */
  sendMessage(input: { toUserId: string; subject: string; text: string }): Promise<{ messageId: string; status: "sent" }>;
};

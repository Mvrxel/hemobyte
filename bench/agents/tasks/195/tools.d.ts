interface Member {
  id: string;
  name: string;
  role: "parent" | "child";
  color: string;
}

interface ChoreEntry {
  id: string;
  /** Local date the chore was planned for, YYYY-MM-DD. */
  date: string;
  chore: string;
  /** Member id of the person whose turn it was. */
  assignedTo: string;
  /** "done": somebody did it. "missed": nobody did it. "cancelled": it was not needed that day. */
  status: "done" | "missed" | "cancelled";
  /** Member id of the person who really did it, which can be someone else than the one whose turn it was. null unless the status is "done". */
  doneBy: string | null;
}

declare const tools: {
  /** Lists the members of your household in the chore app. */
  listMembers(input: {}): Promise<{ members: Member[] }>;

  /** Returns the chore log from `from` to `to`, oldest first. Both are dates (YYYY-MM-DD) and inclusive. A period can have at most 31 days. */
  getChoreLog(input: { from: string; to: string }): Promise<{ entries: ChoreEntry[] }>;
};

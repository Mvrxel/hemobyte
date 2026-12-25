interface SheetSummary {
  id: string;
  title: string;
  /** Local date of the event, YYYY-MM-DD. */
  date: string;
  status: "open" | "closed";
  createdBy: string;
}

interface Signup {
  name: string;
  /** How many of the item this person brings. */
  quantity: number;
  comment: string | null;
  /** "cancelled" means that the person has taken the sign-up back. */
  status: "active" | "cancelled";
}

interface SheetItem {
  id: string;
  item: string;
  /** How many are needed in total. */
  needed: number;
  signups: Signup[];
}

interface Sheet extends SheetSummary {
  /** Local times, HH:MM on the 24-hour clock. */
  startTime: string;
  endTime: string;
  location: string;
  items: SheetItem[];
}

interface Group {
  id: string;
  name: string;
  memberCount: number;
  /** Nobody can post in an archived group. */
  archived: boolean;
}

declare const tools: {
  /** Lists the sign-up sheets that you created or signed up on, by date. */
  listSignupSheets(input: { status?: "open" | "closed" }): Promise<{ sheets: SheetSummary[] }>;

  /** Returns one sign-up sheet with all its items and the people who signed up. */
  getSignupSheet(input: { sheetId: string }): Promise<Sheet>;

  /** Lists the message groups that you are in. */
  listGroups(input: {}): Promise<{ groups: Group[] }>;

  /** Posts a plain text message to a group in your name. Line breaks are kept. Everyone in the group gets it at once, and it cannot be edited later. */
  postMessage(input: { groupId: string; text: string }): Promise<{ messageId: string }>;
};

interface Call {
  id: string;
  direction: "inbound" | "outbound";
  /** The other side's number in international form without spaces, such as "+353875550118". Null if the caller hides it. */
  number: string | null;
  /** UTC, which is also Irish time in winter. */
  startedAt: string;
  /** Length of the conversation or of the voicemail; 0 if there was neither. */
  durationSeconds: number;
  /**
   * "answered": the two sides talked. "missed": an inbound call that nobody picked up.
   * "voicemail": an inbound call that nobody picked up, and the caller left a message. "no_answer": an outbound call that the other side did not pick up.
   */
  result: "answered" | "missed" | "voicemail" | "no_answer";
  /** Automatic transcript of the message, or null. */
  voicemailText: string | null;
}

interface Contact {
  id: string;
  name: string;
  /** Numbers in the same form as in the call list. */
  phones: { label: "mobile" | "home" | "work"; number: string }[];
  email: string | null;
  address: string | null;
  notes: string | null;
}

declare const tools: {
  /** Lists all calls of the business line on one day ("YYYY-MM-DD"), earliest first. */
  listCalls(input: { date: string }): Promise<{ calls: Call[] }>;

  /** Lists the address book in alphabetical order. With `search`, only the contacts whose name, notes or numbers contain that text. */
  listContacts(input: { search?: string }): Promise<{ contacts: Contact[] }>;
};

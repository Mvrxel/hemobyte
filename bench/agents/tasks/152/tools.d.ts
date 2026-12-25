interface SavedReply {
  id: string;
  name: string;
  folder: "Booking" | "Daycare" | "Grooming" | "Billing" | "General";
  /** Subject line that is filled in with the reply, or null if the reply keeps the subject of the conversation. */
  subject: string | null;
  /** Plain text as the staff typed it. Words in double curly brackets are filled in when the reply is used. */
  body: string;
  createdBy: string;
  /** UTC. */
  updatedAt: string;
  timesUsed: number;
}

declare const tools: {
  /** Lists all saved replies of the team inbox in alphabetical order, or only those of one folder. */
  listSavedReplies(input: { folder?: SavedReply["folder"] }): Promise<{ savedReplies: SavedReply[] }>;
};

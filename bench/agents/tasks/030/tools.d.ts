interface EmailSummary {
  id: string;
  from: { name: string; address: string };
  subject: string;
  /** ISO time in UTC. */
  receivedAt: string;
  /** The first words of the text. */
  snippet: string;
  folder: "inbox" | "archive" | "spam";
  unread: boolean;
}

interface Email extends EmailSummary {
  to: string;
  /** The whole message as plain text, with line breaks. */
  body: string;
  attachments: { fileName: string; sizeBytes: number }[];
}

interface TrackingResult {
  trackingNumber: string;
  /** "expected": the sender has made a label, but Royal Mail does not have the parcel yet. */
  status: "expected" | "in_transit" | "out_for_delivery" | "delivered" | "returned_to_sender";
  lastEvent: { at: string; description: string; place: string } | null;
  /** Day of delivery as Royal Mail expects it, such as "2026-12-16". Null if it is not known or the parcel has arrived. */
  expectedOn: string | null;
}

declare const tools: {
  /**
   * Searches the mailbox, newest first, 15 messages per page. `after` and `before` are days such as "2026-12-01", both inclusive.
   * `text` looks for a word or phrase in subject and body, upper and lower case are the same. Without any filter it lists all mail.
   */
  searchEmails(input: { text?: string; from?: string; after?: string; before?: string; page?: number }): Promise<{ emails: EmailSummary[]; nextPage: number | null }>;

  /** Gets one email with its full text. Throws if the id does not exist. */
  getEmail(input: { id: string }): Promise<Email>;

  /** Looks up a Royal Mail parcel. The tracking number must be in capital letters and without spaces. Throws if Royal Mail does not know the number. */
  trackParcel(input: { trackingNumber: string }): Promise<TrackingResult>;
};

type Folder = "inbox" | "archive" | "spam" | "trash";

interface MessageInfo {
  id: string;
  folder: Folder;
  /** Set by the mail service. Adverts and newsletters from companies are "promotions"; bills, orders and parcels are "updates". */
  category: "personal" | "promotions" | "updates" | "social";
  from: { name: string; email: string };
  subject: string;
  /** UTC. */
  receivedAt: string;
  read: boolean;
  starred: boolean;
  attachmentCount: number;
  sizeBytes: number;
}

declare const tools: {
  /**
   * Lists the messages of a folder, newest first, 50 at a time. Pass `nextPageToken` as `pageToken` to get the next ones;
   * a token stays valid when messages are moved in the meantime, and no message is skipped.
   */
  listMessages(input: { folder: Folder; category?: MessageInfo["category"]; pageToken?: string }): Promise<{ messages: MessageInfo[]; nextPageToken: string | null }>;
  /**
   * Moves up to 50 messages to another folder. Either all of them are moved or none. Now and then the service is busy and the call
   * fails with "Service busy, please try again"; then nothing was moved, and the same call can simply be sent again.
   */
  moveMessages(input: { ids: string[]; to: Folder }): Promise<{ movedCount: number }>;
};

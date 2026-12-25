interface Message {
  id: string;
  folder: "inbox" | "archive" | "sent" | "deleted";
  /** One sender always has the same address, but the name can differ from mail to mail. */
  from: { name: string; address: string };
  subject: string;
  receivedAt: string;
  /** Size with all attachments. */
  sizeBytes: number;
  attachmentCount: number;
  isRead: boolean;
}

declare const tools: {
  /** Gets the owner of the mailbox and how full it is. */
  getMailbox(input: {}): Promise<{ ownerName: string; address: string; usedBytes: number; quotaBytes: number }>;

  /**
   * Lists the messages of the mailbox, newest first, 100 per page. The first page is 1. Without `folder` it covers all folders;
   * mails in "deleted" use up space until that folder is emptied. The mailbox counts 1 MB as 1,048,576 bytes.
   */
  listMessages(input: { folder?: Message["folder"]; page?: number }): Promise<{ messages: Message[]; total: number; nextPage: number | null }>;
};

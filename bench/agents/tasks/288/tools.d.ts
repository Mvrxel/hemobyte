interface Message {
  id: string;
  /** Time of arrival in UTC. */
  receivedAt: string;
  from: { name: string; email: string };
  /** Name of the customer in our records that the sender's address belongs to, or `null` if the address is unknown. */
  customerName: string | null;
  subject: string;
  /** Plain text. Lines that start with ">" are quoted from an earlier message. */
  body: string;
  hasAttachments: boolean;
}

declare const tools: {
  /** Finds messages in a shared mailbox whose subject contains the given text, oldest first. Upper and lower case do not matter. Only incoming messages are searched. */
  searchMessages(input: { mailbox: "orders" | "invoices" | "info"; subjectContains: string }): Promise<{ messages: Message[] }>;
};

interface ChatTranscript {
  caseNumber: string;
  channel: "website" | "app";
  /** The customer as stored in our records. */
  customer: { id: string; firstName: string; lastName: string };
  /** First name that our agent uses in the chat. */
  agentName: string;
  startedAt: string;
  endedAt: string;
  /** Oldest first. */
  messages: {
    /** Local time with UTC offset, such as "2026-03-17T10:42:08+00:00". */
    sentAt: string;
    sender: "customer" | "agent" | "bot";
    text: string;
  }[];
}

declare const tools: {
  /** Returns the full chat that belongs to a support case. Throws if the case has no chat. */
  getChatTranscript(input: { caseNumber: string }): Promise<ChatTranscript>;
};

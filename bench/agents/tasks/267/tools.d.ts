interface Newsletter {
  id: string;
  name: string;
  language: "en" | "de";
  subscriberCount: number;
}

interface Issue {
  id: string;
  newsletterId: string;
  subject: string;
  status: "draft" | "scheduled" | "sent";
  /** When the issue went out or is due to go out, with the offset of our local time. `null` for a draft without a date. */
  sendAt: string | null;
  /** "segment" issues only go to a part of the subscribers. */
  audience: "all" | "segment";
  /** Mails that arrived. 0 as long as the issue has not been sent. */
  delivered: number;
  bounced: number;
  /** People who opened the mail, each counted once. */
  uniqueOpens: number;
  uniqueClicks: number;
  unsubscribes: number;
}

declare const tools: {
  /** Lists our newsletters. */
  listNewsletters(input: {}): Promise<{ newsletters: Newsletter[] }>;

  /** Lists all issues of one newsletter, sent or not, newest first and drafts without a date at the top. */
  listIssues(input: { newsletterId: string }): Promise<{ issues: Issue[] }>;
};

interface Enquiry {
  id: string;
  memberId: string;
  subject: string;
  /** The topic the volunteer picked, or null if nobody picked one. */
  topicId: string | null;
  channel: "phone" | "email" | "web_form";
  /** UTC, which is also local time on the islands in winter. */
  openedAt: string;
  /** Minutes from opening to our first reply. Null if there has been no reply, which is always so for merged enquiries. */
  firstReplyMinutes: number | null;
  /** If a volunteer merged this enquiry into another one about the same thing, the id of that other one. Otherwise null. */
  mergedIntoId: string | null;
  handledBy: string | null;
}

interface Topic {
  id: string;
  name: string;
  /** "YYYY-MM-DD" */
  createdOn: string;
}

declare const tools: {
  /** Lists the enquiries that were opened from the day `from` to the day `to`, both included ("YYYY-MM-DD"). Oldest first, 50 per page. The first page is 1. */
  listEnquiries(input: { from: string; to: string; page?: number }): Promise<{ enquiries: Enquiry[]; page: number; pageCount: number }>;

  /** Lists the topics that volunteers can pick for an enquiry. */
  listTopics(input: {}): Promise<{ topics: Topic[] }>;
};

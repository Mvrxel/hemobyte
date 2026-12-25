interface Page {
  id: string;
  path: string;
  title: string;
  /** Topic area in the navigation of the website, for example "Property tax". */
  topicArea: string;
  /** A withdrawn page is no longer online; its feedback is kept. */
  status: "online" | "withdrawn";
  updatedAt: string;
}

/** One answer to the question "Was this page helpful?" at the bottom of a page. */
interface Feedback {
  id: string;
  pageId: string;
  /** In UTC. */
  createdAt: string;
  helpful: boolean;
  /** Reason that the visitor picked. Only asked after a "no", and visitors may skip it, so it is often `null`. */
  reason: "hard_to_understand" | "information_missing" | "outdated" | "link_broken" | "other" | null;
  comment: string | null;
  device: "desktop" | "mobile" | "tablet";
}

interface Channel {
  id: string;
  /** Name without the "#". */
  name: string;
  memberCount: number;
  archived: boolean;
}

declare const tools: {
  /** Lists all pages of the website, also the withdrawn ones. */
  listPages(input: { topicArea?: string }): Promise<{ pages: Page[] }>;

  /** Lists the feedback given between two dates (YYYY-MM-DD in UTC, both days included), newest first, 100 at a time. Pass `nextCursor` as `cursor` to get the next ones; it is `null` at the end. */
  listFeedback(input: { from: string; to: string; cursor?: string | null }): Promise<{ feedback: Feedback[]; nextCursor: string | null }>;

  /** Lists the channels of the team chat. */
  listChannels(input: {}): Promise<{ channels: Channel[] }>;

  /** Posts a message to a channel. Line breaks are kept. */
  postMessage(input: { channelId: string; text: string }): Promise<{ messageId: string; channelId: string }>;
};

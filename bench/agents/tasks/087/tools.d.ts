interface Crawl {
  id: string;
  site: string;
  startedAt: string;
  /** `null` while the crawl is still running or when it failed. */
  finishedAt: string | null;
  status: "running" | "finished" | "failed";
  pageCount: number;
}

interface CrawledPage {
  url: string;
  title: string | null;
  /** HTTP status that the page answered with, for example 200, 301 or 404. */
  statusCode: number;
  /** Page template in the content system. `null` for pages outside of it. */
  template: string | null;
  /** Department that is responsible for the content, as entered in the content system. `null` if nobody is entered. */
  department: string | null;
  lastModified: string | null;
  /** Ids of all tag manager containers that the page loaded, for example "GTM-ABC1234". */
  tagContainers: string[];
  loadTimeMs: number;
}

declare const tools: {
  /** Lists the crawls of our websites from the last weeks, newest first. */
  listCrawls(input: { site?: string }): Promise<{ crawls: Crawl[] }>;

  /** Returns the pages of a finished crawl, 50 at a time, in the order of their addresses. Pass `nextCursor` as `cursor` to get the next ones; it is `null` at the end. Pages are only stored for the latest finished crawl of a site. */
  listCrawledPages(input: { crawlId: string; cursor?: string | null }): Promise<{ pages: CrawledPage[]; nextCursor: string | null }>;
};

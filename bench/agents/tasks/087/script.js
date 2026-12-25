const SITE = "www.eastmere.example";
const OLD_CONTAINER = "GTM-5KD82M";
const NEW_CONTAINER = "GTM-WQ4T9L";

const hostOf = (site) => site.trim().toLowerCase().replace(/^https?:\/\//, "").replace(/\/.*$/, "");

const { crawls } = await tools.listCrawls({});
const siteCrawls = crawls.filter((c) => hostOf(c.site) === SITE);
const crawl = siteCrawls
  .filter((c) => c.status === "finished" && c.finishedAt !== null)
  .sort((a, b) => Date.parse(b.finishedAt) - Date.parse(a.finishedAt))[0];
if (!crawl) {
  return {
    problem: `No finished crawl of ${SITE} found`,
    crawlsOfSite: siteCrawls,
    sitesWithCrawls: [...new Set(crawls.map((c) => c.site))],
  };
}

const pages = [];
let cursor = null;
do {
  const result = await tools.listCrawledPages(cursor === null ? { crawlId: crawl.id } : { crawlId: crawl.id, cursor });
  pages.push(...result.pages);
  cursor = result.nextCursor;
} while (cursor !== null);

const loads = (page, container) => page.tagContainers.some((id) => id.trim().toUpperCase() === container);
const withOld = pages.filter((p) => loads(p, OLD_CONTAINER));
const affected = withOld.filter((p) => p.statusCode >= 200 && p.statusCode < 400);

const groups = new Map();
for (const page of affected) {
  const department = page.department?.trim() || null;
  if (!groups.has(department)) groups.set(department, []);
  groups.get(department).push({
    url: page.url,
    title: page.title,
    alsoLoadsNewContainer: loads(page, NEW_CONTAINER),
    ...(page.statusCode >= 300 ? { redirect: page.statusCode } : {}),
  });
}

// Departments by name, pages without a department at the end.
const departments = [...groups]
  .sort(([a], [b]) => (a === null ? 1 : b === null ? -1 : a.localeCompare(b)))
  .map(([department, list]) => ({
    department: department ?? "(no department entered)",
    pageCount: list.length,
    pages: list.sort((a, b) => a.url.localeCompare(b.url)),
  }));

const withBoth = affected.filter((p) => loads(p, NEW_CONTAINER)).length;
return {
  crawl: { startedAt: crawl.startedAt, finishedAt: crawl.finishedAt, pagesRead: pages.length, pageCount: crawl.pageCount },
  newerCrawlsNotUsed: siteCrawls
    .filter((c) => Date.parse(c.startedAt) > Date.parse(crawl.startedAt))
    .map((c) => ({ startedAt: c.startedAt, status: c.status })),
  pagesStillLoadingOldContainer: affected.length,
  ofThoseWithBothContainers: withBoth,
  ofThoseWithOldContainerOnly: affected.length - withBoth,
  ofThoseRedirects: affected.filter((p) => p.statusCode >= 300).length,
  errorAddressesLeftOut: withOld.length - affected.length,
  departments,
};

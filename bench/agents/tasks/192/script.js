const DAY = 86_400_000;
const dayNumber = (stamp) => Date.parse(`${stamp.slice(0, 10)}T00:00:00Z`) / DAY;

// 1. All enquiries of this year, without the spam.
const byId = new Map();
let page = 1;
while (page !== null) {
  const result = await tools.listEnquiries({ from: "2026-01-01", to: "2026-12-11", page });
  for (const enquiry of result.enquiries) byId.set(enquiry.id, enquiry);
  page = result.nextPage;
}
const all = [...byId.values()];
const enquiries = all.filter((e) => e.status !== "spam");

// 2. The visit history of everyone who has one.
const visitorIds = [...new Set(enquiries.filter((e) => e.visitorId !== null).map((e) => e.visitorId))];
const visitors = new Map();
const lookupErrors = new Map();
for (let i = 0; i < visitorIds.length; i += 10) {
  await Promise.all(
    visitorIds.slice(i, i + 10).map(async (visitorId) => {
      try {
        const { visitor } = await tools.getVisitor({ visitorId });
        visitors.set(visitorId, visitor);
      } catch (error) {
        lookupErrors.set(visitorId, error.message);
      }
    }),
  );
}

// 3. Days from first visit to enquiry, per source.
const daysBySource = new Map();
let noCookies = 0;
let historyDeleted = 0;
let lookupFailed = 0;
let firstVisitAfterEnquiry = 0;

for (const enquiry of enquiries) {
  if (enquiry.visitorId === null) {
    noCookies += 1;
    continue;
  }
  if (lookupErrors.has(enquiry.visitorId)) {
    lookupFailed += 1;
    continue;
  }
  const visitor = visitors.get(enquiry.visitorId);
  if (!visitor) {
    historyDeleted += 1;
    continue;
  }
  const days = dayNumber(enquiry.receivedAt) - dayNumber(visitor.firstVisitAt);
  if (days < 0) {
    firstVisitAfterEnquiry += 1; // cannot be right, so it is left out of the middle value
    continue;
  }
  const source = visitor.firstSource.trim().toLowerCase();
  if (!daysBySource.has(source)) daysBySource.set(source, []);
  daysBySource.get(source).push(days);
}

const median = (values) => {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 1 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
};
const summary = (source) => {
  const days = daysBySource.get(source) ?? [];
  return { enquiries: days.length, medianDays: median(days) };
};

const withVisitorId = enquiries.filter((e) => e.visitorId !== null).length;

return {
  period: "2026-01-01 to 2026-12-11",
  enquiriesWithoutSpam: enquiries.length,
  spamLeftOut: all.length - enquiries.length,
  instagram: summary("instagram"),
  google: summary("google"),
  otherSources: Object.fromEntries(
    [...daysBySource]
      .filter(([source]) => source !== "instagram" && source !== "google")
      .map(([source, days]) => [source, days.length]),
  ),
  noVisitHistory: { total: noCookies + historyDeleted, didNotAcceptCookies: noCookies, historyDeleted },
  repeatEnquiriesFromSameVisitor: withVisitorId - visitorIds.length,
  firstVisitAfterEnquiry,
  lookupFailed: { enquiries: lookupFailed, errors: [...new Set(lookupErrors.values())] },
};

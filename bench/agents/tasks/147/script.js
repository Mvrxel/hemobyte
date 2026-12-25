const results = await Promise.all([
  tools.searchLinks({ query: "flu", includeArchived: true }),
  tools.searchLinks({ query: "influenza", includeArchived: true }),
  tools.searchLinks({ medium: "poster", includeArchived: true }),
]);

const byId = new Map();
for (const { links } of results) {
  for (const link of links) byId.set(link.id, link);
}

const textOf = (link) => `${link.title} ${link.campaign ?? ""} ${link.targetUrl}`;
const isFlu = (link) => /(?<![a-z])flu(?:jab|shot|va[cx]|(?![a-z]))|influenza/i.test(textOf(link));
const isPharmacy = (link) => /pharmac|chemist|drugstore/i.test(textOf(link));
const isVaccination = (link) => /vaccin|\bjabs?\b|immuni[sz]/i.test(textOf(link));

const relevant = [...byId.values()]
  .filter((link) => isFlu(link) || (isPharmacy(link) && isVaccination(link)))
  .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));

const show = ({ shortUrl, targetUrl, title, campaign, medium, createdAt, createdBy, archived, totalClicks }) => ({
  shortUrl,
  targetUrl,
  title,
  campaign,
  medium,
  createdAt,
  createdBy,
  archived,
  totalClicks,
});

// All seasons are listed here, so that this season's link can be told apart from last year's.
const pharmacyPosters = relevant.filter((link) => link.medium === "poster" && isPharmacy(link));
const others = relevant.filter((link) => !pharmacyPosters.includes(link));
const recentOthers = others.filter((link) => Date.parse(link.createdAt) >= Date.parse("2026-01-01T00:00:00Z"));

return {
  pharmacyFluPostersNewestFirst: pharmacyPosters.map(show),
  otherFluLinksMadeIn2026: recentOthers.slice(0, 30).map(show),
  otherFluLinksMadeIn2026Count: recentOthers.length,
  otherFluLinksBefore2026Count: others.length - recentOthers.length,
};

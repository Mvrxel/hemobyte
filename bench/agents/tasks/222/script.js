const { totalQueries, queries } = await tools.getSearchQueries({ period: "last3months", limit: 500 });

const ranked = queries
  .filter((row) => row.position >= 11 && row.position <= 20)
  .filter((row) => !row.query.toLowerCase().includes("lindqvist"))
  .sort((a, b) => b.impressions - a.impressions || a.position - b.position)
  .map(({ query, impressions, clicks, position }) => ({ query, impressions, clicks, position }));

return {
  period: "last three months",
  topFive: ranked.slice(0, 5),
  matchingQueries: ranked.length,
  // Next in line, in case one of the five is a misspelling of the name.
  runnersUp: ranked.slice(5, 8),
  queriesChecked: queries.length,
  totalQueries,
  // The tool returns the 500 queries with the most clicks; the rest cannot be read.
  queriesNotChecked: Math.max(0, totalQueries - queries.length),
};

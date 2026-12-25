async function listAllEnquiries(from, to) {
  const first = await tools.listEnquiries({ from, to, page: 1 });
  const rest = await Promise.all(
    Array.from({ length: Math.max(first.pageCount - 1, 0) }, (_, i) =>
      tools.listEnquiries({ from, to, page: i + 2 })
    )
  );
  return [first, ...rest].flatMap((r) => r.enquiries).filter((e) => e.mergedIntoId === null);
}

const [january, december, { topics }] = await Promise.all([
  listAllEnquiries("2026-01-01", "2026-01-31"),
  listAllEnquiries("2025-12-01", "2025-12-31"),
  tools.listTopics({}),
]);

const newRow = (topic, createdOn) => ({ topic, createdOn, january: 0, december: 0, replyMinutes: [] });
const noTopic = newRow("No topic", null);
const rows = new Map(topics.map((t) => [t.id, newRow(t.name, t.createdOn)]));
function rowFor(topicId) {
  if (topicId === null) return noTopic;
  if (!rows.has(topicId)) rows.set(topicId, newRow(`Unknown topic (${topicId})`, null));
  return rows.get(topicId);
}

for (const e of january) {
  const row = rowFor(e.topicId);
  row.january += 1;
  if (e.firstReplyMinutes !== null) row.replyMinutes.push(e.firstReplyMinutes);
}
for (const e of december) rowFor(e.topicId).december += 1;

function medianHours(minutes) {
  if (minutes.length === 0) return null;
  const sorted = [...minutes].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  const median = sorted.length % 2 === 1 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
  return Math.round((median / 60) * 10) / 10;
}

const toOutput = (row) => {
  const out = {
    topic: row.topic,
    january: row.january,
    december: row.december,
    medianFirstReplyHoursJanuary: medianHours(row.replyMinutes),
    januaryWithoutReply: row.january - row.replyMinutes.length,
  };
  // The December number does not cover the whole month if the topic did not exist yet.
  if (row.createdOn !== null && row.createdOn > "2025-12-01") out.topicCreatedOn = row.createdOn;
  return out;
};

const topicRows = [...rows.values()]
  // Leave out topics that were only created after January and have no enquiries in the table.
  .filter((r) => r.january > 0 || r.december > 0 || r.createdOn <= "2026-01-31")
  .sort((a, b) => b.january - a.january || b.december - a.december || a.topic.localeCompare(b.topic));

return {
  table: [...topicRows, noTopic].map(toOutput),
  totalJanuary: january.length,
  totalDecember: december.length,
};

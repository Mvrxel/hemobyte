const { queues } = await tools.listQueues({});
const wanted = "student finance";
const exact = queues.filter((q) => q.name.trim().toLowerCase() === wanted);
const matches = exact.length ? exact : queues.filter((q) => q.name.toLowerCase().includes(wanted));
if (matches.length !== 1) {
  return { problem: "Could not tell which queue is Student Finance", queues: queues.map((q) => q.name) };
}

const { tickets } = await tools.listTickets({ queueId: matches[0].id });
const notPickedUp = tickets
  .filter((t) => !t.assignee && t.status !== "solved" && t.status !== "closed")
  .sort((a, b) => Date.parse(a.createdAt) - Date.parse(b.createdAt));

return {
  queue: matches[0].name,
  coverage: "Only tickets from the last 30 days can be listed",
  notPickedUpTotal: notPickedUp.length,
  longestWaiting: notPickedUp.slice(0, 5).map((t) => ({
    number: t.number,
    subject: t.subject,
    cameInLeedsTime: t.createdAt,
    status: t.status,
    priority: t.priority,
  })),
};

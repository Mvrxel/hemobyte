// The list starts with the newest ticket, so the longest waiting ones are at the end: read every page.
// Keyed by number, because a ticket that comes in meanwhile moves others onto the next page.
const openTickets = new Map();
let page = 1;
while (page !== null) {
  const result = await tools.listTickets({ status: "open", page });
  for (const ticket of result.tickets) openTickets.set(ticket.number, ticket);
  page = result.nextPage;
}

const unanswered = [...openTickets.values()]
  .filter((ticket) => ticket.firstReplyAt === null)
  .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));

return {
  openTicketsWithoutFirstReply: unanswered.length,
  longestWaiting: unanswered.slice(0, 5).map((ticket) => ({
    number: ticket.number,
    customer: ticket.customer.name,
    subject: ticket.subject,
    cameInUtc: ticket.createdAt,
  })),
};

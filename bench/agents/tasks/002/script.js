async function openTickets() {
  const tickets = [];
  let page = 1;
  while (page) {
    const result = await tools.listTickets({ status: "open", page });
    tickets.push(...result.tickets);
    page = result.nextPage;
  }
  return tickets;
}

async function ordersWith(fulfillmentStatus) {
  const orders = [];
  let cursor = null;
  do {
    const result = await tools.listOrders(cursor ? { fulfillmentStatus, cursor } : { fulfillmentStatus });
    orders.push(...result.orders);
    cursor = result.nextCursor;
  } while (cursor);
  return orders;
}

const [tickets, unfulfilled, partial] = await Promise.all([
  openTickets(),
  ordersWith("unfulfilled"),
  ordersWith("partial"),
]);

const normalize = (email) => (email || "").trim().toLowerCase();

const ticketsByEmail = new Map();
for (const ticket of tickets) {
  const email = normalize(ticket.requester.email);
  if (!email) continue;
  if (!ticketsByEmail.has(email)) ticketsByEmail.set(email, []);
  ticketsByEmail.get(email).push(ticket);
}

const waiting = [...unfulfilled, ...partial]
  .filter((order) => !order.cancelledAt && ticketsByEmail.has(normalize(order.customer.email)))
  .sort((a, b) => Date.parse(a.placedAt) - Date.parse(b.placedAt))
  .map((order) => ({
    number: order.number,
    placedAt: order.placedAt,
    name: order.customer.name,
    payment: order.financialStatus,
    sentSoFar: order.fulfillmentStatus === "partial" ? "part of it" : "nothing",
    stillToSend: order.lines
      .filter((line) => line.quantity > line.fulfilledQuantity)
      .map((line) => `${line.quantity - line.fulfilledQuantity} x ${line.title} (${line.sku})`),
    wroteAbout: ticketsByEmail
      .get(normalize(order.customer.email))
      .map((ticket) => ({ subject: ticket.subject, createdAt: ticket.createdAt })),
    checkoutNote: order.note,
  }));

return {
  // Orders with payment "pending" are in this list, but the money has not arrived yet.
  toPack: waiting.filter((order) => order.payment !== "refunded"),
  // The money went back to these customers, so there is probably nothing to send.
  refundedNotToPack: waiting.filter((order) => order.payment === "refunded"),
  openTicketCount: tickets.length,
};

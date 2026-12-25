const TODAY = "2026-04-21";
const THURSDAY = "2026-04-23";

const { appointments } = await tools.listAppointments({ from: THURSDAY, to: THURSDAY });
const allVisits = appointments.filter((a) => a.kind === "visit");
const visits = allVisits
  .filter((a) => a.status !== "cancelled")
  .sort((a, b) => (a.start < b.start ? -1 : a.start > b.start ? 1 : 0));

const lastValidOrder = async (customerId) => {
  // Newest first. Ask for more only if everything so far was cancelled.
  for (let limit = 20; ; limit *= 5) {
    const { orders } = await tools.listOrders({ customerId, limit });
    const valid = orders.filter((o) => o.status !== "cancelled");
    if (valid.length) return valid.reduce((latest, o) => (o.orderedOn > latest.orderedOn ? o : latest));
    if (orders.length < limit) return null;
  }
};

const loadShop = async (customerId) => {
  const [customer, order, { invoices }] = await Promise.all([
    tools.getCustomer({ id: customerId }),
    lastValidOrder(customerId),
    tools.listInvoices({ customerId }),
  ]);
  let openCents = 0;
  let overdueCents = 0;
  let creditCents = 0;
  const openInvoices = [];
  for (const i of invoices) {
    const rest = Math.round(i.total * 100) - Math.round(i.paid * 100);
    if (rest < 0) creditCents -= rest;
    if (rest <= 0) continue;
    // dueOn is the last day to pay, so an invoice due today is not overdue yet.
    const overdue = i.dueOn < TODAY;
    openCents += rest;
    if (overdue) overdueCents += rest;
    openInvoices.push({ number: i.number, dueOn: i.dueOn, open: rest / 100, overdue });
  }
  return { customer, order, openCents, overdueCents, creditCents, openInvoices };
};

const shops = new Map();
for (const v of visits) {
  if (v.customerId && !shops.has(v.customerId)) shops.set(v.customerId, loadShop(v.customerId));
}

const sheet = await Promise.all(
  visits.map(async (v) => {
    const time = { start: v.start, end: v.end };
    if (!v.customerId) return { ...time, shop: null, title: v.title, note: "No customer is entered for this visit." };
    const { customer, order, openCents, overdueCents, creditCents, openInvoices } = await shops.get(v.customerId);
    const contact = customer.contacts.find((c) => c.id === v.contactId) || null;
    const row = {
      ...time,
      title: v.title,
      shop: customer.name,
      address: `${customer.address.street}, ${customer.address.postcode} ${customer.address.city}`,
      meeting: contact ? { name: contact.name, role: contact.role, phone: contact.phone } : null,
      lastOrder: order ? { date: order.orderedOn, amountBeforeVat: order.amount, number: order.number } : null,
      owesInclVat: openCents / 100,
      ofThatOverdue: overdueCents / 100,
      openInvoices,
    };
    if (creditCents) row.creditNotDeducted = creditCents / 100;
    return row;
  })
);

return {
  date: THURSDAY,
  overdueAsOf: TODAY,
  visits: sheet,
  cancelledVisitsLeftOut: allVisits
    .filter((a) => a.status === "cancelled")
    .map((a) => ({ start: a.start, title: a.title })),
};

const OUTAGE_DAY = "2026-11-14";
const NOTE = "Outage 14 November";
const ALREADY_CREDITED = "salon moreau";

const plain = (text) =>
  text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/\s+/g, " ").trim();
const euros = (cents) => (cents / 100).toFixed(2);

// 1. Read all tickets with the tag, open and solved ones.
const tickets = new Map();
let page = 1;
while (page !== null) {
  const result = await tools.searchTickets({ tag: "outage", page });
  for (const ticket of result.tickets) tickets.set(ticket.id, ticket);
  page = result.nextPage;
}

// The tag may have been used for earlier outages, so only tickets since Saturday count.
const outageStart = Date.parse(`${OUTAGE_DAY}T00:00:00Z`);
const utc = (stamp) => Date.parse(/(Z|[+-]\d\d:?\d\d)$/.test(stamp) || !stamp.includes("T") ? stamp : `${stamp}Z`);
const aboutSaturday = [];
const older = [];
for (const ticket of tickets.values()) {
  (utc(ticket.createdAt) >= outageStart ? aboutSaturday : older).push(ticket);
}

const customerIds = [...new Set(aboutSaturday.filter((t) => t.customerId !== null).map((t) => t.customerId))];
const notCustomers = new Map();
for (const ticket of aboutSaturday) {
  if (ticket.customerId === null) notCustomers.set(ticket.from.email.toLowerCase(), ticket.from.name);
}

// 2. Look up every customer once and decide before any credit is given.
const failed = [];
const customers = [];
for (let i = 0; i < customerIds.length; i += 10) {
  const batch = customerIds.slice(i, i + 10);
  const results = await Promise.allSettled(batch.map((customerId) => tools.getCustomer({ customerId })));
  results.forEach((result, j) => {
    if (result.status === "fulfilled") customers.push(result.value);
    else {
      const ticket = aboutSaturday.find((t) => t.customerId === batch[j]);
      failed.push({ customer: ticket.from.name, customerId: batch[j], step: "look up the account", error: result.reason.message });
    }
  });
}

const toCredit = [];
const skipped = [];
for (const customer of customers) {
  const { status, interval, priceCents, cancelledAt } = customer.subscription;
  const skip = (reason) => skipped.push({ customer: customer.businessName, reason });

  if (plain(customer.businessName).includes(ALREADY_CREDITED)) {
    skip("already has the credit");
  } else if (status === "trial") {
    skip("free trial");
  } else if (status === "cancelled") {
    skip("cancelled");
  } else if (cancelledAt !== null) {
    skip(`has cancelled (${cancelledAt.slice(0, 10)}), although the subscription still shows as ${status}`);
  } else {
    const amountCents = Math.round(interval === "year" ? priceCents / 52 : (priceCents * 12) / 52);
    if (amountCents > 0) toCredit.push({ customer, amountCents });
    else skip("pays nothing, so a week's fee is 0");
  }
}

// 3. Give the credits, one call per customer and no retries, because every call adds another credit.
const credited = [];
let totalCents = 0;
for (const { customer, amountCents } of toCredit) {
  try {
    await tools.createCredit({ customerId: customer.id, amountCents, note: NOTE });
    totalCents += amountCents;
    credited.push({
      customer: customer.businessName,
      plan: `${customer.subscription.plan}, ${euros(customer.subscription.priceCents)} EUR per ${customer.subscription.interval}`,
      creditEUR: euros(amountCents),
    });
  } catch (error) {
    failed.push({
      customer: customer.businessName,
      customerId: customer.id,
      step: `create the credit of ${euros(amountCents)} EUR`,
      error: error.message,
    });
  }
}

return {
  credited,
  creditedCount: credited.length,
  totalEUR: euros(totalCents),
  skipped,
  failed,
  wroteInButNotCustomers: [...notCustomers.values()],
  olderOutageTicketsIgnored: older.map((t) => ({ from: t.from.name, subject: t.subject, date: t.createdAt.slice(0, 10) })),
};

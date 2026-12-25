const LOT = "NL-2609";
const TAG = "battery cover";
const SUBJECT = "Your night light: please check the battery cover";
const textFor = (firstName) =>
  `Hello ${firstName}, the battery cover on your night light may come loose. Please stop using the light and reply to this mail, and we will send you a new cover free of charge. Kind regards, Ilse and Jonas`;

const pause = (ms) =>
  typeof setTimeout === "function" ? new Promise((resolve) => setTimeout(resolve, ms)) : Promise.resolve();
const errorText = (e) => String(e?.message ?? e);
const unique = (list) => [...new Set(list)];

// Customer details are typed in anew with every order, so compare them in a normalized form.
const cleanEmail = (email) => (email ?? "").trim().toLowerCase();
const cleanText = (text) =>
  (text ?? "").normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/\s+/g, " ").trim();
// The last digits are the same with and without the country code.
const cleanPhone = (phone) => (phone ?? "").replace(/\D/g, "").slice(-8);

// --- Read everything before the first mail goes out ---

const listTaggedTickets = async () => {
  const all = [];
  let page = 1;
  while (page !== null) {
    const result = await tools.listTickets({ tag: TAG, page });
    all.push(...result.tickets);
    page = result.nextPage;
  }
  return all;
};

const [lot, tickets] = await Promise.all([tools.getLot({ lotNumber: LOT }), listTaggedTickets()]);

const piecesFromLot = new Map();
for (const s of lot.shipments) {
  piecesFromLot.set(s.orderNumber, (piecesFromLot.get(s.orderNumber) ?? 0) + s.quantity);
}

const ordersNotLoaded = [];
const loadOrders = async (orderNumbers) => {
  try {
    return (await tools.getOrders({ orderNumbers })).orders;
  } catch (e) {
    if (orderNumbers.length === 1) {
      ordersNotLoaded.push({ orderNumber: orderNumbers[0], error: errorText(e) });
      return [];
    }
    // One unknown number makes the whole call fail, so get them one by one.
    const orders = [];
    for (const number of orderNumbers) orders.push(...(await loadOrders([number])));
    return orders;
  }
};

const orderNumbers = [...piecesFromLot.keys()];
const orders = [];
for (let i = 0; i < orderNumbers.length; i += 10) {
  orders.push(...(await loadOrders(orderNumbers.slice(i, i + 10))));
}

// --- Who still has a light from the lot? ---

const records = orders.map((order) => {
  const lines = order.lines.filter((l) => l.sku === lot.sku);
  const fromLot = piecesFromLot.get(order.orderNumber) ?? 0;
  const bought = lines.length ? lines.reduce((sum, l) => sum + l.quantity, 0) : fromLot;
  const returned = lines.reduce((sum, l) => sum + l.returnedQuantity, 0);
  const kept = bought - returned;
  return {
    orderNumber: order.orderNumber,
    placedOn: order.placedOn,
    firstName: order.customer.firstName.trim(),
    fullName: `${order.customer.firstName.trim()} ${order.customer.lastName.trim()}`.trim(),
    nameKey: cleanText(`${order.customer.firstName} ${order.customer.lastName}`),
    email: (order.customer.email ?? "").trim(),
    emailKey: cleanEmail(order.customer.email),
    phone: (order.customer.phone ?? "").trim(),
    phoneKey: cleanPhone(order.customer.phone),
    city: order.customer.city,
    cityKey: cleanText(order.customer.city),
    stillHas: kept > 0,
    // False if the order also had pieces from another lot and the ones sent back may have been ours.
    certain: kept > bought - fromLot,
  };
});

const samePerson = (a, b) => {
  if (a.emailKey && a.emailKey === b.emailKey) return true;
  if (a.nameKey !== b.nameKey) return false;
  if (a.phoneKey && a.phoneKey === b.phoneKey) return true;
  const detailsDiffer = (a.emailKey && b.emailKey) || (a.phoneKey && b.phoneKey);
  return a.cityKey === b.cityKey && !detailsDiffer;
};

let people = [];
for (const record of records) {
  const matches = people.filter((person) => person.some((other) => samePerson(other, record)));
  people = people.filter((person) => !matches.includes(person));
  people.push([...matches.flat(), record]);
}
// Newest order first: it has the most recent contact details.
for (const person of people) person.sort((a, b) => b.placedOn.localeCompare(a.placedOn));

const sentEverythingBack = people.filter((person) => !person.some((r) => r.stillHas));
const owners = people.filter((person) => person.some((r) => r.stillHas));

// --- Who has already written to us? ---

const ticketEmails = new Set(tickets.map((t) => cleanEmail(t.from.email)).filter(Boolean));
const ticketOrders = new Set(tickets.map((t) => t.orderNumber).filter(Boolean));
const ticketNames = new Set(tickets.map((t) => cleanText(t.from.name)).filter(Boolean));

const howTheyWrote = (person) => {
  if (person.some((r) => ticketEmails.has(r.emailKey))) return "email address";
  if (person.some((r) => ticketOrders.has(r.orderNumber))) return "order number";
  if (person.some((r) => ticketNames.has(r.nameKey))) return "name only";
  return null;
};

const summary = (person) => ({
  name: person[0].fullName,
  city: person[0].city,
  orders: person.filter((r) => r.stillHas).map((r) => r.orderNumber),
  ...(person.some((r) => r.stillHas && r.certain)
    ? {}
    : { note: "Sent some lights back; the ones they kept may be from another lot." }),
});

// --- Send the mails ---

/** Returns null if the mail was sent, otherwise the reason why not. A failed call never sends anything. */
const send = async (to, firstName) => {
  for (let attempt = 1; ; attempt++) {
    try {
      await tools.sendEmail({ to, subject: SUBJECT, text: textFor(firstName) });
      return null;
    } catch (e) {
      const message = errorText(e);
      if (/does not exist/i.test(message) || attempt === 8) return message;
      await pause(attempt * 500);
    }
  }
};

const emailed = [];
const notReached = [];
const alreadyWrote = [];

for (const person of owners) {
  const matchedBy = howTheyWrote(person);
  if (matchedBy) {
    alreadyWrote.push({ ...summary(person), matchedBy });
    continue;
  }

  const addresses = new Map();
  for (const r of person) if (r.emailKey && !addresses.has(r.emailKey)) addresses.set(r.emailKey, r);

  const problems = [];
  let sentTo = null;
  for (const r of addresses.values()) {
    const problem = await send(r.email, r.firstName);
    if (problem === null) {
      sentTo = r.email;
      break;
    }
    problems.push(`${r.email}: ${problem}`);
  }

  if (sentTo) {
    emailed.push({ ...summary(person), email: sentTo });
  } else {
    notReached.push({
      ...summary(person),
      phones: unique(person.map((r) => r.phone).filter(Boolean)),
      reason: problems.length ? problems.join("; ") : "no email address",
    });
  }
}

return {
  product: lot.productName,
  emailedCount: emailed.length,
  emailed,
  notReachedCount: notReached.length,
  notReached,
  alreadyWrote,
  sentEverythingBack: sentEverythingBack.map((person) => person[0].fullName),
  ordersNotLoaded,
};

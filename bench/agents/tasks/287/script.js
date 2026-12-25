const AUTUMN_START = "2026-09-01";
const WHEEL = /wheel|hjul/i;
// The search needs the exact spelling, so try the ones that sound alike too.
const LAST_NAMES = ["Pedersen", "Petersen", "Pederson", "Peterson", "Pettersen", "Petterson"];

async function inBatches(items, work, size = 8) {
  const results = [];
  for (let i = 0; i < items.length; i += size) {
    results.push(...(await Promise.all(items.slice(i, i + size).map(work))));
  }
  return results;
}

async function lookUp(cities) {
  const searches = LAST_NAMES.flatMap((lastName) => cities.map((city) => (city ? { lastName, city } : { lastName })));
  const found = await inBatches(searches, (search) => tools.searchCustomers(search));
  const customers = [...new Map(found.flatMap((r) => r.customers).map((c) => [c.id, c])).values()];

  const caseLists = await inBatches(customers, (customer) => tools.listCases({ customerId: customer.id }));
  const candidates = customers.flatMap((customer, i) =>
    caseLists[i].cases.filter((c) => c.productType === "stroller" || WHEEL.test(c.subject)).map((c) => ({ customer, id: c.id })),
  );
  const details = await inBatches(candidates, (candidate) => tools.getCase({ caseId: candidate.id }));

  const cases = candidates.map(({ customer }, i) => {
    const details_ = details[i];
    const fromCustomer = details_.entries.filter((e) => e.type === "message_in");
    return {
      customer,
      details: details_,
      fromCustomer,
      isMatch:
        (WHEEL.test(details_.subject) || fromCustomer.some((e) => WHEEL.test(e.text))) &&
        (details_.openedOn >= AUTUMN_START || fromCustomer.some((e) => e.at >= AUTUMN_START)),
    };
  });
  return { customers, cases };
}

const customerInfo = (c) => ({
  name: [c.title, c.firstName, c.lastName].filter(Boolean).join(" "),
  address: `${c.street}, ${c.postcode} ${c.city}`,
  email: c.email,
  phone: c.phone,
});
const message = (entry) => (entry ? { at: entry.at, author: entry.author, text: entry.text } : null);

const fullInfo = ({ customer, details, fromCustomer }) => {
  const lastOutIndex = details.entries.map((e) => e.type).lastIndexOf("message_out");
  return {
    caseNumber: details.id,
    customer: customerInfo(customer),
    product: details.productName,
    subject: details.subject,
    openedOn: details.openedOn,
    status: details.status,
    handler: details.handler,
    lastMessageToCustomer: message(details.entries[lastOutIndex]),
    firstMessageFromCustomer: message(fromCustomer[0]),
    messagesFromCustomerSinceThen: details.entries
      .slice(lastOutIndex + 1)
      .filter((e) => e.type === "message_in")
      .map(message),
  };
};
const shortInfo = ({ customer, details }) => ({
  caseNumber: details.id,
  customer: `${customerInfo(customer).name}, ${customer.city}`,
  product: details.productName,
  subject: details.subject,
  openedOn: details.openedOn,
  status: details.status,
  handler: details.handler,
});

let searchedIn = "Aarhus";
let result = await lookUp(["Aarhus", "Århus"]);
if (!result.cases.some((c) => c.isMatch)) {
  // She may be registered under a suburb with a name of its own, or an old address.
  const inAarhus = result;
  const everywhere = await lookUp([null]);
  if (everywhere.cases.some((c) => c.isMatch) || !inAarhus.cases.length) {
    searchedIn = "all towns, because nothing fitted in Aarhus";
    result = everywhere;
  }
}

const matches = result.cases
  .filter((c) => c.isMatch)
  .sort(
    (a, b) =>
      (a.customer.title === "Mr") - (b.customer.title === "Mr") || b.details.openedOn.localeCompare(a.details.openedOn),
  );

return {
  searchedIn,
  matchCount: matches.length,
  matches: matches.map(fullInfo),
  otherStrollerCases: result.cases
    .filter((c) => !c.isMatch)
    .sort((a, b) => b.details.openedOn.localeCompare(a.details.openedOn))
    .slice(0, 20)
    .map(shortInfo),
  customersFound: result.customers.length,
};

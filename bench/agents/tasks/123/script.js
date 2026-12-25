const plain = (text) => (text ?? "").normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

const [searches, { orders }] = await Promise.all([
  Promise.all(["Kinsale", "café", "cafe", "coffee"].map((query) => tools.searchCustomers({ query }))),
  tools.listOrders({ from: "2024-01-01" }),
]);

const customers = new Map();
for (const { customers: found } of searches) {
  for (const customer of found) customers.set(customer.id, customer);
}

// Descriptions begin with the piece and the wood: "Bench, ash, 220 x 45 cm".
const isAshBench = (item) => {
  const [piece, wood] = item.description.split(",");
  return /bench/i.test(piece) && /\bash\b/i.test(`${piece} ${wood ?? ""}`);
};

const candidates = [...customers.values()].map((customer) => {
  const benchOrders = orders.filter(
    (order) => order.customerId === customer.id && order.status !== "cancelled" && order.items.some(isAshBench)
  );
  const matches = {
    kinsale: plain([customer.town, customer.company, customer.notes].join(" ")).includes("kinsale"),
    cafe: /cafe|coffee|tea ?room/.test(plain([customer.company, customer.contactName, customer.notes].join(" "))),
    ashBench: benchOrders.length > 0,
    // Spring 2025, taken broadly: February to the middle of June.
    ashBenchLastSpring: benchOrders.some((order) => order.orderedOn >= "2025-02-01" && order.orderedOn <= "2025-06-15"),
  };
  return {
    name: customer.contactName,
    phone: customer.phone,
    email: customer.email,
    company: customer.company,
    town: customer.town,
    notes: customer.notes,
    ashBenchOrders: benchOrders.map((order) => ({
      orderedOn: order.orderedOn,
      deliveredOn: order.deliveredOn,
      status: order.status,
      benches: order.items.filter(isAshBench),
    })),
    matches,
    score: Object.values(matches).filter(Boolean).length,
  };
});

candidates.sort((a, b) => b.score - a.score);
const fullMatches = candidates.filter((candidate) => candidate.score === 4);

return fullMatches.length > 0
  ? { fullMatches }
  : { fullMatches, closest: candidates.filter((candidate) => candidate.score >= 2 || candidate.matches.kinsale).slice(0, 10) };

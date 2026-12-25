const PARALLEL = 5;

async function loadOrders(orderedFrom, orderedTo) {
  const first = await tools.listTicketOrders({ orderedFrom, orderedTo, page: 1 });
  const orders = [...first.orders];
  for (let start = 2; start <= first.totalPages; start += PARALLEL) {
    const pages = [];
    for (let page = start; page < start + PARALLEL && page <= first.totalPages; page++) {
      pages.push(tools.listTicketOrders({ orderedFrom, orderedTo, page }));
    }
    for (const result of await Promise.all(pages)) orders.push(...result.orders);
  }
  return orders;
}

// Tickets and revenue (in cents, to avoid rounding errors) per pool, without cancelled orders.
function sumByPool(orders) {
  const sums = new Map();
  for (const order of orders) {
    if (order.status === "cancelled") continue;
    const sum = sums.get(order.poolId) ?? { tickets: 0, cents: 0 };
    for (const ticket of order.tickets) sum.tickets += ticket.quantity;
    sum.cents += Math.round(order.total * 100);
    sums.set(order.poolId, sum);
  }
  return sums;
}

function change(currentCents, previousCents) {
  if (previousCents === 0) return null;
  const percent = Math.round(((currentCents - previousCents) / previousCents) * 1000) / 10;
  return `${percent > 0 ? "+" : ""}${percent.toFixed(1)}%`;
}

const pools = await tools.listPools({});
const january = sumByPool(await loadOrders("2026-01-01", "2026-01-31"));
const february = sumByPool(await loadOrders("2026-02-01", "2026-02-28"));

// Pools without sales are listed too, and so are pools that only appear in the orders.
const names = new Map(pools.map((pool) => [pool.id, pool.name]));
for (const id of [...january.keys(), ...february.keys()]) {
  if (!names.has(id)) names.set(id, `Unknown pool (${id})`);
}

const none = { tickets: 0, cents: 0 };
const rows = [...names].map(([id, name]) => ({
  name,
  feb: february.get(id) ?? none,
  jan: january.get(id) ?? none,
}));
rows.sort((a, b) => b.feb.cents - a.feb.cents || a.name.localeCompare(b.name));

const total = { name: "All pools", feb: { ...none }, jan: { ...none } };
for (const row of rows) {
  total.feb.tickets += row.feb.tickets;
  total.feb.cents += row.feb.cents;
  total.jan.tickets += row.jan.tickets;
  total.jan.cents += row.jan.cents;
}

const present = (row) => ({
  pool: row.name,
  ticketsSold: row.feb.tickets,
  revenueEuros: (row.feb.cents / 100).toFixed(2),
  januaryRevenueEuros: (row.jan.cents / 100).toFixed(2),
  // null: no revenue in January, so there is nothing to compare with
  revenueChange: change(row.feb.cents, row.jan.cents),
});

return {
  month: "February 2026, by order date, cancelled orders left out",
  pools: rows.map(present),
  total: present(total),
};

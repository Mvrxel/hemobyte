const TODAY = "2026-11-10";
const ORDERED_FROM = "2026-09-01";
const ALLOWED_DAYS = 5;

const found = await tools.searchSuppliers({ name: "Labcore Scientific" });
if (found.length === 0) {
  return { problem: "No supplier called Labcore Scientific found.", similar: await tools.searchSuppliers({ name: "Labcore" }) };
}
// If there are several entries, the framework contract belongs to one with a contract number
const withContract = found.filter((s) => s.contractNumber);
const suppliers = withContract.length > 0 ? withContract : found;

const listOrders = async (supplier) => {
  const orders = [];
  let cursor;
  do {
    const input = { supplierId: supplier.id, orderedFrom: ORDERED_FROM };
    if (cursor) input.cursor = cursor;
    const page = await tools.listPurchaseOrders(input);
    orders.push(...page.orders.map((o) => ({ ...o, supplierName: supplier.name })));
    cursor = page.nextCursor;
  } while (cursor);
  return orders;
};

const [holidays, orderLists] = await Promise.all([
  tools.listPublicHolidays({ year: 2026 }),
  Promise.all(suppliers.map(listOrders)),
]);
const orders = orderLists.flat();

const holidayDates = new Set(holidays.map((h) => h.date));
const nextDay = (day) => new Date(Date.parse(`${day}T00:00:00Z`) + 86400000).toISOString().slice(0, 10);
const isWorkingDay = (day) => {
  const weekday = new Date(`${day}T00:00:00Z`).getUTCDay();
  return weekday !== 0 && weekday !== 6 && !holidayDates.has(day);
};
// Working days after `start`, up to and including `end`
const workingDaysAfter = (start, end) => {
  let count = 0;
  for (let day = nextDay(start); day <= end; day = nextDay(day)) {
    if (isWorkingDay(day)) count += 1;
  }
  return count;
};
const dueDate = (orderedOn) => {
  let day = orderedOn;
  for (let count = 0; count < ALLOWED_DAYS; ) {
    day = nextDay(day);
    if (isWorkingDay(day)) count += 1;
  }
  return day;
};

const relevant = orders.filter((o) => o.status !== "cancelled");
// Marked as delivered but without a day: the delay cannot be worked out
const unclear = relevant.filter((o) => o.status === "delivered" && !o.deliveredOn);

const overdue = relevant
  .filter((o) => !unclear.includes(o))
  .map((o) => ({
    order: o.id,
    supplier: o.supplierName,
    unit: o.unit,
    description: o.description,
    netAmount: o.netAmount,
    orderedOn: o.orderedOn,
    dueOn: dueDate(o.orderedOn),
    deliveredOn: o.deliveredOn ?? "still open",
    workingDaysOver: workingDaysAfter(o.orderedOn, o.deliveredOn ?? TODAY) - ALLOWED_DAYS,
  }))
  .filter((o) => o.workingDaysOver > 0)
  .sort((a, b) => b.workingDaysOver - a.workingDaysOver || a.orderedOn.localeCompare(b.orderedOn));

return {
  suppliers: suppliers.map((s) => ({ name: s.name, city: s.city, contractNumber: s.contractNumber, status: s.status })),
  otherSuppliersFound: found.filter((s) => !suppliers.includes(s)).map((s) => ({ name: s.name, city: s.city, status: s.status })),
  ordersSince1September: relevant.length,
  cancelledOrdersLeftOut: orders.length - relevant.length,
  overdueCount: overdue.length,
  overdueStillOpen: overdue.filter((o) => o.deliveredOn === "still open").length,
  overdue,
  deliveredWithoutADate: unclear.map((o) => ({ order: o.id, description: o.description, orderedOn: o.orderedOn })),
  holidaysTakenIntoAccount: holidays.filter((h) => h.date >= ORDERED_FROM && h.date <= TODAY),
};

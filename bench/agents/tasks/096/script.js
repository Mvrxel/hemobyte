const today = "2026-09-03";
const lastDay = "2026-09-17"; // two weeks from today, inclusive

async function listOrders(status) {
  const all = [];
  let page = 1;
  while (page !== null) {
    const result = await tools.listPurchaseOrders({ status, page });
    all.push(...result.orders);
    page = result.nextPage;
  }
  return all;
}

const [allJobs, openOrders, partlyDeliveredOrders] = await Promise.all([
  tools.listJobs({}),
  listOrders("open"),
  listOrders("partly_delivered"),
]);

const jobs = allJobs
  .filter((job) => job.status === "planned" || job.status === "in_progress")
  .filter((job) => {
    const start = job.startsOn.slice(0, 10);
    return start >= today && start <= lastDay;
  })
  .sort((a, b) => a.startsOn.localeCompare(b.startsOn));
const jobIds = new Set(jobs.map((job) => job.id));

// Keyed by id, because an order can show up twice if the list changes while it is being read.
const ordersById = new Map();
for (const order of [...openOrders, ...partlyDeliveredOrders]) {
  if (order.jobId === null || !jobIds.has(order.jobId)) continue;
  const missing = order.lines
    .filter((line) => line.quantityReceived < line.quantityOrdered)
    .map((line) => ({
      description: line.description,
      quantityMissing: Math.round((line.quantityOrdered - line.quantityReceived) * 1000) / 1000,
      unit: line.unit,
      quantityOrdered: line.quantityOrdered,
      quantityReceived: line.quantityReceived,
    }));
  if (missing.length > 0) ordersById.set(order.id, { order, missing });
}
const orders = [...ordersById.values()];

// One supplier that cannot be read must not cost us the whole list.
const suppliers = new Map();
await Promise.all(
  [...new Set(orders.map(({ order }) => order.supplierId))].map(async (id) => {
    try {
      suppliers.set(id, await tools.getSupplier({ id }));
    } catch (error) {
      suppliers.set(id, { id, name: null, contactName: null, phone: null, email: null, error: String(error) });
    }
  })
);

function describeDelivery(expectedOn, startsOn) {
  if (expectedOn === null) return "supplier has given no delivery date";
  const expected = expectedOn.slice(0, 10);
  const start = startsOn.slice(0, 10);
  if (expected < today) return "overdue";
  if (expected > start) return "expected after the job starts";
  if (expected === start) return "expected on the day the job starts";
  return "expected before the job starts";
}

const jobsWithMissingMaterial = [];
const jobsWithNothingMissing = [];
for (const job of jobs) {
  const jobOrders = orders.filter(({ order }) => order.jobId === job.id);
  if (jobOrders.length === 0) {
    jobsWithNothingMissing.push({ title: job.title, customerName: job.customerName, startsOn: job.startsOn });
    continue;
  }
  jobsWithMissingMaterial.push({
    title: job.title,
    customerName: job.customerName,
    address: job.address,
    startsOn: job.startsOn,
    status: job.status,
    orders: jobOrders.map(({ order, missing }) => {
      const supplier = suppliers.get(order.supplierId);
      return {
        orderId: order.id,
        orderedOn: order.orderedOn,
        expectedOn: order.expectedOn,
        delivery: describeDelivery(order.expectedOn, job.startsOn),
        missing,
        supplier: {
          name: supplier.name,
          contactName: supplier.contactName,
          phone: supplier.phone,
          // Only needed when there is no number to ring.
          ...(supplier.phone ? {} : { email: supplier.email }),
          ...(supplier.error ? { error: supplier.error } : {}),
        },
      };
    }),
  });
}

return { from: today, to: lastDay, jobsWithMissingMaterial, jobsWithNothingMissing };

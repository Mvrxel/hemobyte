const wantedName = "Brackenridge County Schools";
const HOUR = 60 * 60 * 1000;
const mayStart = Date.parse("2026-05-01T00:00:00Z");
const juneStart = Date.parse("2026-06-01T00:00:00Z");

let { customers } = await tools.searchCustomers({ name: wantedName });
if (customers.length === 0) ({ customers } = await tools.searchCustomers({ name: "Brackenridge" }));
const exact = customers.filter((c) => c.name.trim().toLowerCase() === wantedName.toLowerCase());
const candidates = exact.length > 0 ? exact : customers;
if (candidates.length !== 1) {
  return {
    problem: candidates.length === 0 ? "Customer not found." : "More than one customer matches.",
    customers: candidates.map(({ id, name, segment }) => ({ id, name, segment })),
  };
}
const customer = candidates[0];

// April is included to find outages that started before May and ran into it.
const [{ lines }, { outages }] = await Promise.all([
  tools.listLines({ customerId: customer.id }),
  tools.listOutages({ customerId: customer.id, from: "2026-04-01", to: "2026-05-31" }),
]);

const lineById = new Map(lines.map((line) => [line.id, line]));
const perLine = new Map();
const notCounted = [];
const startedBeforeMay = [];

for (const outage of outages) {
  const start = Date.parse(outage.startedAt);
  const end = Date.parse(outage.restoredAt);
  const duration = end - start;
  const line = lineById.get(outage.lineId);
  const info = {
    line: line?.siteName ?? outage.lineId,
    startedAt: outage.startedAt,
    restoredAt: outage.restoredAt,
    hours: Math.round((duration / HOUR) * 100) / 100,
    cause: outage.cause,
  };

  if (start >= juneStart) continue;
  if (start < mayStart) {
    if (end > mayStart && outage.cause !== "planned_maintenance" && duration >= 4 * HOUR) startedBeforeMay.push(info);
    continue;
  }
  if (outage.cause === "planned_maintenance") {
    notCounted.push({ ...info, reason: "planned maintenance" });
    continue;
  }
  if (duration < 4 * HOUR) {
    notCounted.push({ ...info, reason: "shorter than 4 hours" });
    continue;
  }
  if (!line) {
    notCounted.push({ ...info, reason: "line not found, no monthly fee known" });
    continue;
  }

  const days = Math.ceil(duration / (24 * HOUR));
  if (!perLine.has(line.id)) perLine.set(line.id, { line, days: 0, outages: [] });
  const entry = perLine.get(line.id);
  entry.days += days;
  entry.outages.push({
    startedAt: info.startedAt,
    restoredAt: info.restoredAt,
    hours: info.hours,
    cause: info.cause,
    creditedDays: days,
    ...(end > juneStart ? { note: "ran into June, counted in full" } : {}),
  });
}

let totalCents = 0;
const credits = [...perLine.values()].map(({ line, days, outages: counted }) => {
  const feeCents = Math.round(line.monthlyFee * 100);
  const uncapped = (feeCents * days) / 31;
  const cap = feeCents / 2;
  const cents = Math.round(Math.min(uncapped, cap));
  totalCents += cents;
  return {
    lineId: line.id,
    site: line.siteName,
    product: line.product,
    monthlyFee: line.monthlyFee,
    creditedDays: days,
    cappedAtHalfFee: uncapped > cap,
    credit: cents / 100,
    outages: counted,
  };
});

return {
  customer: customer.name,
  currency: "USD",
  credits,
  totalCredit: totalCents / 100,
  linesWithoutCredit: lines.filter((line) => !perLine.has(line.id)).map((line) => line.siteName),
  outagesNotCounted: notCounted,
  // Not credited here, because they began in April.
  startedInAprilAndRanIntoMay: startedBeforeMay,
};

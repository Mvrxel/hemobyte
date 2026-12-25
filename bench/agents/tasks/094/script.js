const TODAY = "2026-03-04";
const UNTIL = "2026-04-30";
const PERIODS_PER_YEAR = { month: 12, quarter: 4, year: 1 };

const addDays = (day, days) => {
  const [y, m, d] = day.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10);
};

// Same day of the month, or the last day of a month that is too short.
const addMonths = (day, months) => {
  const [y, m, d] = day.split("-").map(Number);
  const lastDay = new Date(Date.UTC(y, m + months, 0)).getUTCDate();
  return new Date(Date.UTC(y, m - 1 + months, Math.min(d, lastDay))).toISOString().slice(0, 10);
};

const lastNoticeDay = (termEnd, { value, unit }) => {
  if (unit === "months") return addMonths(termEnd, -value);
  return addDays(termEnd, unit === "weeks" ? -7 * value : -value);
};

const { contracts } = await tools.listContracts({ status: "active" });
const renewing = contracts.filter((c) => c.status === "active" && c.autoRenews && c.cancelledOn === null);

const describe = (c, termEndsOn, lastDayForNotice) => ({
  supplier: c.supplier,
  description: c.description,
  lastDayForNotice,
  termEndsOn,
  renewsForMonths: c.renewalMonths,
  noticePeriod: `${c.noticePeriod.value} ${c.noticePeriod.unit}`,
  costPerYear: Math.round(c.price * 100) * PERIODS_PER_YEAR[c.billingPeriod] / 100,
  price: `${c.price} per ${c.billingPeriod}`,
  contactEmail: c.contactEmail,
  notes: c.notes,
});

const inWindow = [];
// Too late for the current term, but the notice day of a following term is still in the window,
// for example with contracts that renew every month.
const laterTermInWindow = [];

for (const c of renewing) {
  const notice = lastNoticeDay(c.currentTermEndsOn, c.noticePeriod);
  if (notice >= TODAY) {
    if (notice <= UNTIL) inWindow.push(describe(c, c.currentTermEndsOn, notice));
    continue;
  }
  if (!c.renewalMonths) continue;
  // A new term starts on the day after the old one ends.
  const nextStart = addDays(c.currentTermEndsOn, 1);
  for (let n = 1; ; n++) {
    const termEnd = addDays(addMonths(nextStart, n * c.renewalMonths), -1);
    const nextNotice = lastNoticeDay(termEnd, c.noticePeriod);
    if (nextNotice > UNTIL) break;
    if (nextNotice >= TODAY) {
      laterTermInWindow.push({ ...describe(c, termEnd, nextNotice), missedNoticeDayOfCurrentTerm: notice });
      break;
    }
  }
}

const soonestFirst = (a, b) =>
  a.lastDayForNotice.localeCompare(b.lastDayForNotice) || a.supplier.localeCompare(b.supplier);
inWindow.sort(soonestFirst);
laterTermInWindow.sort(soonestFirst);

const totalPerYear = (list) => list.reduce((sum, c) => sum + Math.round(c.costPerYear * 100), 0) / 100;

return {
  note: "Pounds including VAT. Notice on the last day is still in time.",
  window: { from: TODAY, to: UNTIL },
  activeContracts: contracts.length,
  count: inWindow.length,
  totalCostPerYear: totalPerYear(inWindow),
  contracts: inWindow,
  laterTermInWindow,
  laterTermInWindowCostPerYear: totalPerYear(laterTermInWindow),
};

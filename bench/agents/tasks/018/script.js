const today = "2026-05-21";
const lastDayOfWindow = "2026-07-02"; // six weeks from today

// Goes back whole calendar months; if that month is shorter, its last day counts (31 Dec - 6 months = 30 Jun).
const monthsBefore = (date, months) => {
  const [year, month, day] = date.split("-").map(Number);
  const daysInTargetMonth = new Date(Date.UTC(year, month - months, 0)).getUTCDate();
  return new Date(Date.UTC(year, month - 1 - months, Math.min(day, daysInTargetMonth))).toISOString().slice(0, 10);
};

const contracts = [];
let page = 1;
while (page !== null) {
  const result = await tools.listContracts({ status: "active", page });
  contracts.push(...result.contracts);
  page = result.nextPage;
}

const automatic = contracts.filter((c) => c.renewal === "automatic");

const noticeDue = automatic
  .filter((c) => c.endDate !== null && c.noticeMonths !== null)
  .map((c) => ({
    customer: c.customerName,
    contractNumber: c.id,
    endDate: c.endDate,
    lastDayForNotice: monthsBefore(c.endDate, c.noticeMonths),
  }))
  .filter((c) => c.lastDayForNotice >= today && c.lastDayForNotice <= lastDayOfWindow)
  .sort(
    (a, b) =>
      a.lastDayForNotice.localeCompare(b.lastDayForNotice) || a.contractNumber.localeCompare(b.contractNumber),
  );

return {
  window: { from: today, to: lastDayOfWindow },
  noticeDue,
  // Renew automatically, but no last day can be worked out because the end date or notice period is missing.
  noLastDayKnown: automatic
    .filter((c) => c.endDate === null || c.noticeMonths === null)
    .map((c) => ({
      customer: c.customerName,
      contractNumber: c.id,
      endDate: c.endDate,
      noticeMonths: c.noticeMonths,
    })),
};

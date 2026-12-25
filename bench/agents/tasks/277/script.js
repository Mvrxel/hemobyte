const YEAR = 2026;
const TODAY = "2026-10-06";
const YEAR_START = `${YEAR}-01-01`;
const YEAR_END = `${YEAR}-12-31`;
const WEEKDAYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];

const listAllRequests = async () => {
  const byId = new Map();
  let page = 1;
  while (page !== null) {
    const result = await tools.listLeaveRequests({ year: YEAR, page });
    for (const request of result.requests) byId.set(request.id, request);
    page = result.nextPage;
  }
  return [...byId.values()];
};

const [employees, requests, bankHolidays] = await Promise.all([
  tools.listEmployees({}),
  listAllRequests(),
  tools.listBankHolidays({ year: YEAR }),
]);

const closed = new Set(bankHolidays.map((h) => h.date));
const approvedHoliday = requests.filter((r) => r.type === "holiday" && r.status === "approved");

const holidayDays = (employee) => {
  // Per calendar day, so that overlapping requests never cost a day twice.
  const perDay = new Map();
  for (const request of approvedHoliday) {
    if (request.employeeId !== employee.id) continue;
    // A request can begin in the year before or end in the year after.
    const first = request.firstDay > YEAR_START ? request.firstDay : YEAR_START;
    const last = request.lastDay < YEAR_END ? request.lastDay : YEAR_END;
    const date = new Date(`${first}T00:00:00Z`);
    for (; date.toISOString().slice(0, 10) <= last; date.setUTCDate(date.getUTCDate() + 1)) {
      const day = date.toISOString().slice(0, 10);
      if (!employee.workingDays.includes(WEEKDAYS[date.getUTCDay()]) || closed.has(day)) continue;
      perDay.set(day, Math.min(1, (perDay.get(day) ?? 0) + (request.halfDay ? 0.5 : 1)));
    }
  }
  let taken = 0;
  let booked = 0;
  for (const [day, amount] of perDay) {
    if (day < TODAY) taken += amount;
    else booked += amount;
  }
  return { taken, booked };
};

const round = (n) => Math.round(n * 100) / 100;

const people = employees
  .filter((e) => e.leftOn === null || e.leftOn >= TODAY)
  .map((e) => {
    const { taken, booked } = holidayDays(e);
    const daysLeft = round(e.allowanceDays + e.carriedOverDays - taken - booked);
    return {
      name: e.name,
      daysLeft,
      nudge: daysLeft > 8,
      allowance: e.allowanceDays,
      carriedOver: e.carriedOverDays,
      takenBeforeToday: taken,
      bookedFromToday: booked,
      ...(e.leftOn ? { lastDayOfEmployment: e.leftOn } : {}),
    };
  })
  .sort((a, b) => b.daysLeft - a.daysLeft || a.name.localeCompare(b.name));

return { nudgeCount: people.filter((p) => p.nudge).length, people };

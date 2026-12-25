const TODAY = "2026-05-06";
const PROMISED_WORKING_DAYS = 3;

const listAprilOrders = async () => {
  const range = { orderedFrom: "2026-04-01", orderedTo: "2026-04-30" };
  const first = await tools.listOrders({ ...range, page: 1 });
  const rest = await Promise.all(
    Array.from({ length: Math.max(0, first.pageCount - 1) }, (_, i) => tools.listOrders({ ...range, page: i + 2 }))
  );
  const orders = [first, ...rest].flatMap((r) => r.orders);
  return [...new Map(orders.map((o) => [o.orderNumber, o])).values()];
};

const [orders, publicHolidays] = await Promise.all([
  listAprilOrders(),
  tools.listPublicHolidays({ countryCode: "NO", year: 2026 }),
]);
const holidays = new Set(publicHolidays.map((h) => h.date));

const nextDay = (day) => {
  const d = new Date(`${day}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10);
};
const isWorkingDay = (day) => {
  const weekday = new Date(`${day}T00:00:00Z`).getUTCDay();
  return weekday !== 0 && weekday !== 6 && !holidays.has(day);
};
const addWorkingDays = (day, count) => {
  let result = day;
  let left = count;
  while (left > 0) {
    result = nextDay(result);
    if (isWorkingDay(result)) left--;
  }
  return result;
};
const workingDaysAfter = (from, until) => {
  let count = 0;
  for (let day = nextDay(from); day <= until; day = nextDay(day)) {
    if (isWorkingDay(day)) count++;
  }
  return count;
};

// The times are already Norwegian local time, so date and time can be read straight from the text.
const countsAsOrderedOn = (orderedAt) => {
  const day = orderedAt.slice(0, 10);
  const time = orderedAt.slice(11, 19);
  return isWorkingDay(day) && time <= "14:00:00" ? day : addWorkingDays(day, 1);
};

const relevant = orders.filter((o) => o.status !== "cancelled");
const deliveredWithoutDate = relevant.filter((o) => o.status === "delivered" && o.deliveredAt === null);

const late = relevant
  .filter((o) => !deliveredWithoutDate.includes(o))
  .map((o) => {
    const countedFrom = countsAsOrderedOn(o.orderedAt);
    const dueOn = addWorkingDays(countedFrom, PROMISED_WORKING_DAYS);
    const deliveredOn = o.deliveredAt === null ? null : o.deliveredAt.slice(0, 10);
    return { o, countedFrom, dueOn, deliveredOn, until: deliveredOn ?? TODAY };
  })
  .filter((x) => x.until > x.dueOn)
  .map(({ o, countedFrom, dueOn, deliveredOn, until }) => ({
    orderNumber: o.orderNumber,
    orderedAt: o.orderedAt.slice(0, 16).replace("T", " "),
    countsAsOrderedOn: countedFrom,
    dueOn,
    deliveredOn: deliveredOn ?? "not delivered yet",
    workingDaysLate: workingDaysAfter(dueOn, until),
    ...(deliveredOn !== null && !isWorkingDay(deliveredOn)
      ? { note: "Delivered on a weekend or public holiday, which is not counted as a working day" }
      : {}),
    orderedBy: o.orderedBy,
    department: o.department,
    status: o.status,
    trackingNumber: o.trackingNumber,
  }))
  .sort((a, b) => b.workingDaysLate - a.workingDaysLate || a.orderedAt.localeCompare(b.orderedAt));

return {
  today: TODAY,
  aprilOrders: orders.length,
  cancelledLeftOut: orders.length - relevant.length,
  lateCount: late.length,
  late,
  deliveredWithoutDate: deliveredWithoutDate.map((o) => o.orderNumber),
};

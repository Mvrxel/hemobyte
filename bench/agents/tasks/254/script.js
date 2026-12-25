const today = "2026-12-08";

const { requests } = await tools.listPrivacyRequests({ status: "open" });
const withoutDate = requests.filter((r) => !r.answerBy);
const withDate = requests.filter((r) => r.answerBy);

const holidaysByYear = new Map();
const holidaysOf = async (year) => {
  if (!holidaysByYear.has(year)) {
    const { holidays } = await tools.listBankHolidays({ year });
    holidaysByYear.set(year, new Map(holidays.map((h) => [h.date, h.name])));
  }
  return holidaysByYear.get(year);
};

const toDay = (date) => date.toISOString().slice(0, 10);

const answerByFor = async (receivedOn) => {
  const [year, month, day] = receivedOn.split("-").map(Number);
  // `month` counts from 1, so as a zero-based index it is already the following month.
  const lastDayOfNextMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const date = new Date(Date.UTC(year, month, Math.min(day, lastDayOfNextMonth)));
  const oneMonthLater = toDay(date);
  while (
    date.getUTCDay() === 0 ||
    date.getUTCDay() === 6 ||
    (await holidaysOf(date.getUTCFullYear())).has(toDay(date))
  ) {
    date.setUTCDate(date.getUTCDate() + 1);
  }
  return { oneMonthLater, answerBy: toDay(date) };
};

// Work out every date first, so that nothing is changed if that fails.
const planned = [];
for (const request of withoutDate) {
  planned.push({ request, ...(await answerByFor(request.receivedOn)) });
}

const daysLate = (answerBy) => Math.round((Date.parse(today) - Date.parse(answerBy)) / 86400000);
const describe = (request, answerBy) => ({
  id: request.id,
  customerName: request.customerName,
  kind: request.kind,
  receivedOn: request.receivedOn,
  answerBy,
  late: answerBy < today,
  daysLate: Math.max(0, daysLate(answerBy)),
  dueToday: answerBy === today,
  note: request.note,
});

const filledIn = [];
const failed = [];
for (const { request, oneMonthLater, answerBy } of planned) {
  const summary = { ...describe(request, answerBy), movedFrom: oneMonthLater === answerBy ? null : oneMonthLater };
  try {
    await tools.updatePrivacyRequest({ id: request.id, answerBy });
    filledIn.push(summary);
  } catch (error) {
    failed.push({ ...summary, error: String((error && error.message) || error) });
  }
}

return {
  openRequests: requests.length,
  filledIn,
  failed,
  lateAmongThese: [...filledIn, ...failed].filter((r) => r.late).map((r) => r.id),
  // Open requests that had a date before and are past it.
  otherOpenRequestsThatAreLate: withDate.map((r) => describe(r, r.answerBy)).filter((r) => r.late),
};

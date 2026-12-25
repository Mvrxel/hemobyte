const CLAIM_DAYS = 30;
const PROMISED_WORKING_DAYS = 3;

const ukDate = (time) =>
  new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/London", year: "numeric", month: "2-digit", day: "2-digit" })
    .format(new Date(time));
const addDays = (day, count) => {
  const d = new Date(`${day}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + count);
  return d.toISOString().slice(0, 10);
};

const today = ukDate("2026-04-22T09:30:00Z");
// Anything posted earlier than this can no longer be claimed for.
const postedFrom = addDays(today, -CLAIM_DAYS);

const listExpress = async () => {
  const parcels = [];
  let cursor;
  do {
    const page = await tools.listParcels({ postedFrom, service: "express", ...(cursor ? { cursor } : {}) });
    parcels.push(...page.parcels);
    cursor = page.nextCursor;
  } while (cursor);
  return parcels;
};

const [parcels, bankHolidays] = await Promise.all([
  listExpress(),
  tools.getBankHolidays({ year: 2026, division: "england-and-wales" }),
]);
const holidays = new Set(bankHolidays.map((h) => h.date.slice(0, 10)));

const isWorkingDay = (day) => {
  const weekday = new Date(`${day}T00:00:00Z`).getUTCDay();
  return weekday !== 0 && weekday !== 6 && !holidays.has(day);
};
const addWorkingDays = (day, count) => {
  let result = day;
  let left = count;
  while (left > 0) {
    result = addDays(result, 1);
    if (isWorkingDay(result)) left--;
  }
  return result;
};

const posted = parcels.filter((p) => p.postedOn !== null && (p.status === "in_transit" || p.status === "delivered"));

const claims = posted
  .map((p) => ({
    parcel: p,
    promisedBy: addWorkingDays(p.postedOn, PROMISED_WORKING_DAYS),
    deliveredOn: p.deliveredAt === null ? null : ukDate(p.deliveredAt),
    lastClaimDay: addDays(p.postedOn, CLAIM_DAYS),
  }))
  .filter((x) => (x.deliveredOn ?? today) > x.promisedBy && x.lastClaimDay >= today)
  .sort(
    (a, b) =>
      a.lastClaimDay.localeCompare(b.lastClaimDay) || a.parcel.trackingNumber.localeCompare(b.parcel.trackingNumber)
  )
  .map(({ parcel, promisedBy, deliveredOn, lastClaimDay }) => ({
    trackingNumber: parcel.trackingNumber,
    reference: parcel.reference,
    recipient: parcel.recipient,
    postcode: parcel.postcode,
    postedOn: parcel.postedOn,
    promisedBy,
    deliveredOn: deliveredOn ?? "not delivered yet",
    lastClaimDay,
    daysLeftToClaim: Math.round((new Date(lastClaimDay) - new Date(today)) / 86400000),
    pricePounds: (parcel.pricePence / 100).toFixed(2),
  }));

return {
  today,
  expressParcelsChecked: posted.length,
  checkedPostedFrom: postedFrom,
  claimCount: claims.length,
  claims,
};

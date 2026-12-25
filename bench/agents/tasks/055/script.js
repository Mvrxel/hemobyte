const report = await tools.getExpenseReport({ reportId: "ER-20418" });

const refundable = report.items.filter((i) => i.review === "accepted" && i.paidWith !== "corporate_card");
const rejected = report.items.filter((i) => i.review === "rejected");
const onCorporateCard = report.items.filter((i) => i.review === "accepted" && i.paidWith === "corporate_card");

const amounts = refundable.map((i) => ({ date: i.date, currency: i.currency }));
if (report.advance) amounts.push({ date: report.advance.paidOn, currency: report.advance.currency });
const dates = [...new Set(amounts.filter((a) => a.currency !== "EUR").map((a) => a.date))];

const ratesByDate = {};
const rateErrors = [];
await Promise.all(
  dates.map(async (date) => {
    try {
      ratesByDate[date] = (await tools.getExchangeRates({ date })).rates;
    } catch (e) {
      rateErrors.push({ date, error: String(e?.message ?? e) });
    }
  })
);

const rateFor = (currency, date) => (currency === "EUR" ? 1 : ratesByDate[date]?.[currency] ?? null);
// The rates are units per euro. toFixed removes floating point noise before rounding to the cent.
const toCents = (amount, rate) => Math.round(Number(((amount * 100) / rate).toFixed(6)));

const lines = refundable.map((i) => {
  const rate = rateFor(i.currency, i.date);
  return { item: i, rate, cents: rate ? toCents(i.amount, rate) : null };
});
const advanceRate = report.advance ? rateFor(report.advance.currency, report.advance.paidOn) : null;
const advanceCents = report.advance ? (advanceRate ? toCents(report.advance.amount, advanceRate) : null) : 0;

const complete = advanceCents !== null && lines.every((l) => l.cents !== null);
const refundCents = lines.reduce((sum, l) => sum + (l.cents ?? 0), 0);
const balanceCents = complete ? refundCents - advanceCents : null;

const brief = (i) => ({
  date: i.date,
  merchant: i.merchant,
  amount: i.amount,
  currency: i.currency,
  reviewNote: i.reviewNote,
});

return {
  report: {
    id: report.id,
    employee: report.employee.name,
    title: report.title,
    tripStart: report.tripStart,
    tripEnd: report.tripEnd,
    status: report.status,
  },
  result: !complete
    ? "incomplete: some amounts could not be converted"
    : balanceCents > 0
      ? "we owe her money"
      : balanceCents < 0
        ? "she has to pay money back"
        : "nothing is owed either way",
  balanceEur: complete ? Math.abs(balanceCents) / 100 : null,
  refundableEur: refundCents / 100,
  advance: report.advance && {
    ...report.advance,
    rate: advanceRate,
    eur: advanceCents === null ? null : advanceCents / 100,
  },
  refundableItems: lines.map(({ item, rate, cents }) => ({
    date: item.date,
    merchant: item.merchant,
    category: item.category,
    amount: item.amount,
    currency: item.currency,
    rate,
    eur: cents === null ? null : cents / 100,
    receiptAttached: item.receiptAttached,
  })),
  leftOutRejected: rejected.map(brief),
  leftOutCorporateCard: onCorporateCard.map(brief),
  rateErrors,
};

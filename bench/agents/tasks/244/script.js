const byId = new Map();
let page = 1;
while (page !== null) {
  const result = await tools.listPayments({ year: 2026, status: "completed", page });
  for (const payment of result.payments) byId.set(payment.id, payment);
  page = result.nextPage;
}
const booked = [...byId.values()];

// One rate per currency and day, however many payments share it.
const rateKey = (p) => `${p.currency} ${p.bookedOn}`;
const rates = new Map();
await Promise.all(
  [...new Set(booked.filter((p) => p.currency !== "EUR").map(rateKey))].map(async (key) => {
    const [from, date] = key.split(" ");
    rates.set(key, await tools.getExchangeRate({ from, to: "EUR", date }));
  })
);

// Whole cents; toFixed removes the floating point noise before the rounding.
const toEuroCents = (p) => {
  const cents = Math.round(p.amount * 100);
  if (p.currency === "EUR") return cents;
  return Math.round(Number((cents * rates.get(rateKey(p)).rate).toFixed(6)));
};

const describe = (p) => ({
  clientName: p.clientName,
  invoiceNumber: p.invoiceNumber,
  bookedOn: p.bookedOn,
  amount: p.amount,
  currency: p.currency,
  rate: p.currency === "EUR" ? 1 : rates.get(rateKey(p)).rate,
  ratePublishedOn: p.currency === "EUR" ? null : rates.get(rateKey(p)).publishedOn,
  eur: toEuroCents(p) / 100,
});

const payments = booked.filter((p) => p.type === "payment");
const refunds = booked.filter((p) => p.type === "refund");
const septemberRefunds = refunds.filter((p) => p.bookedOn.startsWith("2026-09"));
const otherRefunds = refunds.filter((p) => !p.bookedOn.startsWith("2026-09"));

const sum = (list, value) => list.reduce((total, p) => total + value(p), 0);

const byCurrency = ["EUR", "USD", "GBP", "CHF"]
  .map((currency) => {
    const received = payments.filter((p) => p.currency === currency);
    const refunded = septemberRefunds.filter((p) => p.currency === currency);
    const receivedCents = sum(received, toEuroCents);
    const refundedCents = sum(refunded, toEuroCents);
    return {
      currency,
      paymentCount: received.length,
      receivedInCurrency: sum(received, (p) => Math.round(p.amount * 100)) / 100,
      receivedEur: receivedCents / 100,
      septemberRefundEur: refundedCents / 100,
      netEur: (receivedCents - refundedCents) / 100,
    };
  })
  .filter((c) => c.paymentCount > 0 || c.septemberRefundEur > 0);

const receivedCents = sum(payments, toEuroCents);
const refundedCents = sum(septemberRefunds, toEuroCents);

return {
  totalIncomeEur: (receivedCents - refundedCents) / 100,
  receivedBeforeRefundEur: receivedCents / 100,
  septemberRefundEur: refundedCents / 100,
  byCurrency,
  septemberRefunds: septemberRefunds.map(describe),
  // Not mentioned by the user and not taken off the total.
  otherRefundsNotTakenOff: otherRefunds.map(describe),
};

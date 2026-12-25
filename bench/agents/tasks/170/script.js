const day = "2026-06-03";
const { payouts: payoutsThatDay } = await tools.listPayouts({ arrivalFrom: day, arrivalTo: day });
const payouts = payoutsThatDay.filter((p) => p.status !== "failed");
if (payouts.length === 0) {
  const { payouts: nearby } = await tools.listPayouts({ arrivalFrom: "2026-05-27", arrivalTo: "2026-06-08" });
  return { problem: `No payout arrived on ${day}`, failedThatDay: payoutsThatDay, nearbyPayouts: nearby };
}

const euros = (cents) => (cents / 100).toFixed(2);
const sum = (list, value) => list.reduce((total, item) => total + value(item), 0);

const contractFee = (t) => {
  if (t.type === "refund") return 0;
  if (t.method === "ideal") return 29;
  return Math.round((t.amount * 14) / 1000) + 25;
};

const listAll = async (payoutId) => {
  const all = [];
  let startingAfter;
  while (true) {
    const { transactions, hasMore } = await tools.listPayoutTransactions(
      startingAfter ? { payoutId, startingAfter } : { payoutId },
    );
    all.push(...transactions);
    if (!hasMore || transactions.length === 0) return all;
    startingAfter = transactions[transactions.length - 1].id;
  }
};

const reports = [];
for (const payout of payouts) {
  const transactions = await listAll(payout.id);
  const checked = transactions.map((t) => ({ ...t, expected: contractFee(t), difference: t.fee - contractFee(t) }));
  const wrong = checked.filter((t) => t.difference !== 0);
  const tooHigh = wrong.filter((t) => t.difference > 0);
  const tooLow = wrong.filter((t) => t.difference < 0);
  const payments = transactions.filter((t) => t.type === "payment");
  const refunds = transactions.filter((t) => t.type === "refund");
  const netSum = sum(transactions, (t) => t.net);

  reports.push({
    payoutId: payout.id,
    status: payout.status,
    payoutAmount: euros(payout.amount),
    payments: { count: payments.length, total: euros(sum(payments, (t) => t.amount)) },
    refunds: { count: refunds.length, total: euros(sum(refunds, (t) => t.amount)) },
    feesTaken: euros(sum(checked, (t) => t.fee)),
    feesByContract: euros(sum(checked, (t) => t.expected)),
    chargedTooMuch: { count: tooHigh.length, total: euros(sum(tooHigh, (t) => t.difference)) },
    chargedTooLittle: { count: tooLow.length, total: euros(-sum(tooLow, (t) => t.difference)) },
    netDifferenceInOurFavour: euros(sum(wrong, (t) => t.difference)),
    wrongFees: wrong.map((t) => ({
      paymentId: t.paymentId,
      order: t.orderNumber,
      type: t.type,
      method: t.method,
      cardCountry: t.cardCountry,
      date: t.createdAt.slice(0, 10),
      amount: euros(t.amount),
      feeTaken: euros(t.fee),
      feeByContract: euros(t.expected),
      difference: euros(t.difference),
    })),
    // The payout itself: do its transactions add up to the money that arrived?
    checks: {
      transactionsRead: transactions.length,
      transactionsExpected: payout.transactionCount,
      payoutMinusSumOfNet: euros(payout.amount - netSum),
      transactionsWhereNetIsNotAmountMinusFee: transactions
        .filter((t) => t.net !== t.amount - t.fee)
        .map((t) => ({ id: t.id, paymentId: t.paymentId, amount: euros(t.amount), fee: euros(t.fee), net: euros(t.net) })),
    },
  });
}

return { currency: "EUR", arrivalDate: day, payouts: reports };
